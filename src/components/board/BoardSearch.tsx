import { Search } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface BoardSearchProps {
  // 검색어를 제출한다. 빈 문자열이면 검색을 푼다
  onSearch: (term: string) => void;
}

const BoardSearch = ({ onSearch }: BoardSearchProps) => {
  const [value, setValue] = useState('');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <Input
        type="search"
        enterKeyHint="search"
        aria-label="글 검색"
        placeholder="제목이나 내용으로 검색해요"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          // 지우기 단추로 비우면 Enter를 누르지 않아도 전체 목록으로 돌아간다
          if (event.target.value === '') onSearch('');
        }}
        className="pl-13"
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
    </form>
  );
};

export default BoardSearch;
