import { useState } from 'react';
import { Copy, KeyRound, Plus, ShieldAlert, Trash2 } from 'lucide-react';
import type { ColorMode, FormeConfig } from '@/core';
import {
  FmBadge,
  FmButton,
  FmCard,
  FmCardDescription,
  FmCardHeader,
  FmCardTitle,
  FmDialog,
  FmField,
  FmInput,
  FmSwitch,
  copyTextToClipboard,
  getNumericClass,
  usePreviewToast,
} from '../../primitives';

interface SettingsScreenProps {
  config: FormeConfig;
  mode: ColorMode;
}

export function SettingsScreen({ config, mode }: SettingsScreenProps) {
  const { toast } = usePreviewToast();
  const numCls = getNumericClass(config);

  const [orgName, setOrgName] = useState(config.meta.projectName);
  const [contactEmail, setContactEmail] = useState('platform-design@forme.dev');
  const [notify, setNotify] = useState({
    release: true,
    contrastFail: true,
    weeklyDigest: false,
  });
  const [keys, setKeys] = useState([
    { id: 'k1', label: 'CI/CD Token Publisher', token: 'fm_live_99a1e840c21b', created: '2026-10-14' },
    { id: 'k2', label: 'Figma Plugin Sync', token: 'fm_live_37c4d018a90e', created: '2026-11-02' },
  ]);
  const [dangerOpen, setDangerOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <FmCard config={config} className="xl:col-span-7">
          <FmCardHeader>
            <div>
              <FmCardTitle>组织资料与基础配置</FmCardTitle>
              <FmCardDescription>
                跟随全局表单标签（{config.components.labelPlacement}）与输入框变体（
                {config.components.inputVariant}）
              </FmCardDescription>
            </div>
          </FmCardHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast({
                variant: 'success',
                title: '组织设置已保存',
                description: `${orgName} (${contactEmail})`,
              });
            }}
            className="space-y-3"
          >
            <FmField config={config} label="工作区名称" required>
              <FmInput
                config={config}
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
              />
            </FmField>
            <FmField config={config} label="告警接收邮箱" required>
              <FmInput
                config={config}
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </FmField>
            <div className="flex justify-end pt-1">
              <FmButton config={config} type="submit">
                保存资料
              </FmButton>
            </div>
          </form>
        </FmCard>

        <FmCard config={config} className="xl:col-span-5">
          <FmCardHeader>
            <div>
              <FmCardTitle>通知订阅策略</FmCardTitle>
              <FmCardDescription>控制自动化流水线的触达时机</FmCardDescription>
            </div>
          </FmCardHeader>
          <div className="space-y-3">
            {[
              { key: 'release' as const, label: '令牌版本发布提醒', sub: '生成 ZIP / DTCG 更新后推送' },
              { key: 'contrastFail' as const, label: 'WCAG / APCA 降级告警', sub: '主副色不达标时即时通知' },
              { key: 'weeklyDigest' as const, label: '每周生态覆盖周报', sub: '周一早 09:00 发送摘要' },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3">
                <div>
                  <div className="font-medium" style={{ fontSize: 'var(--fm-text-xs)' }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--fm-fg-muted)' }}>
                    {item.sub}
                  </div>
                </div>
                <FmSwitch
                  config={config}
                  aria-label={item.label}
                  checked={notify[item.key]}
                  onCheckedChange={(v) => setNotify((n) => ({ ...n, [item.key]: v }))}
                />
              </div>
            ))}
          </div>
        </FmCard>
      </div>

      {/* API Keys Table */}
      <FmCard config={config}>
        <FmCardHeader>
          <div>
            <FmCardTitle>API 访问密钥管理</FmCardTitle>
            <FmCardDescription>支持快捷复制令牌与立即吊销权限</FmCardDescription>
          </div>
          <FmButton
            config={config}
            size="sm"
            variant="soft"
            onClick={() => {
              const id = `k-${Date.now()}`;
              setKeys((prev) => [
                ...prev,
                {
                  id,
                  label: `自动化构建密钥 #${prev.length + 1}`,
                  token: `fm_live_${Math.random().toString(16).slice(2, 14)}`,
                  created: '2026-11-28',
                },
              ]);
              toast({ variant: 'success', title: '已签发新 API 密钥' });
            }}
            leftIcon={<Plus size={13} />}
          >
            签发密钥
          </FmButton>
        </FmCardHeader>

        <div
          className="overflow-x-auto"
          style={{
            border: '1px solid var(--fm-border)',
            borderRadius: 'var(--fm-radius-control)',
          }}
        >
          <table className="w-full border-collapse text-left" style={{ fontSize: 'var(--fm-text-xs)' }}>
            <thead style={{ backgroundColor: 'var(--fm-subtle)', color: 'var(--fm-fg-muted)' }}>
              <tr>
                <th className="px-3 py-2">名称</th>
                <th className="px-3 py-2">密钥片段</th>
                <th className="px-3 py-2">创建时间</th>
                <th className="px-3 py-2 text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {keys.map((k) => (
                <tr key={k.id} style={{ borderTop: '1px solid var(--fm-border)' }}>
                  <td className="px-3 py-2 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <KeyRound size={13} style={{ color: 'var(--fm-primary)' }} />
                      {k.label}
                    </span>
                  </td>
                  <td className={`px-3 py-2 font-mono ${numCls}`} style={{ color: 'var(--fm-fg-muted)' }}>
                    {k.token}
                  </td>
                  <td className={`px-3 py-2 ${numCls}`} style={{ color: 'var(--fm-fg-muted)' }}>
                    {k.created}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <FmButton
                        config={config}
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          await copyTextToClipboard(k.token);
                          toast({ variant: 'success', title: '已复制密钥' });
                        }}
                      >
                        <Copy size={12} />
                        复制
                      </FmButton>
                      <FmButton
                        config={config}
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setKeys((prev) => prev.filter((item) => item.id !== k.id));
                          toast({ variant: 'warning', title: `已吊销 ${k.label}` });
                        }}
                      >
                        <Trash2 size={12} style={{ color: 'var(--fm-danger)' }} />
                        吊销
                      </FmButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </FmCard>

      {/* Danger Zone */}
      <FmCard
        config={config}
        style={{
          borderColor: 'var(--fm-danger-border)',
          backgroundColor: 'color-mix(in srgb, var(--fm-danger-soft) 35%, var(--fm-surface))',
        }}
      >
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <ShieldAlert size={18} style={{ color: 'var(--fm-danger)', marginTop: 2 }} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold" style={{ fontSize: 'var(--fm-text-sm)' }}>
                  危险操作区域 (Danger Zone)
                </span>
                <FmBadge tone="danger">不可逆</FmBadge>
              </div>
              <p
                className="mt-1 mb-0"
                style={{ fontSize: 'var(--fm-text-xs)', color: 'var(--fm-fg-muted)' }}
              >
                注销工作区将立即失效全部 CDN 令牌地址，请先备份配置文件。
              </p>
            </div>
          </div>
          <FmButton
            config={config}
            variant="danger"
            onClick={() => setDangerOpen(true)}
          >
            注销工作区
          </FmButton>
        </div>

        <FmDialog
          config={config}
          mode={mode}
          open={dangerOpen}
          onOpenChange={setDangerOpen}
          title="确认注销当前设计工作区？"
          description="请确认您已导出 DTCG JSON 与工程模板压缩包。"
          footer={
            <>
              <FmButton config={config} variant="outline" onClick={() => setDangerOpen(false)}>
                我再想想
              </FmButton>
              <FmButton
                config={config}
                variant="danger"
                onClick={() => {
                  setDangerOpen(false);
                  toast({ variant: 'danger', title: '演示环境已拦截销毁操作' });
                }}
              >
                确认注销
              </FmButton>
            </>
          }
        >
          <p className="m-0 text-xs" style={{ color: 'var(--fm-fg-muted)' }}>
            此弹窗严格应用了 {config.components.modalBackdrop} 遮罩与 Portal 作用域隔离。
          </p>
        </FmDialog>
      </FmCard>
    </div>
  );
}
