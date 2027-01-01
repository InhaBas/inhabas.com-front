import { Search } from 'lucide-react';

import { Button } from '@/components/ui/button';

interface SearchFieldProps {
  // 입력 안내. 화면 낭독기에는 이 칸의 이름이 된다
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSearch: (value: string) => void;
}

// 엔터나 돋보기로 찾는 검색칸. 글을 모두 지우면 바로 전체 목록으로 돌아간다
const SearchField = ({ label, value, onChange, onSearch }: SearchFieldProps) => (
  <form
    role="search"
    onSubmit={(event) => {
      event.preventDefault();
      onSearch(value);
    }}
    className="flex min-h-13 items-center rounded-lg border-2 border-transparent bg-muted px-1.5 text-muted-foreground focus-within:border-primary"
  >
    <Button
      type="submit"
      variant="ghost"
      size="icon"
      aria-label="검색"
      className="text-muted-foreground"
    >
      <Search aria-hidden strokeWidth={2.2} />
    </Button>
    <input
      type="search"
      aria-label={label}
      placeholder={label}
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
        if (event.target.value === '') onSearch('');
      }}
      className="min-h-11 min-w-0 flex-1 pr-2.5 text-body text-foreground outline-none placeholder:text-muted-foreground placeholder:opacity-100"
    />
  </form>
);

export default SearchField;
