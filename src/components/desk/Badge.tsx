// 공유데스크 배지 — 높이 20, 라운드 4, 글자 11 SemiBold.
// 종류별 색은 컴포넌트 시트에서 픽셀로 딴 값(tokens.css의 --desk-grade-*, --desk-status-*-soft 등).

export type BadgeKind =
  | 'basic'
  | 'standard'
  | 'premium'
  | 'neutral' // 신규·접수 완료
  | 'verified' // 검증 사장님
  | 'top' // TOP 사장님
  | 'warning' // 주의필요
  | 'suspended' // 정지
  | 'dark' // 즉시 입주
  | 'progress'; // 처리 중

const KIND: Record<BadgeKind, string> = {
  basic: 'bg-desk-grade-basic-soft text-desk-grade-basic',
  standard: 'bg-desk-status-info-soft text-desk-status-info',
  premium: 'bg-desk-grade-premium-soft text-desk-grade-premium',
  neutral: 'bg-desk-border-default text-desk-text-tertiary',
  verified: 'bg-desk-status-success-soft text-desk-status-success',
  top: 'bg-desk-brand text-desk-on-dark',
  warning: 'bg-desk-status-error-soft text-desk-status-error',
  suspended: 'bg-desk-status-suspended text-desk-on-dark',
  dark: 'bg-desk-text-secondary text-desk-on-dark',
  progress: 'bg-desk-brand-subtle text-desk-brand-strong',
};

/** 등급 문자열(BASIC/STANDARD/PREMIUM) → 배지 종류 */
export const gradeKind = (grade: string): BadgeKind =>
  grade === 'PREMIUM' ? 'premium' : grade === 'STANDARD' ? 'standard' : 'basic';

export function Badge({ kind, children }: { kind: BadgeKind; children: string }) {
  return (
    <span className={`inline-flex h-5 items-center rounded px-1.5 text-[11px] font-semibold ${KIND[kind]}`}>
      {children}
    </span>
  );
}
