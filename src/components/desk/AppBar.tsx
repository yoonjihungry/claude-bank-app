import type { ReactNode } from 'react';
import { ArrowLeftIcon, ClearIcon, CloseIcon, HeartIcon, ResetIcon, ShareIcon } from './icons';

// 공유데스크 상단 앱바 — 높이 56, 좌우 여백 20, 아이콘 24, 타이틀 16 SemiBold 가운데.
// 시트의 8가지 변형을 props 조합으로 만든다:
//   뒤로 / 뒤로+하트·공유 / 뒤로+타이틀 / +수정 글자 / +새로고침 / 뒤로+검색창 / 왼쪽 타이틀 / 타이틀+닫기

interface Props {
  title?: string;
  /** 타이틀을 왼쪽 정렬(뒤로가기 없음) */
  titleLeft?: boolean;
  onBack?: () => void;
  /** 오른쪽 영역 */
  right?: ReactNode;
  /** 타이틀 대신 검색창(값 + 지우기) */
  /** 값이 비면 placeholder를 흐리게 보이고 지우기 버튼을 숨긴다 */
  search?: { value: string; placeholder?: string; onClear?: () => void; onClick?: () => void };
  /** 화면에서 붙이는 위치·선(sticky top-0 z-30, border-b 등) */
  className?: string;
}

const iconBtn = 'flex size-6 items-center justify-center text-desk-text-primary';

export function AppBar({ title, titleLeft, onBack, right, search, className = '' }: Props) {
  return (
    <header className={`relative flex h-14 items-center gap-3 bg-desk-surface px-5 ${className}`}>
      {onBack && (
        <button type="button" aria-label="뒤로" onClick={onBack} className={iconBtn}>
          <ArrowLeftIcon className="size-6" />
        </button>
      )}
      {search && (
        <div className="flex h-10 flex-1 items-center rounded-full bg-desk-bg-subtle pr-3 pl-5">
          <button
            type="button"
            onClick={search.onClick}
            className={`flex-1 truncate text-left text-[14px] ${
              search.value ? 'font-semibold text-desk-text-primary' : 'text-desk-text-placeholder'
            }`}
          >
            {search.value || search.placeholder}
          </button>
          {search.value && (
            <button type="button" aria-label="지우기" onClick={search.onClear} className="text-desk-text-caption">
              <ClearIcon className="size-5" />
            </button>
          )}
        </div>
      )}
      {title && (
        <h1
          className={
            titleLeft
              ? 'text-[16px] font-bold text-desk-text-primary'
              : 'pointer-events-none absolute inset-x-0 text-center text-[16px] font-semibold text-desk-text-primary'
          }
        >
          {title}
        </h1>
      )}
      {right && <div className="ml-auto flex items-center gap-4">{right}</div>}
    </header>
  );
}

/** 앱바 오른쪽에 넣는 미리 만든 조각들 */
export const AppBarActions = {
  LikeShare: ({ liked, onLike, onShare }: { liked?: boolean; onLike?: () => void; onShare?: () => void }) => (
    <>
      <button type="button" aria-label="좋아요" onClick={onLike} className={liked ? `${iconBtn} !text-desk-brand` : iconBtn}>
        <HeartIcon className="size-6" filled={liked} />
      </button>
      <button type="button" aria-label="공유" onClick={onShare} className={iconBtn}>
        <ShareIcon className="size-6" />
      </button>
    </>
  ),
  Text: ({ label, onClick }: { label: string; onClick?: () => void }) => (
    <button type="button" onClick={onClick} className="text-[12px] text-desk-text-quaternary">
      {label}
    </button>
  ),
  Reset: ({ onClick }: { onClick?: () => void }) => (
    <button type="button" aria-label="초기화" onClick={onClick} className={iconBtn}>
      <ResetIcon className="size-6" />
    </button>
  ),
  Close: ({ onClick }: { onClick?: () => void }) => (
    <button type="button" aria-label="닫기" onClick={onClick} className={iconBtn}>
      <CloseIcon className="size-6" />
    </button>
  ),
};
