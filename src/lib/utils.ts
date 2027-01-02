import { createCn } from 'cn/config';

/*
  클래스 이름을 합치고, 같은 속성을 정하는 Tailwind 클래스가 겹치면 뒤의 것만 남긴다.
  text-body 같은 글자 크기 토큰을 등록해 두지 않으면 글자색(text-primary)으로 오해해 하나를 지운다.
  tailwind.css의 --text-*, --shadow-* 이름을 바꾸면 여기도 함께 고친다
*/
export const cn = createCn({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display',
            'display-sm',
            'headline',
            'title',
            'amount',
            'heading',
            'body',
            'label',
            'caption',
            'badge',
            'tab',
          ],
        },
      ],
      shadow: [{ shadow: ['float'] }],
    },
  },
});
