import type { ComponentType } from 'react';
import { CalendarIcon, HeartIcon, HomeIcon, SearchIcon, UserIcon } from './icons';

// 공유데스크 하단 탭바 — 5칸, 아이콘 24 + 라벨 11. 선택 brand / 미선택 #1A1A1A.

export type TabKey = 'home' | 'search' | 'like' | 'usage' | 'my';

export const TABS: { key: TabKey; label: string; Icon: ComponentType<{ className?: string }> }[] = [
  { key: 'home', label: '홈', Icon: HomeIcon },
  { key: 'search', label: '검색', Icon: SearchIcon },
  { key: 'like', label: '좋아요', Icon: HeartIcon },
  { key: 'usage', label: '이용 내역', Icon: CalendarIcon },
  { key: 'my', label: '마이페이지', Icon: UserIcon },
];

/** 탭별 이동 주소. '좋아요'는 아직 화면이 없어 비워 둔다. */
export const TAB_HREF: Partial<Record<TabKey, string>> = {
  home: '/desk',
  search: '/desk/search',
  usage: '/desk/usage',
  my: '/desk/my',
};

interface ItemProps {
  label: string;
  Icon: ComponentType<{ className?: string }>;
  active?: boolean;
  onClick?: () => void;
}

/** 탭 한 칸 */
export function TabBarItem({ label, Icon, active, onClick }: ItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`flex flex-1 flex-col items-center gap-1 py-2 ${
        active ? 'font-semibold text-desk-brand' : 'text-desk-text-primary'
      }`}
    >
      <Icon className="size-6" />
      <span className="text-[11px]">{label}</span>
    </button>
  );
}

export function TabBar({ active, onChange }: { active: TabKey; onChange?: (k: TabKey) => void }) {
  return (
    <nav className="flex bg-desk-surface px-2">
      {TABS.map((t) => (
        <TabBarItem key={t.key} label={t.label} Icon={t.Icon} active={t.key === active} onClick={() => onChange?.(t.key)} />
      ))}
    </nav>
  );
}
