import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useSetRecoilState } from 'recoil';

import { myInfoMutations } from '../../../queries/myInfo';
import { modalOpen } from '../../../recoil/frontState';
import Button from '../../../styles/assets/Button';
import { Div, FlexDiv } from '../../../styles/assets/Div';
import P from '../../../styles/assets/P';
import Dropdown from '../Dropdown';
import { notify } from '@/lib/notify';

const ModalChangeType = () => {
  const setOpen = useSetRecoilState(modalOpen);

  const updateMutation = useMutation(myInfoMutations.updateDetail());
  const [typeValue, setTypeValue] = useState('');

  // select 값 선택에 따른 state 변경 이벤트
  const handleTypeChange = (value: string) => {
    // 선택된 값을 업데이트
    setTypeValue(value);
  };

  /* 타입 수정 fetch */
  const changeType = () => {
    const inputData = {
      type: typeValue,
    };

    if (inputData.type !== '') {
      updateMutation.mutate(inputData, {
        onSuccess: () => {
          notify.success('소속을 수정했어요');
          setOpen(false);
        },
      });
    }
  };

  return (
    <FlexDiv width="100%" height="200px" direction="column" $justifycontent="space-around">
      <Div width="100%" $margin="0 10px 0 0 ">
        <Dropdown
          label="승인여부"
          options={['졸업생', '대학원생']}
          value={['GRADUATED', 'BACHELOR']}
          onChange={handleTypeChange}
        />
      </Div>
      <FlexDiv width="100%">
        <Button
          $backgroundColor="bgColor"
          $HBackgroundColor="bgColorHo"
          $borderRadius={3}
          width="100%"
          height="40px"
          disabled={updateMutation.isPending}
          onClick={() => changeType()}
        >
          <P color="wh" fontWeight={400}>
            수정
          </P>
        </Button>
      </FlexDiv>
    </FlexDiv>
  );
};

export default ModalChangeType;
