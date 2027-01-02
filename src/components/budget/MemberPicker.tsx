import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useId, useState } from 'react';

import LoadError from '@/components/common/LoadError';
import { FieldMessage } from '@/components/ui/text-field';
import type { BankHistoryMember } from '@/functions/bankHistoryFunctions';
import { isLoadFailure } from '@/queries/apiErrorEffects';
import { memberQueries } from '@/queries/member';

interface MemberPickerProps {
  selected: BankHistoryMember | null;
  onSelect: (member: BankHistoryMember) => void;
  error?: string;
}

type MemberOption = BankHistoryMember & { major?: string };

// 회비를 쓴 부원 한 명을 이름이나 학번으로 찾아 고른다. 찾는 말이 없으면 고른 부원만 보여 준다
const MemberPicker = ({ selected, onSelect, error }: MemberPickerProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const messageId = useId();
  const query = useQuery(memberQueries.notGraduatedList({ page: 1, size: 9999 }));

  const keyword = searchTerm.trim().toLowerCase();
  const found = query.data?.data.filter(
    ({ name, studentId }) => name.toLowerCase().includes(keyword) || studentId.includes(keyword),
  );
  const options: MemberOption[] | undefined = keyword ? found : selected ? [selected] : [];

  return (
    <div data-field>
      <p className="mb-2 text-label">회비를 쓴 부원</p>
      <label className="flex min-h-13 items-center gap-3 rounded-lg border-2 border-transparent bg-muted px-4 text-muted-foreground focus-within:border-primary has-aria-invalid:border-destructive">
        <Search aria-hidden strokeWidth={2.2} className="size-5 shrink-0" />
        <input
          type="search"
          aria-label="회비를 쓴 부원 찾기"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? messageId : undefined}
          placeholder="이름이나 학번으로 찾아요"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          // 찾다가 Enter를 눌러도 폼이 제출되지 않게 한다
          onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
          className="min-h-12 w-full min-w-0 flex-1 text-body text-foreground outline-none"
        />
      </label>

      {!options && isLoadFailure(query.error) ? (
        <LoadError label="부원 목록을" onRetry={() => query.refetch()} />
      ) : !options ? (
        <p role="status" className="mt-2 px-4 text-caption text-muted-foreground">
          부원 목록을 불러오고 있어요
        </p>
      ) : options.length > 0 ? (
        <div
          role="radiogroup"
          aria-label={keyword ? '찾은 부원' : '고른 부원'}
          className="mt-2 max-h-56 overflow-y-auto"
        >
          {options.map(({ memberId, name, studentId, major }) => (
            <label
              key={memberId}
              className="flex min-h-13 cursor-pointer items-center gap-3 rounded-lg px-4 py-1 hover:bg-accent has-checked:bg-secondary has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-ring"
            >
              <span className="text-body font-semibold">{name}</span>
              <span className="flex-1 text-caption text-muted-foreground tabular-nums">
                {major} {studentId}
              </span>
              <input
                type="radio"
                name="bankHistoryMember"
                checked={selected?.memberId === memberId}
                onChange={() => onSelect({ memberId, name, studentId })}
                className="size-6 shrink-0 accent-primary outline-none"
              />
            </label>
          ))}
        </div>
      ) : (
        keyword && (
          <p role="status" className="mt-2 px-4 text-caption text-muted-foreground">
            ‘{searchTerm.trim()}’ 검색 결과가 없어요
          </p>
        )
      )}
      <FieldMessage id={messageId} error={error} />
    </div>
  );
};

export default MemberPicker;
