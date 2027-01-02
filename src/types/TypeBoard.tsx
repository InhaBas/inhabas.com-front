import { fileDownloadInterface, pagedResponseInterface } from './TypeCommon';

// board
export interface boardListInterface {
  id?: number;
  title: string;
  writerId?: number;
  writerName: string;
  datePinExpiration?: string;
  dateCreated: string;
  dateUpdated?: string;
  isPinned?: boolean;
}

// 백엔드 PagedPinnedResponseDto. 장학회 게시판(PagedResponseDto)은 pinnedData가 없다
export interface boardListResponseInterface extends pagedResponseInterface<boardListInterface> {
  pinnedData?: boardListInterface[];
}

export interface boardDetailInterface {
  id: number;
  title: string;
  content: string;
  writerId?: number;
  writerName: string;
  datePinExpiration?: string;
  dateCreated: string;
  dateUpdated: string;
  images?: fileDownloadInterface[];
  otherFiles?: fileDownloadInterface[];
  isPinned?: boolean;
  dateHistory?: string;
}
