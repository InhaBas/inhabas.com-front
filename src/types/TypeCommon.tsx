import type { LucideIcon } from 'lucide-react';

// headerNav & headerTitle
export interface menuInterface {
  menuId?: number;
  priority?: number;
  name: string;
  type?: string;
  description: string;
  url?: string;
}

// 상단 메뉴, 햄버거 메뉴, 하단 탭
export interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
  // 아이콘 바탕과 아이콘 색
  tone: string;
  // 백엔드 메뉴 번호. 글이나 파일을 올리지 않는 화면에는 없다
  menuId?: number;
  // 이 권한이 있는 사람에게만 보인다. 없으면 모두에게 보인다
  role?: 'OverSecretary' | 'OverVice';
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

export interface NavGroup {
  name: string;
  sections: NavSection[];
}

// bottom
export interface chiefInterface {
  name: string;
  email: string;
  phoneNumber: string;
}

// policy
export interface policyInterface {
  title: string;
  content: string;
}

// pagination
// 백엔드 PagedResponseDto. pageNumber는 0부터 센다
export interface pageInfoInterface {
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  totalElements: number;
}

export interface pagedResponseInterface<T> {
  pageInfo: pageInfoInterface;
  data: T[];
}

// 조회를 모르는 순수 UI. page의 주인은 부모다
export interface paginationPropsInterface {
  currentPage: number;
  totalPage: number;
  onPageChange: (page: number) => void;
  // 목록 칸처럼 좁은 자리에 놓을 때. 넓은 화면에서도 세 쪽만 보여 준다
  compact?: boolean;
}

// file
// 백엔드 FileDownloadDto (파일 업로드 응답, 게시글 상세의 images·otherFiles)
export interface fileDownloadInterface {
  id: string;
  name: string;
  url: string;
  size: number;
  type: string;
}

// comment
export interface commentListInterface {
  id: number;
  content: string;
  isDeleted?: boolean;
  childrenComment?: Array<commentListInterface>;
  dateUpdated: Date;
  writer: {
    id: number;
    name: string;
    major: string | null; // 탈퇴한 회원이면 null
    pictureUrl: string | null; // 탈퇴한 회원이면 null
  };
}

export interface myCommentInterface {
  id: number;
  menuId: number;
  menuType: string;
  menuName: string;
  content: string;
  dateCreated: string;
  isDeleted: boolean;
}

export interface commentPropsInterface {
  boardId?: string;
  menuId?: number;
  boardType?: string;
  parentId?: number;
  token?: boolean;
}

// modal
export interface modalInterface {
  type: string;
  content?: string;
}

// token payload
export interface tokenInterface {
  sub: string;
  memberId: number;
  provider: string;
  email: string;
  authorities: [string];
  iat: number;
  exp: number;
}

// carousel
export interface carouselInterface {
  images: string[];
}
