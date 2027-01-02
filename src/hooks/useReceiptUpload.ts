import { useIsMutating } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useRecoilState } from 'recoil';

import type { ReceiptUpload } from '@/functions/budgetValidation';
import { fileMutations } from '@/queries/file';
import { fileIdList } from '@/recoil/backState';
import type { fileDownloadInterface } from '@/types/TypeCommon';

/*
  영수증 첨부 상태. 올린 파일의 id는 DragNDrop이 전역 fileIdList에 넣고, 폼이 제출할 때 읽는다.
  수정할 때는 이미 올라가 있는 영수증의 id를 먼저 채운다. 폼이 사라지면 다음 폼에 남지 않게 비운다
*/
export const useReceiptUpload = (initialReceipts: fileDownloadInterface[]) => {
  const [fileIds, setFileIds] = useRecoilState<string[]>(fileIdList);
  const isUploading = useIsMutating({ mutationKey: fileMutations.upload().mutationKey }) > 0;

  const [hasFailed, setHasFailed] = useState(false);
  // 폼을 연 순간의 영수증으로 한 번만 채운다. 그 뒤에 다시 받아 온 목록이 고친 내용을 덮지 않는다
  const [initialIds] = useState(() => initialReceipts.map(({ id }) => id));

  useEffect(() => {
    setFileIds(initialIds);
    return () => setFileIds([]);
  }, [initialIds, setFileIds]);

  const receipts: ReceiptUpload = { fileIds, isUploading, hasFailed };
  const hasChanged = isUploading || hasFailed || fileIds.join() !== initialIds.join();
  return { receipts, hasChanged, setHasFailed };
};
