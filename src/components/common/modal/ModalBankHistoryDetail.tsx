import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useRecoilState, useRecoilValue, useSetRecoilState } from 'recoil';

import { bankHistoryQueries } from '../../../queries/bankHistory';
import { carouselInitialState, carouselOpen, modalInfo } from '../../../recoil/frontState';
import { Div, FlexDiv } from '../../../styles/assets/Div';
import Img from '../../../styles/assets/Img';
import P from '../../../styles/assets/P';
import { theme } from '../../../styles/theme';
import Carousel from '../Carousel';
import Loading from '../Loading';

const ModalBankHistoryDetail = () => {
  const modalInfos = useRecoilValue(modalInfo);
  const [isCarouselOpen, setIsCarouselOpen] = useRecoilState(carouselOpen);
  const setCarouselInitial = useSetRecoilState(carouselInitialState);

  const historyId = modalInfos.content ?? '';
  const { data } = useQuery({
    ...bankHistoryQueries.detail({ id: historyId }),
    enabled: historyId !== '',
  });

  // Carousel을 렌더링할지 여부를 결정하는 함수
  const handleCarousel = (idx: number) => {
    setCarouselInitial(idx);
    setIsCarouselOpen(true);
  };

  useEffect(() => {
    return () => {
      setIsCarouselOpen(false);
    };
  }, [modalInfos]);

  if (!data) return <Loading />;

  return (
    <>
      {isCarouselOpen && <Carousel images={data.receipts?.map((image) => image.url) || []} />}
      <FlexDiv width="100%">
        <FlexDiv
          width="100%"
          $borderB={`1px solid ${theme.color.grey1}`}
          $justifycontent="flex-start"
          height="50px"
        >
          <FlexDiv width="20px" height="20px" $margin="0 12px 0 0">
            <Img src="/images/check-calendar_black.svg" />
          </FlexDiv>
          <FlexDiv>
            <P fontSize="sm">{data?.dateCreated.split('T')[0]}</P>
          </FlexDiv>
        </FlexDiv>

        <FlexDiv
          width="100%"
          $borderB={`1px solid ${theme.color.grey1}`}
          $justifycontent="flex-start"
          height="50px"
        >
          <FlexDiv width="20px" height="16px" $margin="0 12px 0 0">
            <Img src="/images/user-border_black.svg" />
          </FlexDiv>
          <FlexDiv $margin="0 12px 0 0">
            <P fontSize="sm">{data?.memberNameInCharge}</P>
          </FlexDiv>
          <FlexDiv>
            <P fontSize="sm" fontWeight={300} color="blue">
              회계 처리자
            </P>
          </FlexDiv>
        </FlexDiv>

        <FlexDiv
          width="100%"
          $borderB={`1px solid ${theme.color.grey1}`}
          $justifycontent="flex-start"
          height="50px"
        >
          <FlexDiv width="20px" height="16px" $margin="0 12px 0 0">
            <Img src="/images/user-filled_black.svg" />
          </FlexDiv>
          <FlexDiv $margin="0 12px 0 0">
            <P fontSize="sm">{data?.memberNameReceived}</P>
          </FlexDiv>
          <FlexDiv>
            <P fontSize="sm" fontWeight={300} color="grey2">
              지급 대상
            </P>
          </FlexDiv>
        </FlexDiv>

        <FlexDiv
          width="100%"
          $borderB={`1px solid ${theme.color.grey1}`}
          $justifycontent="flex-start"
          height="50px"
        >
          <FlexDiv width="20px" height="18px" $margin="0 12px 0 0">
            <Img src="/images/list_black.svg" />
          </FlexDiv>
          <FlexDiv>
            <P fontSize="sm">{data?.details}</P>
          </FlexDiv>
        </FlexDiv>

        <FlexDiv width="100%" height="60%" $padding="10px" $margin="20px 0">
          {data?.receipts?.map((elem: any, index: number) => (
            <Div
              width="70%"
              $margin="20px 0"
              key={elem}
              $pointer
              onClick={() => handleCarousel(index)}
            >
              <Img src={elem.url} />
            </Div>
          ))}
        </FlexDiv>
      </FlexDiv>
    </>
  );
};

export default ModalBankHistoryDetail;
