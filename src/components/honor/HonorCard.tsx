import { Mail, Phone } from 'lucide-react';

import type { honorDataInterface } from '@/types/ibas/TypeIBAS';

// 명예의 전당에 오른 선배 한 명
const HonorCard = ({
  honor: { name, major, studentId, picture, email, phoneNumber, intro },
}: {
  honor: honorDataInterface;
}) => (
  <article className="flex h-full flex-col rounded-xl bg-card p-6">
    <img
      src={picture || '/images/default_profile.png'}
      alt=""
      loading="lazy"
      decoding="async"
      className="size-24 rounded-full bg-muted object-cover"
    />
    <h2 className="mt-5 text-heading">{name}</h2>
    <p className="text-caption text-muted-foreground">
      {major} {studentId.slice(2, 4)}학번
    </p>
    {intro && <p className="mt-4 text-body text-foreground-sub">{intro}</p>}
    <ul className="mt-auto grid gap-1.5 pt-5 text-caption text-foreground-sub">
      <li className="flex items-center gap-2.5">
        <Mail aria-label="이메일" strokeWidth={2.2} className="size-4.5 shrink-0" />
        <span className="min-w-0">{email}</span>
      </li>
      <li className="flex items-center gap-2.5">
        <Phone aria-label="전화번호" strokeWidth={2.2} className="size-4.5 shrink-0" />
        <span className="min-w-0">{phoneNumber}</span>
      </li>
    </ul>
  </article>
);

export default HonorCard;
