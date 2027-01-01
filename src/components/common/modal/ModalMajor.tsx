import { useMutation, useQuery } from '@tanstack/react-query';
import { LoaderCircle, Search } from 'lucide-react';
import { useState } from 'react';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import { Button } from '@/components/ui/button';
import { notify } from '@/lib/notify';
import { myInfoMutations } from '@/queries/myInfo';
import { signUpQueries } from '@/queries/signUp';
import { majorSelected, modalInfo, modalOpen } from '@/recoil/frontState';

// 회원가입(type 'major')과 내 정보(type 'changeMajor')가 함께 쓰는 전공 검색
const ModalMajor = () => {
  const setOpen = useSetRecoilState(modalOpen);
  const isChanging = useRecoilValue(modalInfo).type === 'changeMajor';
  const { data: majors } = useQuery(signUpQueries.majorList());
  const changeMutation = useMutation(myInfoMutations.updateDetail());
  // 회원가입 화면이 고른 전공을 모달 밖에서 읽는다
  const [selected, setSelected] = useRecoilState(majorSelected);
  const [searchTerm, setSearchTerm] = useState('');

  const results = majors?.filter(({ major }) =>
    major.toLowerCase().includes(searchTerm.trim().toLowerCase()),
  );

  const changeMajor = () => {
    if (selected.major === '') {
      notify.error('전공을 골라 주세요');
      return;
    }
    changeMutation.mutate(
      { major: selected.major },
      {
        onSuccess: () => {
          notify.success('전공을 수정했어요');
          setOpen(false);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <label className="flex items-center gap-3 rounded-lg border-2 border-transparent bg-muted px-4 text-muted-foreground focus-within:border-primary">
        <Search aria-hidden strokeWidth={2.2} className="size-5 shrink-0" />
        <input
          type="search"
          aria-label="전공 이름"
          placeholder="전공을 검색해요"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="min-h-12 min-w-0 flex-1 text-body text-foreground outline-none"
        />
      </label>

      <div className="h-72 overflow-y-auto">
        {!results ? (
          <div
            role="status"
            aria-label="전공을 불러오는 중"
            className="grid h-full place-items-center"
          >
            <LoaderCircle
              aria-hidden
              strokeWidth={2.2}
              className="size-7 animate-spin text-muted-foreground motion-reduce:animate-none"
            />
          </div>
        ) : results.length === 0 ? (
          <p className="grid h-full place-items-center text-center text-body text-foreground-sub">
            {searchTerm ? `‘${searchTerm}’ 검색 결과가 없어요` : '고를 수 있는 전공이 없어요'}
          </p>
        ) : (
          <div role="radiogroup" aria-label="전공">
            {results.map(({ college, major }) => (
              <label
                key={`${college}-${major}`}
                className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 hover:bg-accent has-checked:bg-secondary has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-ring"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-label">{major}</span>
                  <span className="block text-caption text-muted-foreground">{college}</span>
                </span>
                <input
                  type="radio"
                  name="major"
                  checked={selected.major === major && selected.college === college}
                  onChange={() => setSelected({ college, major })}
                  className="size-6 shrink-0 accent-primary outline-none"
                />
              </label>
            ))}
          </div>
        )}
      </div>

      {isChanging ? (
        <Button size="lg" loading={changeMutation.isPending} onClick={changeMajor}>
          수정하기
        </Button>
      ) : (
        <Button size="lg" onClick={() => setOpen(false)}>
          확인
        </Button>
      )}
    </div>
  );
};

export default ModalMajor;
