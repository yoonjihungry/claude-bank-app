// 공유데스크 섹션 타이틀 — 크기 3단계(L 24 / M 20 / S 16, 모두 Bold) + 선택적 서브문구(14 #6B6B6B).

const SIZE = { L: 'text-[24px]', M: 'text-[20px]', S: 'text-[16px]' } as const;

interface Props {
  title: string;
  sub?: string;
  size?: keyof typeof SIZE;
}

export function TitleBlock({ title, sub, size = 'M' }: Props) {
  return (
    <div>
      <h2 className={`font-bold text-desk-text-primary ${SIZE[size]}`}>{title}</h2>
      {sub && <p className="mt-2 text-[14px] text-desk-text-quaternary">{sub}</p>}
    </div>
  );
}

/** 섹션 사이 굵은 구분 띠(높이 10, #F8F8FA) — 화면 폭 전체 */
export function SectionDivider() {
  return <div className="h-2.5 bg-desk-bg-subtle" />;
}
