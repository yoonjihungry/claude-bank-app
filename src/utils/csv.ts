import { paymentMethodMeta } from '../constants/paymentMethods';
import type { Transaction } from '../types';

const HEADER = ['날짜', '구분', '카테고리', '금액', '결제수단', '할부(개월)', '메모', '고정거래'];

/**
 * CSV 한 칸을 만든다.
 * - 엑셀이 수식으로 실행하지 않도록 `= + - @`로 시작하는 글자는 앞에 `'`를 붙인다(숫자는 그대로).
 * - 쉼표·따옴표·줄바꿈이 있으면 따옴표로 감싸고 안쪽 따옴표는 두 번 쓴다.
 */
function cell(value: string | number | undefined): string {
  if (value == null) return '';
  if (typeof value === 'number') return String(value);
  let s = value;
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
}

/**
 * 거래 목록을 CSV 문자열로 바꾼다. 받은 순서 그대로 한 줄씩 쓴다.
 * 엑셀에서 한글이 깨지지 않도록 맨 앞에 BOM을 붙인다.
 */
export function transactionsToCsv(
  transactions: Transaction[],
  categoryName: (id: string) => string,
): string {
  const rows = transactions.map((tx) =>
    [
      cell(tx.date),
      cell(tx.type === 'income' ? '수입' : '지출'),
      cell(categoryName(tx.category)),
      cell(tx.amount),
      cell(paymentMethodMeta(tx.method)?.label),
      cell(tx.installmentMonths && tx.installmentMonths >= 2 ? tx.installmentMonths : undefined),
      cell(tx.memo),
      cell(tx.recurringId ? 'Y' : undefined),
    ].join(','),
  );
  return '﻿' + [HEADER.join(','), ...rows].join('\r\n') + '\r\n';
}

/** 파일 이름에 못 쓰는 문자를 `_`로 바꾼다. */
export function safeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|\s]+/g, '_');
}

/** CSV 문자열을 파일로 내려받는다. 브라우저 API를 쓰므로 이벤트 핸들러에서만 부른다. */
export function downloadCsv(filename: string, csv: string): void {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 클릭 직후 바로 해제하면 일부 브라우저에서 다운로드가 끊길 수 있어 한 틱 미룬다.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
