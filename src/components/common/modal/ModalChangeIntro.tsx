import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { useSetRecoilState } from 'recoil';

import { myInfoMutations, useMyInfo } from '../../../queries/myInfo';
import { modalOpen } from '../../../recoil/frontState';
import Button from '../../../styles/assets/Button';
import { Div, FlexDiv } from '../../../styles/assets/Div';
import Img from '../../../styles/assets/Img';
import { Checkbox, TextArea } from '../../../styles/assets/Input';
import P from '../../../styles/assets/P';
import { notify } from '@/lib/notify';

const ModalChangeIntro = () => {
  const setOpen = useSetRecoilState(modalOpen);

  const updateMutation = useMutation(myInfoMutations.updateIntro());
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const checkRef = useRef<HTMLInputElement>(null);
  const info = useMyInfo();

  /* 자기소개 수정 fetch */
  const changeIntro = () => {
    const inputData = {
      introduce: inputRef.current?.value,
      isHOF: checkRef.current?.checked,
    };
    if (inputData.introduce !== '') {
      updateMutation.mutate(inputData, {
        onSuccess: () => {
          notify.success('자기소개를 수정했어요');
          setOpen(false);
        },
      });
    }
  };

  return (
    <FlexDiv width="100%" height="300px" direction="column" $justifycontent="space-between">
      <FlexDiv width="100%" $justifycontent="start">
        <FlexDiv width="10px" $margin="0 5px 0 0">
          <Img src="../images/check_grey.svg" />
        </FlexDiv>
        <Div>
          <P fontSize="xs" color="grey4" fontWeight={700}>
            자기소개 공개에 동의하시면 졸업 후 졸업생 명예의 전당에 정보가 공개됩니다.
          </P>
        </Div>
      </FlexDiv>
      <FlexDiv width="100%" $justifycontent="start">
        <FlexDiv $margin="0 5px 0 0">
          <Checkbox ref={checkRef} defaultChecked={(info && info?.isHOF) || false} />
        </FlexDiv>
        <Div>
          <P fontSize="xs" color="grey4" fontWeight={700}>
            자기소개 공개에 동의합니다.
          </P>
        </Div>
      </FlexDiv>
      <Div width="100%">
        <TextArea
          ref={inputRef}
          placeholder="간단한 본인 소개를 적어주세요"
          width="100%"
          height="100px"
          defaultValue={(info && info?.introduce) || ''}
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
          onClick={() => changeIntro()}
        >
          <P color="wh" fontWeight={400}>
            등록
          </P>
        </Button>
      </FlexDiv>
    </FlexDiv>
  );
};

export default ModalChangeIntro;
