/**
 * URL hash serialization (deflate + base64url) and preset diff computation.
 */

import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';
import { getDefaultConfig, getPresetById } from '../presets/presets';
import { normalizeConfig, type FormeConfig } from '../schema/config';

const HASH_PREFIX = '#forme=z:';
const LEGACY_HASH_PREFIX = '#forme=';

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/** Encode a FormeConfig into a compact URL hash (`#forme=z:...`). */
export function encodeConfigToHash(config: FormeConfig): string {
  const json = JSON.stringify(config);
  const compressed = deflateSync(strToU8(json), { level: 6 });
  return `${HASH_PREFIX}${bytesToBase64Url(compressed)}`;
}

/**
 * Decode a FormeConfig from a URL hash string.
 * Returns null if the hash is missing, corrupted, or not a valid object.
 */
export function decodeConfigFromHash(hash: string): FormeConfig | null {
  if (typeof hash !== 'string' || hash.trim().length === 0) {
    return null;
  }
  const normalizedHash = hash.startsWith('#') ? hash : `#${hash}`;

  try {
    let jsonStr = '';
    if (normalizedHash.startsWith(HASH_PREFIX)) {
      const payload = normalizedHash.slice(HASH_PREFIX.length);
      if (!payload) return null;
      const inflated = inflateSync(base64UrlToBytes(payload));
      jsonStr = strFromU8(inflated);
    } else if (normalizedHash.startsWith(LEGACY_HASH_PREFIX)) {
      const payload = normalizedHash.slice(LEGACY_HASH_PREFIX.length);
      if (!payload) return null;
      jsonStr = strFromU8(base64UrlToBytes(payload));
    } else {
      return null;
    }

    const parsed: unknown = JSON.parse(jsonStr);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }
    const base =
      typeof (parsed as { meta?: { presetId?: unknown } }).meta?.presetId === 'string'
        ? getPresetById((parsed as { meta: { presetId: string } }).meta.presetId)
            ?.config ?? getDefaultConfig()
        : getDefaultConfig();
    return normalizeConfig(parsed, base);
  } catch {
    return null;
  }
}

export interface ConfigDiffEntry {
  path: string;
  section: string;
  before: string;
  after: string;
}

function flattenEntries(
  obj: Record<string, unknown>,
  prefix = '',
): Array<[string, string]> {
  const entries: Array<[string, string]> = [];
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      entries.push(...flattenEntries(value as Record<string, unknown>, path));
    } else {
      entries.push([path, JSON.stringify(value)]);
    }
  }
  return entries;
}

/** Compare a config against its baseline preset and list every modified token field. */
export function diffConfigFromPreset(
  config: FormeConfig,
  baseConfig?: FormeConfig,
): ConfigDiffEntry[] {
  const baseline =
    baseConfig ??
    getPresetById(config.meta.presetId)?.config ??
    getDefaultConfig();

  const baseMap = new Map(
    flattenEntries(baseline as unknown as Record<string, unknown>),
  );
  const currentEntries = flattenEntries(
    config as unknown as Record<string, unknown>,
  );

  const diffs: ConfigDiffEntry[] = [];
  for (const [path, afterVal] of currentEntries) {
    const beforeVal = baseMap.get(path);
    if (beforeVal !== afterVal) {
      const section = path.split('.')[0] ?? 'root';
      diffs.push({
        path,
        section,
        before: beforeVal ?? 'undefined',
        after: afterVal,
      });
    }
  }
  return diffs;
}
