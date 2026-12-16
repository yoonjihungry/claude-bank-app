import { CheckCircleIcon, ChevronRightIcon } from '@/components/desk/icons';

/**
 * 약관 동의 체크 (컴포넌트 시트 2026-12-16)
 * 체크 원 18(24 영역) — 꺼짐 #DDDDDD / 켜짐 brand, 안에 흰 체크.
 * AgreeAll: 높이 40, 18 Bold #1A1A1A, 아래 1px #DDDDDD 선.
 * AgreeRow: 높이 40, 14 #333 + 오른쪽 '보기' 화살표(#949494).
 */

export function CheckCircle({ checked, className = '' }: { checked: boolean; className?: string }) {
  return (
    <CheckCircleIcon
      className={`size-6 shrink-0 ${checked ? 'text-desk-brand' : 'text-desk-border-strong'} ${className}`}
    />
  );
}

export function AgreeAll({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex h-10 w-full items-center gap-2 border-b border-desk-border-strong text-left"
    >
      <CheckCircle checked={checked} />
      <span className="text-[18px] font-bold text-desk-text-primary">{label}</span>
    </button>
  );
}

export function AgreeRow({
  label,
  checked,
  onChange,
  onView,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  /** 있으면 오른쪽에 약관 보기 화살표 */
  onView?: () => void;
}) {
  return (
    <div className="flex h-10 items-center">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="flex min-w-0 flex-1 items-center gap-3.5 text-left"
      >
        <CheckCircle checked={checked} />
        <span className="truncate text-[14px] text-desk-text-secondary">{label}</span>
      </button>
      {onView && (
        <button type="button" onClick={onView} aria-label={`${label} 보기`} className="shrink-0">
          <ChevronRightIcon className="size-6 text-desk-text-placeholder" />
        </button>
      )}
    </div>
  );
}
