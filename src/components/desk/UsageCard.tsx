import { Button } from './Button';
import { ImagePlaceholderIcon } from './icons';

// 공유데스크 이용내역 카드 — 날짜·상세 정보 / 상태 + 안내 / 썸네일·이름 / 이용 기간 박스 / 버튼 2개(Medium 44).

interface Props {
  date: string; // '2026.07.10'
  status: string; // '승인 완료'
  notice?: string; // '24시간 내에 결제를 진행해 주세요'
  office: string;
  desk: string;
  start: string; // '26.08.00(월)'
  end: string;
  /** [왼쪽 테두리 버튼, 오른쪽 주요 버튼] */
  actions?: [string, string];
  onDetail?: () => void;
  onAction?: (index: 0 | 1) => void;
}

export function UsageCard({ date, status, notice, office, desk, start, end, actions, onDetail, onAction }: Props) {
  return (
    <article>
      <div className="flex items-center justify-between">
        <p className="text-[18px] font-bold text-desk-text-primary">{date}</p>
        <button type="button" onClick={onDetail} className="text-[13px] text-desk-text-secondary underline underline-offset-2">
          상세 정보
        </button>
      </div>
      <p className="mt-3 flex items-center text-[13px]">
        <span className="font-semibold text-desk-brand">{status}</span>
        {notice && (
          <>
            <span className="mx-2 h-3 w-px bg-desk-border-strong" />
            <span className="text-desk-text-tertiary">{notice}</span>
          </>
        )}
      </p>
      <div className="mt-3 flex items-center gap-4">
        <div className="flex size-[60px] shrink-0 items-center justify-center rounded-lg bg-desk-bg-subtle">
          <ImagePlaceholderIcon className="size-6 text-desk-text-placeholder" />
        </div>
        <p className="text-[16px] leading-snug font-semibold text-desk-text-primary">
          {office}
          <br />
          {desk}
        </p>
      </div>
      <div className="mt-3 flex h-16 items-center rounded-xl bg-desk-bg-subtle">
        {[
          ['이용 시작일', start],
          ['이용 종료일', end],
        ].map(([k, v], i) => (
          <div key={k} className={`flex-1 px-5 ${i ? 'border-l border-desk-border-default' : ''}`}>
            <p className="text-[12px] text-desk-text-caption">{k}</p>
            <p className="mt-0.5 text-[14px] font-semibold text-desk-text-primary">{v}</p>
          </div>
        ))}
      </div>
      {actions && (
        <div className="mt-4 flex gap-2">
          <Button size="M" variant="outline" className="flex-1" onClick={() => onAction?.(0)}>
            {actions[0]}
          </Button>
          <Button size="M" className="flex-1" onClick={() => onAction?.(1)}>
            {actions[1]}
          </Button>
        </div>
      )}
    </article>
  );
}
