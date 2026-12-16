// 공유데스크(/desk) 공용 아이콘 — 컴포넌트 시트(2026-12-16) 아이콘 행을 보고 그린 인라인 SVG.
// 모두 24×24 격자, 선 1.6, currentColor. 크기는 className(size-6 등)으로, 색은 text-* 토큰으로 준다.
// 피그마 SVG 원본을 받으면 path만 교체한다(이름·props는 유지).

import type { ReactNode } from 'react';

type IconProps = { className?: string };

function Svg({ className, children, fill = 'none' }: IconProps & { children: ReactNode; fill?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill={fill} className={className} aria-hidden>
      {children}
    </svg>
  );
}

const line = { stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const HomeIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 10.2 12 4l8 6.2V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-8.8Z" {...line} />
    <path d="M9 20v-4.5a3 3 0 0 1 6 0V20" {...line} />
  </Svg>
);
export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="11" cy="11" r="6.5" {...line} />
    <path d="m16 16 4 4" {...line} />
  </Svg>
);
export const CalendarIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="4" y="5.5" width="16" height="14.5" rx="2" {...line} />
    <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" {...line} />
  </Svg>
);
export const UserIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="3.8" {...line} />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" {...line} />
  </Svg>
);
/** 채워진 위치 핀(가운데 흰 점) */
export const PinFilledIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 21.5s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" fill="currentColor" />
    <circle cx="12" cy="10.3" r="2.2" fill="hsl(var(--desk-surface))" />
  </Svg>
);
/** 입력 지우기 — 회색 원 + 흰 X */
export const ClearIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" fill="currentColor" />
    <path d="m9 9 6 6M15 9l-6 6" stroke="hsl(var(--desk-surface))" strokeWidth={1.6} strokeLinecap="round" />
  </Svg>
);
/** 체크 원(비활성 체크박스 모양) — 원 + 흰 체크 */
export const CheckCircleIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="9" fill="currentColor" />
    <path d="m8 12.2 2.7 2.6L16 9.5" stroke="hsl(var(--desk-surface))" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);
export const ChevronUpIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m7 14.5 5-5 5 5" {...line} />
  </Svg>
);
export const ChevronDownIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m7 9.5 5 5 5-5" {...line} />
  </Svg>
);
export const ChevronLeftIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m14.5 7-5 5 5 5" {...line} />
  </Svg>
);
export const ChevronRightIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m9.5 7 5 5-5 5" {...line} />
  </Svg>
);
export const ArrowLeftIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M20 12H4.5M10.5 6l-6 6 6 6" {...line} />
  </Svg>
);
export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m5.5 5.5 13 13M18.5 5.5l-13 13" {...line} />
  </Svg>
);
/** 되돌리기(초기화) — 반시계 화살표 */
export const ResetIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M5 12a7 7 0 1 0 2.1-5" {...line} />
    <path d="M5 4v4h4" {...line} />
  </Svg>
);
/** 새로고침 — 양방향 화살표 */
export const RefreshIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M19.5 10A7.5 7.5 0 0 0 6 7.2L4.5 9" {...line} />
    <path d="M4.5 5v4h4" {...line} />
    <path d="M4.5 14A7.5 7.5 0 0 0 18 16.8l1.5-1.8" {...line} />
    <path d="M19.5 19v-4h-4" {...line} />
  </Svg>
);
export const ShareIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" {...line} />
    <path d="M4.5 13.5V19a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5.5" {...line} />
  </Svg>
);
export const BellIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15L6 16.5Z" {...line} />
    <path d="M10 20.5h4" {...line} />
  </Svg>
);
export const HeartIcon = ({ className, filled }: IconProps & { filled?: boolean }) => (
  <Svg className={className}>
    <path
      d="M12 19.5s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 6.6a4.3 4.3 0 0 1 7.5 2.9c0 5.4-7.5 10-7.5 10Z"
      {...line}
      fill={filled ? 'currentColor' : 'none'}
    />
  </Svg>
);
export const PlusCircleIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" {...line} />
    <path d="M12 8v8M8 12h8" {...line} />
  </Svg>
);
export const InfoIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" {...line} />
    <path d="M12 11v5" {...line} />
    <circle cx="12" cy="8" r="1" fill="currentColor" />
  </Svg>
);
export const CheckIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" {...line} />
  </Svg>
);
export const PlusIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 4.5v15M4.5 12h15" {...line} />
  </Svg>
);
export const ListIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20" {...line} />
    <circle cx="5" cy="6.5" r="1" fill="currentColor" />
    <circle cx="5" cy="12" r="1" fill="currentColor" />
    <circle cx="5" cy="17.5" r="1" fill="currentColor" />
  </Svg>
);
/** 내 위치(조준점) */
export const LocateIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="7" {...line} />
    <circle cx="12" cy="12" r="1.8" fill="currentColor" />
    <path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5" {...line} />
  </Svg>
);
/** 건물(오피스) */
export const BuildingIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 20V5.5L12 3v17M12 9h7a1 1 0 0 1 1 1v10" {...line} />
    <path d="M2.5 20h19M7 8h2M7 11.5h2M7 15h2M15 13h2M15 16.5h2" {...line} />
  </Svg>
);
/** 사진 자리(실제 이미지로 교체 전) */
export const ImagePlaceholderIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth={1.4} />
    <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" />
    <path d="m4 17 5-4 4 3 3-2 4 3" stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" />
  </Svg>
);

/** 미리보기·문서용 목록(시트 순서) */
export const ICONS = [
  ['HomeIcon', HomeIcon],
  ['SearchIcon', SearchIcon],
  ['CalendarIcon', CalendarIcon],
  ['UserIcon', UserIcon],
  ['PinFilledIcon', PinFilledIcon],
  ['ClearIcon', ClearIcon],
  ['CheckCircleIcon', CheckCircleIcon],
  ['ChevronUpIcon', ChevronUpIcon],
  ['ChevronDownIcon', ChevronDownIcon],
  ['ChevronLeftIcon', ChevronLeftIcon],
  ['ChevronRightIcon', ChevronRightIcon],
  ['ArrowLeftIcon', ArrowLeftIcon],
  ['CloseIcon', CloseIcon],
  ['ResetIcon', ResetIcon],
  ['RefreshIcon', RefreshIcon],
  ['ShareIcon', ShareIcon],
  ['BellIcon', BellIcon],
  ['HeartIcon', HeartIcon],
  ['PlusCircleIcon', PlusCircleIcon],
  ['InfoIcon', InfoIcon],
  ['CheckIcon', CheckIcon],
  ['PlusIcon', PlusIcon],
  ['ListIcon', ListIcon],
  ['LocateIcon', LocateIcon],
  ['BuildingIcon', BuildingIcon],
] as const;
