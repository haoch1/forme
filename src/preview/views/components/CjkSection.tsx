import { useState } from 'react';
import type { FormeConfig } from '@/core';
import {
  FmBadge,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmField,
  FmInput,
  getCjkClass,
} from '../../primitives';

interface CjkSectionProps {
  config: FormeConfig;
}

const LEDGER_ROWS = [
  { item: '云原生令牌分发集群 (华东一区)', qty: '1,208', amount: '¥128,490.00' },
  { item: '企业多生态适配器编译授权', qty: '11', amount: '¥8,911.50' },
  { item: 'APCA 无障碍实时巡检节点', qty: '48', amount: '¥14,112.08' },
  { item: '高密数据工作台 UI 定制组件包', qty: '109', amount: '¥91,004.11' },
];

export function CjkSection({ config }: CjkSectionProps) {
  const cjkCls = getCjkClass(config);
  const [invoiceTitle, setInvoiceTitle] = useState('上海形意数智科技有限公司');
  const [taxId, setTaxId] = useState('91310115MA1K48920X');

  const now = new Date('2026-11-28T12:30:00+08:00');
  const cnDate = new Intl.DateTimeFormat('zh-CN', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(now);
  const cnMoney = new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(242517.69);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Mixed CJK/Latin Specimen & Wrapping Test */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>中英混排光学排版测试 (CJK Optical Lab)</FmCardTitle>
            <FmCardDescription>
              光学间距：{config.typography.cjkOpticalSpacing ? '开启 (strict + autospace)' : '关闭'} ·
              正文行高 {config.typography.bodyLineHeight}
            </FmCardDescription>
          </div>
          <FmBadge tone="primary" variant="soft">
            {config.typography.cjkFont}
          </FmBadge>
        </FmCardHeader>

        <div className="space-y-4">
          <div
            className={`p-3.5 ${cjkCls}`}
            style={{
              backgroundColor: 'var(--fm-subtle)',
              border: '1px solid var(--fm-border)',
              borderRadius: 'var(--fm-radius-control)',
              fontSize: 'var(--fm-text-base)',
            }}
          >
            在中文研发场景中，界面文案经常出现「中文汉字 + English Token +
            数字 2026 + 标点《设计规范》」混排。开启{' '}
            <code style={{ fontFamily: 'var(--fm-font-mono)' }}>
              cjkOpticalSpacing
            </code>{' '}
            后，行高自动保持在 {config.typography.bodyLineHeight}，并严格遵守避头尾规则。
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div
              className="p-3"
              style={{
                border: '1px solid var(--fm-border)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              <div
                className="mb-1.5 font-semibold"
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
              >
                窄容器长链与标点折行测试
              </div>
              <p
                className={`m-0 ${cjkCls}`}
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                《令牌发布协议》要求所有仓库在
                https://tokens.forme.dev/v2/dtcg-schema-2025.10.json
                完成校验后方可合并「主分支」。
              </p>
            </div>

            <div
              className="p-3"
              style={{
                border: '1px solid var(--fm-border)',
                borderRadius: 'var(--fm-radius-control)',
              }}
            >
              <div
                className="mb-1.5 font-semibold"
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg)' }}
              >
                本地化日期与人民币格式化
              </div>
              <div className="space-y-1" style={{ fontSize: 'var(--fm-text-xs)' }}>
                <div style={{ color: 'var(--fm-fg-muted)' }}>{cnDate}</div>
                <div
                  className={config.typography.tabularNums ? 'fm-tabular font-bold' : 'font-bold'}
                  style={{ fontSize: 'var(--fm-text-lg)', color: 'var(--fm-primary)' }}
                >
                  {cnMoney}
                </div>
              </div>
            </div>
          </div>
        </div>
      </FmCard>

      {/* Tabular Nums Comparison */}
      <FmCard config={config} className="lg:col-span-6">
        <FmCardHeader>
          <div>
            <FmCardTitle>等宽数字对齐对比 (tabular-nums)</FmCardTitle>
            <FmCardDescription>
              全局开关：{config.typography.tabularNums ? '已开启 .fm-tabular' : '已关闭（比例数字）'}
            </FmCardDescription>
          </div>
          <FmBadge tone={config.typography.tabularNums ? 'success' : 'warning'}>
            {config.typography.tabularNums ? '垂直对齐精准' : '存在宽度偏移'}
          </FmBadge>
        </FmCardHeader>

        <div
          className="overflow-hidden"
          style={{
            border: '1px solid var(--fm-border)',
            borderRadius: 'var(--fm-radius-control)',
          }}
        >
          <table className="w-full border-collapse text-left" style={{ fontSize: 'var(--fm-text-xs)' }}>
            <thead style={{ backgroundColor: 'var(--fm-subtle)', color: 'var(--fm-fg-muted)' }}>
              <tr>
                <th className="px-3 py-2">结算项目</th>
                <th className="px-3 py-2 text-right">比例字距 (对照)</th>
                <th className="px-3 py-2 text-right">当前配置输出</th>
              </tr>
            </thead>
            <tbody>
              {LEDGER_ROWS.map((row) => (
                <tr key={row.item} style={{ borderTop: '1px solid var(--fm-border)' }}>
                  <td className="px-3 py-2">{row.item}</td>
                  <td
                    className="px-3 py-2 text-right"
                    style={{
                      fontVariantNumeric: 'proportional-nums',
                      color: 'var(--fm-fg-muted)',
                    }}
                  >
                    {row.amount}
                  </td>
                  <td
                    className={`px-3 py-2 text-right font-semibold ${
                      config.typography.tabularNums ? 'fm-tabular' : ''
                    }`}
                    style={{ color: 'var(--fm-fg)' }}
                  >
                    {row.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FmCard>

      {/* Chinese Form Alignment Showcase */}
      <FmCard config={config} className="lg:col-span-12">
        <FmCardHeader>
          <div>
            <FmCardTitle>中文业务表单对齐演示 (Invoice & Contract Form)</FmCardTitle>
            <FmCardDescription>
              当前标签对齐：{config.components.labelPlacement === 'left' ? '左侧右对齐定宽标签' : '顶部堆叠标签'} ·
              必填指示：{config.components.requiredIndicator}
            </FmCardDescription>
          </div>
        </FmCardHeader>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FmField config={config} label="开票企业抬头" required>
            <FmInput
              config={config}
              value={invoiceTitle}
              onChange={(e) => setInvoiceTitle(e.target.value)}
            />
          </FmField>
          <FmField config={config} label="纳税人识别号" required>
            <FmInput
              config={config}
              className="font-mono"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
            />
          </FmField>
        </div>
      </FmCard>
    </div>
  );
}
