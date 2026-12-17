import type { ReactNode } from 'react';

// 공유데스크 칩 — 라운드 999. 크기 L 36 / S 32.
// 상태: default(흰 바탕+회색 선) / weak(연한 주황 선택 — 다중 선택 필터) / solid(진한 주황 — 단일 선택 강조)

export type ChipState = 'default' | 'weak' | 'solid';

const STATE: Record<ChipState, string> = {
  default: 'border-desk-border-default bg-desk-surface text-desk-text-tertiary',
  weak: 'border-desk-brand-subtle bg-desk-brand-weak text-desk-brand-strong',
  solid: 'border-desk-brand bg-desk-brand font-semibold text-desk-on-dark',
};

interface Props {
  state?: ChipState;
  size?: 'L' | 'S';
  onClick?: () => void;
  /** 바깥 배치용(예: flex-1로 칸 나눠 쓰기) */
  className?: string;
  children: ReactNode;
}

export function Chip({ state = 'default', size = 'L', onClick, className = '', children }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={state !== 'default'}
      className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border font-medium ${
        size === 'L' ? 'h-9 px-4 text-[14px]' : 'h-8 px-3.5 text-[13px]'
      } ${STATE[state]} ${className}`}
    >
      {children}
    </button>
  );
}
