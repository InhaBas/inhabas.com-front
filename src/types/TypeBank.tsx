import { fileDownloadInterface } from './TypeCommon';

// 백엔드 RequestStatus
export type SupportStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

// bank support
export interface supportListInterface {
  id: number;
  title: string;
  applicantId: number;
  applicantStudentId: number;
  applicantName: string;
  dateCreated: string;
  status: SupportStatus;
}

export interface supportDetailInterface {
  id: number;
  dateUsed: string;
  dateCreated: string;
  dateUpdated?: string;
  title: string;
  details: string;
  outcome: number;
  account: string;
  applicantId: number;
  applicantStudentId: number;
  applicantName: string;
  memberIdInCharge: number | null;
  memberStudentIdInCharge: string | null;
  memberNameInCharge: string | null; // 승인·거절·지급 처리한 총무. 대기 중이면 null
  status: SupportStatus;
  rejectReason?: string | null; // 거절했을 때만 값이 있다
  receipts: fileDownloadInterface[]; // 증빙자료(백엔드 FileDownloadDto)
}

// POST /budget/application, POST /budget/application/{id} 요청 (백엔드 BudgetApplicationRegisterForm)
export interface saveSupportInterface {
  title: string;
  details: string;
  dateUsed: string; // yyyy-MM-ddTHH:mm:ss
  outcome: number;
  account: string;
  files: string[]; // 업로드한 파일 id. 1개 이상
}

// PUT /budget/application/{id}/status 요청 (백엔드 BudgetApplicationStatusChangeRequest)
export interface supportStatusInterface {
  status: Exclude<SupportStatus, 'PENDING'>;
  rejectReason?: string;
}
