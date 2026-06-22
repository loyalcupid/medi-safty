export type ConsultationStatus =
  | "new"          // 신규 접수
  | "scheduled"    // 상담 예정
  | "completed"    // 상담 완료
  | "noAnswer"     // 부재중
  | "retry"        // 재연락 필요
  | "cancelled"    // 상담 불필요
  | "contract";    // 계약 또는 후속 진행

export interface Lead {
  id: string;
  name: string;
  phoneNumber: string;
  categories: string[];
  ageGroup: string;       // 연령대
  preferredTime: string;  // 상담 희망 시간
  memo: string;           // 현재 상황 메모
  privacyAgreed: boolean;
  createdAt: string;
  status: ConsultationStatus;
  adminMemo: string;      // 관리자 상담 메모
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  clickedCategories: string[]; // 클릭한 체크리스트 카테고리 로그
  deviceType?: "pc" | "mobile"; // 신청 기기 구분
}

export interface ChecklistItem {
  id: string;
  text: string;
}

export interface ChecklistSectionData {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  categories: string[]; // corresponding form categories to autoselect
  items: ChecklistItem[] | { case1: ChecklistItem[]; case2: ChecklistItem[] };
  isMultiCase?: boolean; 
  case1Title?: string;
  case2Title?: string;
  ctaText: string;
}

export interface TrackedEvent {
  id: string;
  timestamp: string;
  eventName: string;
  category: string;
  details: string;
}
