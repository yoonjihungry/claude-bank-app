'use client';

// 내가 보낸 문의 목록. 제목·접수일을 보여 주고, 누르면 내용을 펼친다.
import { useState } from 'react';
import type { Inquiry } from '@/storage/inquiries';
import { formatDate } from '@/utils/format';

export default function InquiryList({ inquiries }: { inquiries: Inquiry[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  if (inquiries.length === 0) {
    return (
      <div className="rounded-2xl bg-muted px-4 py-8 text-center text-sm text-muted-foreground">
        아직 보낸 문의가 없어요
      </div>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-border rounded-2xl bg-card shadow-sm">
      {inquiries.map((q) => {
        const open = openId === q.id;
        return (
          <li key={q.id}>
            <button
              type="button"
              onClick={() => setOpenId(open ? null : q.id)}
              aria-expanded={open}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[15px] font-semibold text-ink">{q.title}</span>
                <span className="text-xs text-muted-foreground">{formatDate(q.date)}</span>
              </span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`h-5 w-5 shrink-0 text-muted-foreground transition ${open ? 'rotate-180' : ''}`}
                aria-hidden="true"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {open && (
              <p className="whitespace-pre-wrap break-words px-4 pb-4 text-sm leading-relaxed text-foreground">
                {q.content}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
