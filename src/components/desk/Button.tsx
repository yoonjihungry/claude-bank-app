import type { ButtonHTMLAttributes, ReactNode } from 'react';

// 공유데스크 버튼 — 컴포넌트 시트 기준
// Large 52(화면 하단 주요 동작) / Medium 44(카드 안 동작), 라운드 12, 글자 16·13 SemiBold.

export type ButtonVariant = 'primary' | 'subtle' | 'disabled' | 'outline' | 'danger';
export type ButtonSize = 'L' | 'M';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'bg-desk-brand text-desk-on-dark active:bg-desk-brand-pressed',
  subtle: 'bg-desk-brand-subtle text-desk-brand-strong',
  disabled: 'bg-desk-border-default text-desk-text-placeholder',
  outline: 'border border-desk-border-strong bg-desk-surface text-desk-text-secondary',
  danger: 'bg-desk-status-error text-desk-on-dark',
};

const SIZE: Record<ButtonSize, string> = {
  L: 'h-13 text-[16px]',
  M: 'h-11 text-[13px]',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** 미리보기용 — 눌린 상태를 고정해서 보여준다(primary만 해당) */
  pressed?: boolean;
  children: ReactNode;
}

export function Button({ variant = 'primary', size = 'L', pressed, className = '', children, ...rest }: Props) {
  const isDisabled = variant === 'disabled' || rest.disabled;
  return (
    <button
      type="button"
      {...rest}
      disabled={isDisabled}
      className={`flex items-center justify-center rounded-xl px-4 font-semibold ${SIZE[size]} ${
        VARIANT[isDisabled ? 'disabled' : variant]
      } ${pressed && variant === 'primary' ? '!bg-desk-brand-pressed' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

/** iOS 홈 인디케이터 영역(34) — 화면 맨 아래 막대 */
export function HomeIndicator() {
  return (
    <div className="flex h-[34px] items-end justify-center pb-2">
      <span className="h-[5px] w-32 rounded-full bg-desk-text-primary" />
    </div>
  );
}

interface BottomCTAProps {
  /** 버튼 하나(주요 동작) */
  primary: ReactNode;
  onPrimary?: () => void;
  /** 있으면 왼쪽 테두리 버튼 + 오른쪽 주요 버튼(약 1:2) */
  secondary?: ReactNode;
  onSecondary?: () => void;
  /** 버튼 아래 텍스트 링크 줄(마지막 항목이 굵게) */
  links?: { label: string; onClick?: () => void }[];
  primaryDisabled?: boolean;
  /** iOS 홈 인디케이터 막대(34). 웹 화면에서는 끄고 아래 여백 24만 둔다 */
  homeIndicator?: boolean;
  className?: string;
}

/** 하단 고정 버튼 바 — 버튼 1개(+링크 줄) 또는 버튼 2개 */
export function BottomCTA({
  primary,
  onPrimary,
  secondary,
  onSecondary,
  links,
  primaryDisabled,
  homeIndicator = true,
  className = '',
}: BottomCTAProps) {
  return (
    <div className={`bg-desk-surface px-5 pt-4 ${homeIndicator ? '' : 'pb-6'} ${className}`}>
      <div className="flex gap-2">
        {secondary && (
          <Button variant="outline" className="w-[100px] shrink-0" onClick={onSecondary}>
            {secondary}
          </Button>
        )}
        <Button className="flex-1" variant={primaryDisabled ? 'disabled' : 'primary'} onClick={onPrimary}>
          {primary}
        </Button>
      </div>
      {links && (
        <div className="mt-4 flex items-center justify-center text-[12px]">
          {links.map((l, i) => (
            <span key={l.label} className="flex items-center">
              {i > 0 && <span className="mx-2.5 h-2.5 w-px bg-desk-border-strong" />}
              <button
                type="button"
                onClick={l.onClick}
                className={i === links.length - 1 ? 'font-semibold text-desk-text-primary' : 'text-desk-text-caption'}
              >
                {l.label}
              </button>
            </span>
          ))}
        </div>
      )}
      {homeIndicator && <HomeIndicator />}
    </div>
  );
}
