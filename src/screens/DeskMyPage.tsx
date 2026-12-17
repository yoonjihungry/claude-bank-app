'use client';

// 공유데스크 데모 '마이페이지' 화면 (/desk/my)
// 첨부 시안을 옮긴 마이페이지. 헤더(GONGDE+알림) → 프로필(이름·로그아웃) → 이용/찜/후기 요약 →
// 메뉴 그룹 3개(혜택·결제 / 계정·약관 / 고객 지원) → 고객센터(상담 버튼) → 하단 탭.
// 색은 전부 기존 --desk-* 토큰만, 데이터는 /desk 톤에 맞춘 샘플이다.
// 가짜 로그인(deskAuthStore) 상태가 아니면 로그인 화면으로 보낸다. 로그아웃은 확인 팝업 → 홈.

import { Button } from '@/components/desk/Button';
import { ConfirmDialog } from '@/components/desk/ConfirmDialog';
import { BellIcon, ChevronRightIcon } from '@/components/desk/icons';
import { TAB_HREF, TabBar } from '@/components/desk/TabBar';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { deskLogout, isDeskLoggedIn } from './deskAuthStore';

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

function Profile({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <button type="button" className="flex items-center gap-1 text-desk-text-primary">
        <span className="text-[22px] font-bold">{PROFILE_NAME}</span>
        <ChevronRightIcon className="h-5 w-5 text-desk-text-caption" />
      </button>
      <button
        type="button"
        onClick={onLogout}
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
        <Button size="M" variant="outline" className="flex-1">
          채팅 상담
        </Button>
        <Button size="M" className="flex-1">
          전화 상담
        </Button>
      </div>
    </section>
  );
}

function BottomNav() {
  const router = useRouter();
  return (
    <div className="sticky bottom-0 z-20 mt-auto bg-desk-surface">
      <TabBar
        active="my"
        onChange={(k) => {
          const href = TAB_HREF[k];
          if (href && k !== 'my') router.push(href);
        }}
      />
    </div>
  );
}

// ── 페이지 ─────────────────────────────────────────────────────────────
export default function DeskMyPage() {
  const router = useRouter();
  // 저장소는 브라우저에만 있어 마운트 후에 확인한다. 확인 전에는 아무것도 그리지 않는다(깜빡임 방지).
  const [ready, setReady] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    if (isDeskLoggedIn()) setReady(true);
    else router.replace('/desk/login?next=/desk/my');
  }, [router]);

  if (!ready) return <div className="min-h-screen bg-muted-foreground/10" />;

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        <Header />
        <Profile onLogout={() => setConfirmLogout(true)} />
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
      {confirmLogout && (
        <ConfirmDialog
          title="로그아웃할까요?"
          confirmLabel="로그아웃"
          onCancel={() => setConfirmLogout(false)}
          onConfirm={() => {
            deskLogout();
            router.replace('/desk');
          }}
        />
      )}
    </div>
  );
}
