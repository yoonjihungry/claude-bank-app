'use client';

import { useState } from 'react';
import { ChevronDownIcon, ChevronUpIcon } from '@/components/desk/icons';

/**
 * 자주 묻는 질문 아코디언 (컴포넌트 시트 2026-12-16)
 * 질문 행: 위아래 20 + Q 원 24 + 16 SemiBold. 펼친 질문은 원·글자가 brand.
 * 답변: #F8F8FA 박스, 라운드 12, 14 #555. 질문끼리는 1px #EEEEEE 선 + 간격 20.
 * 한 번에 하나만 펼친다.
 */

export interface FaqEntry {
  q: string;
  a: string;
}

export function FaqList({ items, defaultOpen = null }: { items: FaqEntry[]; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);

  return (
    <div className="flex flex-col gap-5">
      {items.map((item, i) => {
        const isOpen = open === i;
        const Chevron = isOpen ? ChevronUpIcon : ChevronDownIcon;
        return (
          <div key={item.q} className="border-b border-desk-border-default last:border-b-0">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center gap-3 py-5 text-left"
            >
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
                  isOpen ? 'bg-desk-brand text-desk-on-dark' : 'bg-desk-bg-subtle text-desk-text-tertiary'
                }`}
              >
                Q
              </span>
              <span
                className={`flex-1 text-[16px] font-semibold ${isOpen ? 'text-desk-brand' : 'text-desk-text-secondary'}`}
              >
                {item.q}
              </span>
              <Chevron className="size-5 shrink-0 text-desk-text-placeholder" />
            </button>
            {isOpen && (
              <div className="pb-5">
                <p className="rounded-xl bg-desk-bg-subtle p-4 text-[14px] leading-normal text-desk-text-tertiary">{item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
