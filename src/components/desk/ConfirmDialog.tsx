'use client';

import { Button } from './Button';

// 공유데스크 확인 팝업 — 가운데 흰 카드(라운드 20) + 질문 한 줄 + 취소(테두리)·확인(주요) 버튼 2개.
// 배경 딤은 바텀시트와 같은 text-primary 50%. 딤을 누르면 취소와 같다.

interface Props {
  title: string;
  cancelLabel?: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ title, cancelLabel = '취소', confirmLabel, onCancel, onConfirm }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-[30px]" role="alertdialog" aria-modal="true" aria-labelledby="desk-confirm-title">
      <button type="button" aria-label="닫기" onClick={onCancel} className="absolute inset-0 bg-desk-text-primary/50" />
      <div className="relative flex w-full max-w-[360px] flex-col gap-6 rounded-[20px] bg-desk-surface px-6 pb-6 pt-8">
        <p id="desk-confirm-title" className="text-center text-[16px] font-semibold text-desk-text-primary">
          {title}
        </p>
        <div className="flex gap-2.5">
          <Button variant="outline" className="flex-1" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button className="flex-1" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
