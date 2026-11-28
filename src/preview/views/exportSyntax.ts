export type SyntaxTokenKind =
  | 'plain'
  | 'comment'
  | 'keyword'
  | 'key'
  | 'string'
  | 'number'
  | 'punct';

export interface SyntaxToken {
  text: string;
  kind: SyntaxTokenKind;
}

const TS_KEYWORDS = new Set([
  'import',
  'from',
  'export',
  'default',
  'const',
  'let',
  'type',
  'interface',
  'return',
  'true',
  'false',
  'null',
  'undefined',
  'as',
  'satisfies',
  'extends',
  'function',
]);

const JSON_LITERALS = new Set(['true', 'false', 'null']);

function pushToken(tokens: SyntaxToken[], text: string, kind: SyntaxTokenKind) {
  if (!text) return;
  const last = tokens[tokens.length - 1];
  if (last && last.kind === kind) {
    last.text += text;
  } else {
    tokens.push({ text, kind });
  }
}

function scanQuoted(line: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < line.length) {
    const ch = line[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) {
      return i + 1;
    }
    i += 1;
  }
  return line.length;
}

function isWordStart(ch: string): boolean {
  return /[a-zA-Z_$]/.test(ch);
}

function isWordChar(ch: string): boolean {
  return /[a-zA-Z0-9_$-]/.test(ch);
}

function tokenizeJsonLine(line: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    if (ch === '"') {
      const end = scanQuoted(line, i, '"');
      const raw = line.slice(i, end);
      let j = end;
      while (j < line.length && line[j] === ' ') j += 1;
      const isKey = line[j] === ':';
      pushToken(tokens, raw, isKey ? 'key' : 'string');
      i = end;
      continue;
    }

    if (ch === '-' || (ch >= '0' && ch <= '9')) {
      let end = i + 1;
      while (end < line.length && /[0-9.eE+-]/.test(line[end])) end += 1;
      pushToken(tokens, line.slice(i, end), 'number');
      i = end;
      continue;
    }

    if (/[a-z]/.test(ch)) {
      let end = i + 1;
      while (end < line.length && /[a-z]/.test(line[end])) end += 1;
      const word = line.slice(i, end);
      pushToken(tokens, word, JSON_LITERALS.has(word) ? 'keyword' : 'plain');
      i = end;
      continue;
    }

    if ('{}[],:'.includes(ch)) {
      pushToken(tokens, ch, 'punct');
      i += 1;
      continue;
    }

    pushToken(tokens, ch, 'plain');
    i += 1;
  }

  return tokens;
}

function tokenizeMarkdownLine(line: string): SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  const trimmed = line.trimStart();

  if (trimmed.startsWith('#')) {
    pushToken(tokens, line, 'keyword');
    return tokens;
  }

  if (trimmed.startsWith('>')) {
    pushToken(tokens, line, 'comment');
    return tokens;
  }

  if (trimmed.startsWith('```')) {
    pushToken(tokens, line, 'punct');
    return tokens;
  }

  let i = 0;
  const listMatch = line.match(/^(\s*(?:[-*]|\d+\.)\s+)/);
  if (listMatch) {
    pushToken(tokens, listMatch[1], 'keyword');
    i = listMatch[1].length;
  }

  while (i < line.length) {
    const ch = line[i];

    if (ch === '`') {
      const end = line.indexOf('`', i + 1);
      if (end !== -1) {
        pushToken(tokens, line.slice(i, end + 1), 'key');
        i = end + 1;
        continue;
      }
    }

    if (ch === '*' && line[i + 1] === '*') {
      const end = line.indexOf('**', i + 2);
      if (end !== -1) {
        pushToken(tokens, line.slice(i, end + 2), 'keyword');
        i = end + 2;
        continue;
      }
    }

    if (ch === '#' && /[0-9a-fA-F]{3,8}/.test(line.slice(i + 1, i + 9))) {
      let end = i + 1;
      while (end < line.length && /[0-9a-fA-F]/.test(line[end])) end += 1;
      pushToken(tokens, line.slice(i, end), 'number');
      i = end;
      continue;
    }

    pushToken(tokens, ch, 'plain');
    i += 1;
  }

  return tokens;
}

function tokenizeCodeLineWithBlockComment(
  line: string,
  language: 'css' | 'typescript',
  inBlockComment: boolean,
): { tokens: SyntaxToken[]; nextInBlockComment: boolean } {
  const tokens: SyntaxToken[] = [];
  let i = 0;
  let blockComment = inBlockComment;

  while (i < line.length) {
    if (blockComment) {
      const closeIdx = line.indexOf('*/', i);
      if (closeIdx === -1) {
        pushToken(tokens, line.slice(i), 'comment');
        return { tokens, nextInBlockComment: true };
      }
      pushToken(tokens, line.slice(i, closeIdx + 2), 'comment');
      i = closeIdx + 2;
      blockComment = false;
      continue;
    }

    const ch = line[i];

    if (ch === '/' && line[i + 1] === '*') {
      const closeIdx = line.indexOf('*/', i + 2);
      if (closeIdx === -1) {
        pushToken(tokens, line.slice(i), 'comment');
        return { tokens, nextInBlockComment: true };
      }
      pushToken(tokens, line.slice(i, closeIdx + 2), 'comment');
      i = closeIdx + 2;
      continue;
    }

    if (language === 'typescript' && ch === '/' && line[i + 1] === '/') {
      pushToken(tokens, line.slice(i), 'comment');
      return { tokens, nextInBlockComment: false };
    }

    if (ch === '"' || ch === "'" || (language === 'typescript' && ch === '`')) {
      const end = scanQuoted(line, i, ch);
      pushToken(tokens, line.slice(i, end), 'string');
      i = end;
      continue;
    }

    if (language === 'css' && ch === '@') {
      let end = i + 1;
      while (end < line.length && isWordChar(line[end])) end += 1;
      pushToken(tokens, line.slice(i, end), 'keyword');
      i = end;
      continue;
    }

    if (
      language === 'css' &&
      ch === '-' &&
      line[i + 1] === '-' &&
      isWordChar(line[i + 2] ?? '')
    ) {
      let end = i + 2;
      while (end < line.length && isWordChar(line[end])) end += 1;
      pushToken(tokens, line.slice(i, end), 'key');
      i = end;
      continue;
    }

    if (ch === '#' && /[0-9a-fA-F]/.test(line[i + 1] ?? '')) {
      let end = i + 1;
      while (end < line.length && /[0-9a-fA-F]/.test(line[end])) end += 1;
      pushToken(tokens, line.slice(i, end), 'number');
      i = end;
      continue;
    }

    if (ch >= '0' && ch <= '9') {
      let end = i + 1;
      while (end < line.length && /[0-9.a-zA-Z%]/.test(line[end])) end += 1;
      pushToken(tokens, line.slice(i, end), 'number');
      i = end;
      continue;
    }

    if (isWordStart(ch)) {
      let end = i + 1;
      while (end < line.length && isWordChar(line[end])) end += 1;
      const word = line.slice(i, end);

      if (language === 'typescript') {
        let j = end;
        while (j < line.length && line[j] === ' ') j += 1;
        if (TS_KEYWORDS.has(word)) {
          pushToken(tokens, word, 'keyword');
        } else if (line[j] === ':') {
          pushToken(tokens, word, 'key');
        } else {
          pushToken(tokens, word, 'plain');
        }
      } else {
        let j = end;
        while (j < line.length && line[j] === ' ') j += 1;
        if (line[j] === ':' && i > 0 && line[i - 1] !== ':') {
          pushToken(tokens, word, 'key');
        } else {
          pushToken(tokens, word, 'plain');
        }
      }
      i = end;
      continue;
    }

    if ('{}()[];,:'.includes(ch)) {
      pushToken(tokens, ch, 'punct');
      i += 1;
      continue;
    }

    pushToken(tokens, ch, 'plain');
    i += 1;
  }

  return { tokens, nextInBlockComment: blockComment };
}

export function highlightCodeLines(
  lines: string[],
  language: string,
): SyntaxToken[][] {
  if (language === 'json') {
    return lines.map((line) => tokenizeJsonLine(line));
  }
  if (language === 'markdown') {
    return lines.map((line) => tokenizeMarkdownLine(line));
  }

  const mode = language === 'css' ? 'css' : 'typescript';
  let inBlockComment = false;
  return lines.map((line) => {
    const res = tokenizeCodeLineWithBlockComment(line, mode, inBlockComment);
    inBlockComment = res.nextInBlockComment;
    return res.tokens;
  });
}
