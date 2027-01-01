import { useId } from 'react';

import DragNDrop from '@/components/common/DragNDrop';
import { FieldMessage } from '@/components/ui/text-field';
import type { fileDownloadInterface } from '@/types/TypeCommon';

interface ReceiptFieldProps {
  initialReceipts: fileDownloadInterface[];
  // 올리지 못한 사진이 남아 있는지가 바뀔 때 부른다
  onFailedChange: (hasFailed: boolean) => void;
  error?: string;
}

// 영수증 사진 첨부 칸. 올린 파일은 useReceiptUpload로 읽는다
const ReceiptField = ({ initialReceipts, onFailedChange, error }: ReceiptFieldProps) => {
  const messageId = useId();

  return (
    <div data-field>
      <p className="mb-2 text-label">영수증 사진</p>
      <DragNDrop
        fileFetch
        onlyImg
        tiles
        initialFiles={initialReceipts}
        describedBy={messageId}
        onFailedChange={onFailedChange}
      />
      <FieldMessage
        id={messageId}
        help="JPG, PNG, GIF 사진만 올릴 수 있어요. 한 장에 20MB까지예요."
        error={error}
      />
    </div>
  );
};

export default ReceiptField;
