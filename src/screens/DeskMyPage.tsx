'use client';

// 공유데스크 데모 '마이페이지' 화면 (/desk/my)
// 첨부 시안을 옮긴 마이페이지. 헤더(GONGDE+알림) → 프로필(이름·로그아웃) → 이용/찜/후기 요약 →
// 메뉴 그룹 3개(혜택·결제 / 계정·약관 / 고객 지원) → 고객센터(상담 버튼) → 하단 탭.
// 색은 전부 기존 --desk-* 토큰만, 데이터는 /desk 톤에 맞춘 샘플이다.

import { useState } from 'react';
import { useRouter } from 'next/navigation';

// ── 데이터(플레이스홀더) ────────────────────────────────────────────────
const PROFILE_NAME = '홍길동';
const STATS: { label: string; value: string }[] = [
  { label: '이용', value: '8' },
  { label: '찜', value: '3' },
  { label: '후기', value: '6' },
];
const MENU_GROUPS: { title: string; items: string[] }[] = [
  { title: '혜택·결제', items: ['프로모션·쿠폰', '친구 추천', '환불 이력'] },
  { title: '계정·약관', items: ['알림', '개인정보 권리', '약관·동의', '비밀번호 변경', '회원탈퇴'] },
  { title: '고객 지원', items: ['1:1 문의', '자주 묻는 질문'] },
];

// ── 아이콘 ─────────────────────────────────────────────────────────────
type IconProps = { className?: string };
const BellIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="M6 9a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13 6 9Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M10 18a2 2 0 0 0 4 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const ChevronRight = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
    <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const HomeIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <path d="M3 8.5 10 3l7 5.5V16a1 1 0 0 1-1 1h-3v-5H7v5H4a1 1 0 0 1-1-1V8.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);
const SearchIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="m13.5 13.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const CalendarIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <rect x="3" y="4.5" width="14" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 8h14M7 3v3M13 3v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
const UserIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden>
    <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
    <path d="M4 16.5a6 6 0 0 1 12 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

// ── 섹션들 ─────────────────────────────────────────────────────────────
function Header() {
  return (
    <header className="flex h-[60px] items-center justify-between bg-desk-surface px-5">
      <span className="text-[20px] font-extrabold tracking-tight text-desk-brand">GONGDE</span>
      <button type="button" aria-label="알림" className="text-desk-text-primary">
        <BellIcon className="h-6 w-6" />
      </button>
    </header>
  );
}

function Profile() {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <button type="button" className="flex items-center gap-1 text-desk-text-primary">
        <span className="text-[22px] font-bold">{PROFILE_NAME}</span>
        <ChevronRight className="h-5 w-5 text-desk-text-caption" />
      </button>
      <button
        type="button"
        className="rounded-full border border-desk-border-strong px-3.5 py-1.5 text-[13px] font-medium text-desk-text-secondary"
      >
        로그아웃
      </button>
    </div>
  );
}

function StatsCard() {
  return (
    <div className="mx-5 grid grid-cols-3 rounded-xl bg-desk-bg-subtle py-5">
      {STATS.map((s, i) => (
        <div
          key={s.label}
          className={`flex flex-col items-center gap-1.5 ${i === 1 ? 'border-x border-desk-border-strong/60' : ''}`}
        >
          <span className="text-[13px] font-medium text-desk-text-caption">{s.label}</span>
          <span className="text-[20px] font-bold text-desk-text-primary">{s.value}</span>
        </div>
      ))}
    </div>
  );
}

function MenuGroup({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="flex flex-col">
      <h2 className="px-5 pb-1 pt-7 text-[13px] font-medium text-desk-text-placeholder">{title}</h2>
      {items.map((label) => (
        <button key={label} type="button" className="px-5 py-3.5 text-left text-[14px] font-semibold text-desk-text-primary">
          {label}
        </button>
      ))}
    </section>
  );
}

function SupportSection() {
  return (
    <section className="flex flex-col gap-3 px-5 pb-8 pt-7">
      <h2 className="text-[16px] font-bold text-desk-text-primary">고객센터</h2>
      <div className="flex flex-col gap-1">
        <p className="text-[13px] text-desk-text-secondary">support@sharedesk.co.kr</p>
        <p className="text-[13px] text-desk-text-caption">운영시간 : 평일 09:00 ~ 18:00 (점심시간 12:00 ~ 13:00)</p>
      </div>
      <div className="mt-1 flex gap-2.5">
        <button
          type="button"
          className="flex-1 rounded-xl border border-desk-border-strong py-3.5 text-[14px] font-bold text-desk-text-secondary"
        >
          채팅 상담
        </button>
        <button type="button" className="flex-1 rounded-xl bg-desk-brand py-3.5 text-[14px] font-bold text-desk-on-dark">
          전화 상담
        </button>
      </div>
    </section>
  );
}

function BottomNav() {
  const router = useRouter();
  const tabs = [
    { label: '홈', icon: HomeIcon, href: '/desk' as string | undefined },
    { label: '검색', icon: SearchIcon, href: '/desk/search' },
    { label: '이용 내역', icon: CalendarIcon, href: '/desk/usage' },
    { label: '마이페이지', icon: UserIcon, href: undefined },
  ];
  const [active, setActive] = useState('마이페이지');
  return (
    <div className="sticky bottom-0 z-20 mt-auto bg-desk-surface">
      <nav className="flex items-center justify-around py-2">
        {tabs.map(({ label, icon: Icon, href }) => {
          const isActive = active === label;
          return (
            <button
              key={label}
              type="button"
              onClick={() => (href ? router.push(href) : setActive(label))}
              aria-pressed={isActive}
              className={`flex w-[68px] flex-col items-center gap-1.5 py-1 ${isActive ? 'text-desk-brand' : 'text-desk-text-secondary'}`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[11px] font-bold">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskMyPage() {
  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        <Header />
        <Profile />
        <StatsCard />
        {MENU_GROUPS.map((g, i) => (
          <div key={g.title} className="flex flex-col">
            {i > 0 && <div className="mx-5 h-px bg-desk-border-default" />}
            <MenuGroup title={g.title} items={g.items} />
          </div>
        ))}
        <div className="mx-5 h-px bg-desk-border-default" />
        <SupportSection />
        <BottomNav />
      </div>
    </div>
  );
}
