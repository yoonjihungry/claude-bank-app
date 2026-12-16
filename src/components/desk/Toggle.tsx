// 공유데스크 토글 스위치 — 46×27, 꺼짐 #DDDDDD / 켜짐 brand, 흰 원 23.

interface Props {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
}

export function Toggle({ checked, onChange, label }: Props) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-[27px] w-[46px] shrink-0 rounded-full transition-colors ${
        checked ? 'bg-desk-brand' : 'bg-desk-border-strong'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 size-[23px] rounded-full bg-desk-surface shadow-desk-card transition-transform ${
          checked ? 'translate-x-[19px]' : ''
        }`}
      />
    </button>
  );
}

/** 글자 + 토글 한 줄(설정 목록) — 높이 60 */
export function ToggleRow({ label, checked, onChange }: Props & { label: string }) {
  return (
    <div className="flex h-15 items-center justify-between">
      <span className="text-[14px] text-desk-text-secondary">{label}</span>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}
