import { ChevronLeftIcon, ChevronRightIcon } from '@/components/desk/icons';

/**
 * 페이지 이동 (컴포넌트 시트 2026-12-16)
 * 이전·다음 버튼 40×32, 1px #EEEEEE 테두리, 라운드 8. 끝 페이지면 화살표가 #DDDDDD(비활성).
 * 가운데 '01 / 03' — 현재 쪽 #333 Medium, 나머지 #949494. 두 자리로 맞춘다.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (page: number) => void }) {
  const canPrev = page > 1;
  const canNext = page < total;
  const btn = 'flex h-8 w-10 items-center justify-center rounded-lg border border-desk-border-default bg-desk-surface';

  return (
    <div className="inline-flex items-center gap-4">
      <button type="button" aria-label="이전 페이지" disabled={!canPrev} onClick={() => onChange(page - 1)} className={btn}>
        <ChevronLeftIcon className={`size-6 ${canPrev ? 'text-desk-text-secondary' : 'text-desk-border-strong'}`} />
      </button>
      <p className="flex gap-2.5 text-[14px] tabular-nums">
        <span className="font-medium text-desk-text-secondary">{pad(page)}</span>
        <span className="text-desk-text-placeholder">/</span>
        <span className="text-desk-text-placeholder">{pad(total)}</span>
      </p>
      <button type="button" aria-label="다음 페이지" disabled={!canNext} onClick={() => onChange(page + 1)} className={btn}>
        <ChevronRightIcon className={`size-6 ${canNext ? 'text-desk-text-secondary' : 'text-desk-border-strong'}`} />
      </button>
    </div>
  );
}
