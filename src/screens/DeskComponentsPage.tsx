'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { AppBar, AppBarActions } from '@/components/desk/AppBar';
import { Badge, type BadgeKind } from '@/components/desk/Badge';
import { BottomCTA, Button, type ButtonVariant } from '@/components/desk/Button';
import { Chip, type ChipState } from '@/components/desk/Chip';
import { ICONS } from '@/components/desk/icons';
import { TabBar, TabBarItem, TABS, type TabKey } from '@/components/desk/TabBar';
import { Tabs } from '@/components/desk/Tabs';
import { FormField, TextField } from '@/components/desk/TextField';
import { SectionDivider, TitleBlock } from '@/components/desk/TitleBlock';
import { Toggle, ToggleRow } from '@/components/desk/Toggle';
import { UsageCard } from '@/components/desk/UsageCard';

/**
 * 공유데스크 컴포넌트 미리보기 (/desk/components) — PC 전용 레이아웃
 * src/components/desk/ 의 공용 컴포넌트를 컴포넌트 시트(2026-12-16) 순서대로 실제 렌더해 보여준다.
 * 왼쪽 목차 + 오른쪽 섹션. 모바일 크기 컴포넌트(앱바·카드 등)는 360 프레임 안에 넣는다.
 * 규격 문서는 docs/desk-components.md. 칩·토글·탭·탭바·하트는 눌러 볼 수 있다.
 */

const BUTTONS: { variant: ButtonVariant; label: string; pressed?: boolean }[] = [
  { variant: 'primary', label: 'primary' },
  { variant: 'primary', label: 'primary · 눌림', pressed: true },
  { variant: 'subtle', label: 'subtle' },
  { variant: 'disabled', label: 'disabled' },
  { variant: 'outline', label: 'outline' },
  { variant: 'danger', label: 'danger' },
];

const BADGES: [BadgeKind, string][] = [
  ['basic', 'BASIC'],
  ['standard', 'STANDARD'],
  ['premium', 'PREMIUM'],
  ['neutral', '신규'],
  ['neutral', '접수 완료'],
  ['verified', '검증 사장님'],
  ['top', 'TOP 사장님'],
  ['warning', '주의필요'],
  ['suspended', '정지'],
  ['dark', '즉시 입주'],
  ['progress', '처리 중'],
];

const CHIP_STATES: ChipState[] = ['default', 'weak', 'solid'];
const TAB_ITEMS = ['카테고리', '카테고리 2'] as const;

const NAV: [string, string][] = [
  ['icons', '아이콘'],
  ['buttons', '버튼'],
  ['cta', '하단 고정 버튼'],
  ['badges', '배지'],
  ['chips', '칩'],
  ['tabs', '탭'],
  ['toggles', '토글'],
  ['inputs', '입력창'],
  ['appbar', '앱바'],
  ['tabbar', '하단 탭바'],
  ['title', '타이틀'],
  ['usage', '이용내역 카드'],
  ['divider', '구분 띠'],
];

function Section({ id, title, file, desc, children }: { id: string; title: string; file: string; desc: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-desk-border-default py-12 last:border-b-0">
      <div className="mb-6 flex items-baseline gap-4">
        <h2 className="text-[22px] font-bold text-desk-text-primary">{title}</h2>
        <code className="text-[13px] text-desk-text-caption">{file}</code>
      </div>
      <p className="mb-6 text-[14px] text-desk-text-tertiary">{desc}</p>
      <div className="rounded-xl bg-desk-bg-subtle p-8">{children}</div>
    </section>
  );
}

/** 변형 이름 + 샘플 */
function Item({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="mb-2 text-[12px] font-medium text-desk-text-quaternary">{label}</p>
      {children}
    </div>
  );
}

/** 모바일 화면 폭(360) 흰 프레임 */
function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`w-[360px] overflow-hidden rounded-xl border border-desk-border-default bg-desk-surface ${className}`}>
      {children}
    </div>
  );
}

export default function DeskComponentsPage() {
  const [chips, setChips] = useState<ChipState[]>(['default', 'weak', 'solid']);
  const [tab, setTab] = useState<(typeof TAB_ITEMS)[number]>('카테고리');
  const [tabFill, setTabFill] = useState<(typeof TAB_ITEMS)[number]>('카테고리 2');
  const [toggles, setToggles] = useState([false, true]);
  const [navTab, setNavTab] = useState<TabKey>('home');
  const [liked, setLiked] = useState(false);

  const cycleChip = (i: number) =>
    setChips((prev) => prev.map((s, j) => (j === i ? CHIP_STATES[(CHIP_STATES.indexOf(s) + 1) % 3] : s)));

  return (
    <div className="min-h-screen min-w-[1200px] bg-desk-surface">
      <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-desk-border-default bg-desk-surface px-10">
        <div className="flex items-baseline gap-3">
          <h1 className="text-[20px] font-bold text-desk-text-primary">공유데스크 컴포넌트</h1>
          <span className="text-[13px] text-desk-text-caption">규격 문서 docs/desk-components.md</span>
        </div>
        <Link href="/desk" className="text-[14px] font-semibold text-desk-text-secondary hover:text-desk-brand">
          공유데스크 홈으로
        </Link>
      </header>

      <div className="mx-auto flex max-w-[1400px] gap-12 px-10">
        <nav className="sticky top-16 h-[calc(100vh-4rem)] w-48 shrink-0 overflow-y-auto py-12">
          <ul className="space-y-1">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="block rounded-lg px-3 py-2 text-[14px] text-desk-text-tertiary hover:bg-desk-bg-subtle hover:text-desk-text-primary"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <main className="min-w-0 flex-1">
          <Section id="icons" title="아이콘" file="components/desk/icons.tsx" desc="24×24, 선 1.6, currentColor. 시트 이미지를 보고 그린 근사치예요.">
            <div className="grid grid-cols-8 gap-y-8">
              {ICONS.map(([name, Icon]) => (
                <div key={name} className="flex flex-col items-center gap-2">
                  <Icon className="size-6 text-desk-text-primary" />
                  <span className="text-[12px] text-desk-text-caption">{name.replace('Icon', '')}</span>
                </div>
              ))}
            </div>
          </Section>

          <Section id="buttons" title="버튼" file="components/desk/Button.tsx" desc="Large 52 · 16 SemiBold / Medium 44 · 13 SemiBold, 라운드 12.">
            <div className="flex gap-16">
              <Item label="size L (폭 320)">
                <div className="w-[320px] space-y-3">
                  {BUTTONS.map((b) => (
                    <Button key={b.label} variant={b.variant} pressed={b.pressed} className="w-full">
                      {b.label}
                    </Button>
                  ))}
                </div>
              </Item>
              <Item label="size M (폭 155)">
                <div className="w-[155px] space-y-3">
                  {BUTTONS.map((b) => (
                    <Button key={b.label} size="M" variant={b.variant} pressed={b.pressed} className="w-full">
                      {b.label}
                    </Button>
                  ))}
                </div>
              </Item>
            </div>
          </Section>

          <Section id="cta" title="하단 고정 버튼" file="components/desk/Button.tsx · BottomCTA" desc="버튼 1개(+링크 줄) 또는 테두리 100 + 주요 버튼. 아래는 홈 인디케이터 영역 34.">
            <div className="flex gap-8">
              <Item label="primary + links">
                <Frame>
                  <BottomCTA primary="Button" links={[{ label: '아이디 찾기' }, { label: '비밀번호 찾기' }, { label: '회원가입' }]} />
                </Frame>
              </Item>
              <Item label="secondary + primary">
                <Frame>
                  <BottomCTA primary="Button" secondary="Button" />
                </Frame>
              </Item>
            </div>
          </Section>

          <Section id="badges" title="배지" file="components/desk/Badge.tsx" desc="높이 20, 라운드 4, 11 SemiBold.">
            <div className="flex flex-wrap gap-x-8 gap-y-6">
              {BADGES.map(([kind, text]) => (
                <Item key={text} label={kind}>
                  <Badge kind={kind}>{text}</Badge>
                </Item>
              ))}
            </div>
          </Section>

          <Section id="chips" title="칩" file="components/desk/Chip.tsx" desc="L 36 · 14 / S 32 · 13, 라운드 999. 누르면 default → weak → solid 순으로 바뀌어요.">
            <div className="space-y-6">
              {(['L', 'S'] as const).map((size) => (
                <div key={size} className="flex gap-8">
                  {chips.map((s, i) => (
                    <Item key={i} label={`${size} · ${s}`}>
                      <Chip size={size} state={s} onClick={() => cycleChip(i)}>
                        카테고리
                      </Chip>
                    </Item>
                  ))}
                </div>
              ))}
            </div>
          </Section>

          <Section id="tabs" title="탭" file="components/desk/Tabs.tsx" desc="높이 44, 16px. 선택 2px 진한 밑줄 / 미선택 1px 연회색 밑줄.">
            <div className="flex gap-8">
              <Item label="글자 폭">
                <Frame className="p-5">
                  <Tabs items={TAB_ITEMS} value={tab} onChange={setTab} />
                </Frame>
              </Item>
              <Item label="fill">
                <Frame className="p-5">
                  <Tabs items={TAB_ITEMS} value={tabFill} onChange={setTabFill} fill />
                </Frame>
              </Item>
            </div>
          </Section>

          <Section id="toggles" title="토글" file="components/desk/Toggle.tsx" desc="46×27, 꺼짐 #DDDDDD / 켜짐 brand. ToggleRow는 높이 60.">
            <div className="flex items-start gap-12">
              <Item label="off">
                <Toggle checked={false} onChange={() => {}} label="꺼짐 예시" />
              </Item>
              <Item label="on">
                <Toggle checked onChange={() => {}} label="켜짐 예시" />
              </Item>
              <Item label="ToggleRow">
                <Frame className="px-5">
                  {toggles.map((on, i) => (
                    <ToggleRow
                      key={i}
                      label="텍스트 노출 영역"
                      checked={on}
                      onChange={(v) => setToggles((prev) => prev.map((x, j) => (j === i ? v : x)))}
                    />
                  ))}
                </Frame>
              </Item>
            </div>
          </Section>

          <Section id="inputs" title="입력창" file="components/desk/TextField.tsx" desc="밑줄형, 높이 52, 16 Regular. 포커스 상태는 시트에 없어요.">
            <div className="flex items-start gap-8">
              <Item label="TextField — 기본 · 요청 · 완료 · 오류 · 비활성">
                <Frame className="space-y-2 px-5 py-3">
                  <TextField placeholder="Placeholder 영역" action="request-off" />
                  <TextField defaultValue="Placeholder 영역" action="request" />
                  <TextField defaultValue="Placeholder 영역" action="done" />
                  <TextField defaultValue="Placeholder 영역" error />
                  <TextField defaultValue="Placeholder 영역" disabled />
                </Frame>
              </Item>
              <Item label="FormField — 라벨 · 필수 · 안내/오류 문구">
                <Frame className="space-y-6 px-5 py-5">
                  <FormField label="타이틀" required placeholder="Placeholder 영역" action="request-off" />
                  <FormField label="타이틀" required placeholder="Placeholder 영역" action="request-off" message="텍스트가 노출되는 영역입니다." />
                  <FormField label="타이틀" required defaultValue="Placeholder 영역" error message="텍스트가 노출되는 영역입니다." />
                </Frame>
              </Item>
            </div>
          </Section>

          <Section id="appbar" title="앱바" file="components/desk/AppBar.tsx" desc="높이 56, 좌우 20, 아이콘 24, 타이틀 16 SemiBold.">
            <div className="grid grid-cols-[repeat(2,360px)] gap-x-8 gap-y-6">
              <Item label="onBack">
                <Frame><AppBar onBack={() => {}} /></Frame>
              </Item>
              <Item label="onBack + LikeShare">
                <Frame><AppBar onBack={() => {}} right={<AppBarActions.LikeShare liked={liked} onLike={() => setLiked((v) => !v)} />} /></Frame>
              </Item>
              <Item label="onBack + title">
                <Frame><AppBar onBack={() => {}} title="타이틀" /></Frame>
              </Item>
              <Item label="+ Text">
                <Frame><AppBar onBack={() => {}} title="타이틀" right={<AppBarActions.Text label="수정영역" />} /></Frame>
              </Item>
              <Item label="+ Reset">
                <Frame><AppBar onBack={() => {}} title="타이틀" right={<AppBarActions.Reset />} /></Frame>
              </Item>
              <Item label="onBack + search">
                <Frame><AppBar onBack={() => {}} search={{ value: '서울 전체' }} /></Frame>
              </Item>
              <Item label="title titleLeft">
                <Frame><AppBar title="타이틀" titleLeft /></Frame>
              </Item>
              <Item label="title + Close">
                <Frame><AppBar title="타이틀" right={<AppBarActions.Close />} /></Frame>
              </Item>
            </div>
          </Section>

          <Section id="tabbar" title="하단 탭바" file="components/desk/TabBar.tsx" desc="5칸, 아이콘 24 + 라벨 11. 선택 brand / 미선택 #1A1A1A.">
            <div className="flex items-start gap-12">
              <Item label="TabBarItem">
                <div className="flex gap-4">
                  <div className="flex w-16 rounded-xl bg-desk-surface"><TabBarItem label="label" Icon={TABS[0].Icon} /></div>
                  <div className="flex w-16 rounded-xl bg-desk-surface"><TabBarItem label="label" Icon={TABS[0].Icon} active /></div>
                </div>
              </Item>
              <Item label="TabBar">
                <Frame><TabBar active={navTab} onChange={setNavTab} /></Frame>
              </Item>
            </div>
          </Section>

          <Section id="title" title="타이틀" file="components/desk/TitleBlock.tsx" desc="L 24 / M 20 / S 16 Bold, 서브문구 14 #6B6B6B.">
            <div className="grid grid-cols-3 gap-8">
              {(['L', 'M', 'S'] as const).map((s) => (
                <Item key={s} label={`size ${s}`}>
                  <div className="space-y-5 rounded-xl bg-desk-surface p-5">
                    <TitleBlock size={s} title="타이틀" />
                    <TitleBlock size={s} title="타이틀" sub="서브문구가 노출되는 영역입니다." />
                  </div>
                </Item>
              ))}
            </div>
          </Section>

          <Section id="usage" title="이용내역 카드" file="components/desk/UsageCard.tsx" desc="날짜·상태·썸네일·이용 기간·버튼 2개(Medium).">
            <Frame className="p-5">
              <UsageCard
                date="2026.07.10"
                status="승인 완료"
                notice="24시간 내에 결제를 진행해 주세요"
                office="허브스페이스 잠실점"
                desk="데스크 2"
                start="26.08.00(월)"
                end="26.08.00(월)"
                actions={['문의', '결제']}
              />
            </Frame>
          </Section>

          <Section id="divider" title="구분 띠" file="components/desk/TitleBlock.tsx · SectionDivider" desc="화면 폭 전체, 높이 10, #F8F8FA.">
            <Frame className="py-6">
              <SectionDivider />
            </Frame>
          </Section>
        </main>
      </div>
    </div>
  );
}
