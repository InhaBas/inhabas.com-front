import { mutationOptions } from '@tanstack/react-query';

import { retryOnExpiredToken } from './apiErrorEffects';
import { uploadFile } from '../api/file';

export const fileMutations = {
  // 업로드한 파일은 제출할 때 id로만 쓰므로 무효화할 쿼리가 없다
  upload: () =>
    mutationOptions({
      // 폼이 useIsMutating으로 올리는 중인지 알아본다
      mutationKey: ['files', 'upload'],
      mutationFn: ({ menuId, body }: { menuId: number; body: FormData }) =>
        retryOnExpiredToken(() => uploadFile(menuId, body)),
    }),
};
