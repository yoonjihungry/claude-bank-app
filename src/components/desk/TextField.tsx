'use client';

import type { InputHTMLAttributes } from 'react';
import { ClearIcon } from './icons';

// 공유데스크 입력창 — 밑줄형. 높이 52 + 밑줄 1px, 글자 16 Regular.
// 밑줄: 기본 #DDDDDD / 오류 #D01F3C. 비활성은 전체를 흐리게.
// 포커스 상태는 컴포넌트 시트에 없다 — 브라우저 기본 외곽선만 끄고 밑줄은 그대로 둔다(시트가 정해지면 추가).

/** 오른쪽 인증 버튼: request-off(요청 비활성) / request(요청 가능) / done(완료) */
export type FieldAction = 'request-off' | 'request' | 'done';

const ACTION: Record<FieldAction, { label: string; cls: string }> = {
  'request-off': { label: '인증 요청', cls: 'bg-desk-border-default text-desk-text-placeholder' },
  request: { label: '인증 요청', cls: 'bg-desk-text-secondary text-desk-on-dark' },
  done: { label: '인증 완료', cls: 'bg-desk-brand-subtle text-desk-brand-strong' },
};

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  error?: boolean;
  action?: FieldAction;
  onAction?: () => void;
  /** 있으면 값이 있을 때 오른쪽에 지우기(회색 원 X) 버튼 */
  onClear?: () => void;
}

export function TextField({ error, action, onAction, onClear, disabled, className = '', ...rest }: Props) {
  return (
    <div
      className={`flex h-[53px] items-center gap-2 border-b ${
        error ? 'border-desk-status-error' : 'border-desk-border-strong'
      } ${disabled ? 'opacity-40' : ''} ${className}`}
    >
      <input
        {...rest}
        disabled={disabled}
        className="min-w-0 flex-1 bg-transparent text-[16px] text-desk-text-primary outline-none placeholder:text-desk-text-placeholder"
      />
      {onClear && rest.value ? (
        <button type="button" aria-label="지우기" onClick={onClear} className="shrink-0 text-desk-text-caption">
          <ClearIcon className="size-5" />
        </button>
      ) : null}
      {action && (
        <button
          type="button"
          onClick={onAction}
          disabled={action !== 'request'}
          className={`h-[26px] shrink-0 rounded-full px-2.5 text-[12px] font-semibold ${ACTION[action].cls}`}
        >
          {ACTION[action].label}
        </button>
      )}
    </div>
  );
}

interface FormFieldProps extends Props {
  label: string;
  required?: boolean;
  /** 입력창 아래 안내 문구. error가 true면 빨간 오류 문구로 보인다 */
  message?: string;
}

/** 라벨(+필수 *) · 입력창 · 안내/오류 문구 묶음 */
export function FormField({ label, required, message, error, id, ...rest }: FormFieldProps) {
  const fieldId = id ?? `f-${label}`;
  return (
    <div>
      <label htmlFor={fieldId} className="text-[13px] font-semibold text-desk-text-secondary">
        {label}
        {required && <span className="ml-0.5 text-desk-brand">*</span>}
      </label>
      <TextField id={fieldId} error={error} {...rest} />
      {message && (
        <p className={`mt-2 text-[12px] ${error ? 'text-desk-status-error' : 'text-desk-text-secondary'}`}>{message}</p>
      )}
    </div>
  );
}
