'use client';

// 문의 작성 폼(제목·내용). 제출은 storage/inquiries를 거쳐 /api/inquiries로 간다.
// 성공하면 폼을 비우고 만들어진 문의를 부모에 알린다(목록 맨 위에 붙도록).
import { useState } from 'react';
import type { FormEvent } from 'react';
import { submitInquiry } from '@/storage/inquiries';
import type { Inquiry } from '@/storage/inquiries';
import { INQUIRY_CONTENT_MAX, INQUIRY_TITLE_MAX } from '@/constants/inquiries';

const inputClass =
  'w-full min-w-0 rounded-md border border-input px-3 py-2 text-sm focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring';

export default function InquiryForm({ onSubmitted }: { onSubmitted: (created: Inquiry) => void }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;
    setSent(false);

    if (!title.trim()) return setError('제목을 입력해 주세요.');
    if (!content.trim()) return setError('내용을 입력해 주세요.');
    setError(null);

    setSubmitting(true);
    try {
      const created = await submitInquiry({ title: title.trim(), content: content.trim() });
      onSubmitted(created);
      setTitle('');
      setContent('');
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : '문의를 보내지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-sm">
      <label className="flex flex-col gap-1 text-sm text-muted-foreground">
        <span className="flex items-center justify-between">
          제목
          <span className="text-xs tabular-nums">
            {title.length}/{INQUIRY_TITLE_MAX}
          </span>
        </span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={INQUIRY_TITLE_MAX}
          placeholder="어떤 내용인지 짧게 적어 주세요"
          className={`${inputClass} text-ink`}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm text-muted-foreground">
        <span className="flex items-center justify-between">
          내용
          <span className="text-xs tabular-nums">
            {content.length}/{INQUIRY_CONTENT_MAX}
          </span>
        </span>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={INQUIRY_CONTENT_MAX}
          rows={7}
          placeholder="궁금한 점이나 불편한 점을 자세히 적어 주세요"
          className={`${inputClass} resize-none text-ink`}
        />
      </label>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {sent && !error && (
        <p role="status" className="text-sm text-primary">
          문의가 접수됐어요.
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-xl bg-accent px-4 py-3 text-[15px] font-bold text-accent-foreground transition hover:bg-accent/90 disabled:opacity-60"
      >
        {submitting ? '보내는 중…' : '문의 보내기'}
      </button>
    </form>
  );
}
