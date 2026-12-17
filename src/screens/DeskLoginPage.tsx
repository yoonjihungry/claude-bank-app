'use client';

// 공유데스크 데모 '로그인' 화면 (/desk/login)
// 시안 3장(빈 입력 / 입력 완료 / 오류)을 옮겼다. 뒤로 → 타이틀 → 이메일·비밀번호 → 자동 로그인 → 하단 로그인 버튼 + 링크 줄.
// 가짜 로그인이라 데모 계정(deskAuthStore.DEMO_ACCOUNT)만 통과한다. 성공하면 ?next= 주소(없으면 마이페이지)로 간다.
// 아이디 찾기·비밀번호 찾기·회원가입은 화면이 없어 눌러도 아무 일 없다.

import { CheckCircle } from '@/components/desk/Agree';
import { AppBar } from '@/components/desk/AppBar';
import { BottomCTA } from '@/components/desk/Button';
import { FormField } from '@/components/desk/TextField';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { deskLogin } from './deskAuthStore';

const ERROR_MESSAGE = '이메일 또는 비밀번호가 맞지 않아요. 다시 확인해 주세요.';

// 다른 사이트로 튀지 않도록 /desk 안쪽 주소만 받는다.
function nextHref() {
  const next = new URLSearchParams(window.location.search).get('next');
  return next && next.startsWith('/desk') ? next : '/desk/my';
}

export default function DeskLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState(false);

  const canSubmit = email.trim() !== '' && password !== '';

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!canSubmit) return;
    if (deskLogin(email, password, remember)) router.replace(nextHref());
    else setError(true);
  };

  return (
    <div className="min-h-screen bg-muted-foreground/10">
      <div className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col bg-desk-surface">
        <AppBar onBack={() => router.back()} className="sticky top-0 z-30" />
        <form onSubmit={submit} className="flex flex-1 flex-col">
          <h1 className="px-5 pt-6 text-[24px] font-bold text-desk-text-primary">로그인</h1>
          <div className="flex flex-col gap-8 px-5 pt-14">
            <FormField
              label="이메일 주소"
              type="email"
              inputMode="email"
              autoComplete="username"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(false);
              }}
            />
            <FormField
              label="비밀번호"
              type="password"
              autoComplete="current-password"
              placeholder="비밀번호를 입력해 주세요"
              value={password}
              error={error}
              message={error ? ERROR_MESSAGE : undefined}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              onClear={
                error
                  ? () => {
                      setPassword('');
                      setError(false);
                    }
                  : undefined
              }
            />
          </div>
          <button
            type="button"
            role="checkbox"
            aria-checked={remember}
            onClick={() => setRemember((v) => !v)}
            className="mx-5 mt-6 flex h-10 items-center gap-2 self-start"
          >
            <CheckCircle checked={remember} />
            <span className="text-[14px] text-desk-text-secondary">자동 로그인</span>
          </button>
          {/* 엔터로도 제출되도록 숨은 submit 버튼(아래 버튼은 BottomCTA의 일반 버튼) */}
          <button type="submit" hidden aria-hidden tabIndex={-1} />
          <BottomCTA
            primary="로그인"
            onPrimary={() => submit()}
            primaryDisabled={!canSubmit}
            links={[{ label: '아이디 찾기' }, { label: '비밀번호 찾기' }, { label: '회원가입' }]}
            homeIndicator={false}
            className="sticky bottom-0 z-20 mt-auto"
          />
        </form>
      </div>
    </div>
  );
}
