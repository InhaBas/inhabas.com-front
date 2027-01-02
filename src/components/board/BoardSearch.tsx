import { Search, X } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface BoardSearchProps {
  // 검색어를 제출한다. 빈 문자열이면 검색을 푼다
  onSearch: (term: string) => void;
}

const BoardSearch = ({ onSearch }: BoardSearchProps) => {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  // 비우면 Enter를 누르지 않아도 전체 목록으로 돌아간다
  const changeValue = (nextValue: string) => {
    setValue(nextValue);
    if (nextValue === '') onSearch('');
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <Input
        ref={inputRef}
        type="search"
        enterKeyHint="search"
        aria-label="글 검색"
        placeholder="제목이나 내용으로 검색해요"
        value={value}
        onChange={(event) => changeValue(event.target.value)}
        // 브라우저의 지우기 단추는 마우스를 올려야 보인다. 숨기고 늘 보이는 단추를 따로 둔다
        className="px-13 [&::-webkit-search-cancel-button]:hidden"
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label="검색"
        className="absolute top-1 left-1 hover:bg-transparent"
      >
        <Search aria-hidden strokeWidth={2.2} />
      </Button>
      {value !== '' && (
        <Button
          variant="ghost"
          size="icon"
          aria-label="검색어 지우기"
          className="absolute top-1 right-1 hover:bg-transparent"
          onClick={() => {
            changeValue('');
            inputRef.current?.focus();
          }}
        >
          <X aria-hidden strokeWidth={2.2} />
        </Button>
      )}
    </form>
  );
};

export default BoardSearch;
