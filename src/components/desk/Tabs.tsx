// 공유데스크 밑줄 탭 — 항목마다 자기 밑줄을 가진다.
// 선택: 글자 #1A1A1A SemiBold + 2px 진한 밑줄 / 미선택: 글자 #6B6B6B + 1px 연회색 밑줄.
// fill이면 가로 전체를 항목 수로 나눠 쓴다(화면 상단 탭), 아니면 글자 폭만큼.

interface Props<T extends string> {
  items: readonly T[];
  value: T;
  onChange: (v: T) => void;
  fill?: boolean;
}

export function Tabs<T extends string>({ items, value, onChange, fill }: Props<T>) {
  return (
    <div role="tablist" className={`flex ${fill ? 'w-full' : ''}`}>
      {items.map((item) => {
        const on = item === value;
        return (
          <button
            key={item}
            role="tab"
            type="button"
            aria-selected={on}
            onClick={() => onChange(item)}
            className={`flex h-11 items-center justify-center text-[16px] ${fill ? 'flex-1' : 'min-w-16 px-2'} ${
              on
                ? 'border-b-2 border-desk-text-primary font-semibold text-desk-text-primary'
                : 'border-b border-desk-border-default text-desk-text-quaternary'
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}
