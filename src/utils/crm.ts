import { Lead, TrackedEvent, ConsultationStatus } from "../types";

const LEADS_KEY = "insurance_landing_leads";
const EVENTS_KEY = "insurance_landing_events";

// Initial realistic mock data
const INITIAL_MOCK_LEADS: Lead[] = [
  {
    id: "lead-1",
    name: "김민수",
    phoneNumber: "010-4521-8902",
    categories: ["간병 준비"],
    ageGroup: "50대",
    preferredTime: "10:00 ~ 12:00",
    memo: "부모님 갑작스런 간병비 걱정으로 어떤 장기요양제도가 있는지, 가지고 계신 보험이 해당되는지 확인하고 싶습니다.",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(), // 4 hours ago
    status: "new",
    adminMemo: "신규 접수 건. 간병비 지원 특약 및 요양 등급 검토 필요. 유선 통화 예정.",
    utmSource: "naver",
    utmMedium: "blog",
    utmCampaign: "care_guide",
    clickedCategories: ["간병 준비"]
  },
  {
    id: "lead-2",
    name: "박경희",
    phoneNumber: "010-8911-3044",
    categories: ["암 대비", "보험 점검"],
    ageGroup: "40대",
    preferredTime: "14:00 ~ 16:00",
    memo: "가족 중에 암 환자가 있어서 제 암보험 보장 금액이 충분한지 상세히 비교해보고 싶어요. 실손의료비 증액 가능할까요?",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(), // 12 hours ago
    status: "scheduled",
    adminMemo: "희망 보장 한도 5천만원 수준. 기존 보장 증권 카카오톡 수집 예약 완료.",
    utmSource: "google",
    utmMedium: "cpc",
    utmCampaign: "cancer_risk",
    clickedCategories: ["암 대비", "보험 점검"]
  },
  {
    id: "lead-3",
    name: "이순재",
    phoneNumber: "010-2344-9102",
    categories: ["노후 준비"],
    ageGroup: "60대",
    preferredTime: "상관 없음",
    memo: "정년퇴직을 1년 남겨두고 있습니다. 연금 수령 개시 전에 의료비 포트폴리오를 점검하고자 신청했습니다.",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(), // 1 day ago
    status: "completed",
    adminMemo: "상담 완료됨. 실손 갱신 부담으로 간병 및 암 위주로 맞춤형 설계 완료하여 제안서 전달함.",
    utmSource: "facebook",
    utmMedium: "feed",
    utmCampaign: "retirement_plan",
    clickedCategories: ["노후 준비"]
  },
  {
    id: "lead-4",
    name: "정은주",
    phoneNumber: "010-7762-1299",
    categories: ["상해 사고 보상"],
    ageGroup: "30대",
    preferredTime: "16:00 ~ 18:00",
    memo: "최근 부모님께서 낙상 사고로 대퇴부 골절 수술을 받으셨습니다. 후유장해 보험금 청구 및 실비 청구 서류가 궁금해요.",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(), // 2 days ago
    status: "noAnswer",
    adminMemo: "통화 부재중 1회. 당일 저녁 6시 이후 재시도 예정.",
    utmSource: "naver",
    utmMedium: "cpc",
    utmCampaign: "injury_compensation",
    clickedCategories: ["상해 사고 보상"]
  },
  {
    id: "lead-5",
    name: "최성호",
    phoneNumber: "010-3882-9901",
    categories: ["건강검진 상담"],
    ageGroup: "50대",
    preferredTime: "12:00 ~ 14:00",
    memo: "건강검진 예약 전, 어떤 정밀 검사를 넣어야 하는지 몰라서 보험 점검이랑 같이 조언을 듣고 싶습니다.",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(), // 3 days ago
    status: "retry",
    adminMemo: "바쁜 일정으로 주말 상담 요청함. 토요일 오전 10시 예약.",
    utmSource: "google",
    utmMedium: "display",
    utmCampaign: "health_check",
    clickedCategories: ["건강검진 상담"]
  }
];

const INITIAL_MOCK_EVENTS: TrackedEvent[] = [
  {
    id: "ev-1",
    timestamp: new Date(Date.now() - 5000).toISOString(),
    eventName: "page_view",
    category: "Landing",
    details: "사용자가 메인 랜딩페이지를 열었습니다."
  }
];

export async function getLeads(): Promise<Lead[]> {
  try {
    const res = await fetch("/api/leads");
    if (res.ok) {
       return await res.json();
    }
  } catch (e) {
    console.warn("API fetch leads failed, falling back to localStorage", e);
  }
  
  const data = localStorage.getItem(LEADS_KEY);
  if (!data) {
    localStorage.setItem(LEADS_KEY, JSON.stringify(INITIAL_MOCK_LEADS));
    return INITIAL_MOCK_LEADS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return INITIAL_MOCK_LEADS;
  }
}

export async function saveLead(leadData: Omit<Lead, "id" | "createdAt" | "status" | "adminMemo">): Promise<Lead> {
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadData)
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("API save lead failed, falling back to localStorage", e);
  }

  // LocalFallback
  const leads = JSON.parse(localStorage.getItem(LEADS_KEY) || "[]");
  if (leads.length === 0) {
    leads.push(...INITIAL_MOCK_LEADS);
  }
  const newLead: Lead = {
    ...leadData,
    id: `lead-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "new",
    adminMemo: "신규 접수되었습니다. 곧 연락이 진행됩니다."
  };
  leads.unshift(newLead);
  localStorage.setItem(LEADS_KEY, JSON.stringify(leads));
  
  // Also log event locally
  await addTrackedEvent(
    "form_submit",
    newLead.categories.join(", "),
    `신청자: ${newLead.name} (${newLead.phoneNumber}) - ${newLead.ageGroup}`
  );
  
  return newLead;
}

export async function updateLeadStatus(id: string, status: ConsultationStatus): Promise<Lead[]> {
  try {
    const res = await fetch(`/api/leads/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      return await getLeads();
    }
  } catch (e) {
    console.warn("API update status failed, falling back to localStorage", e);
  }

  const leads = JSON.parse(localStorage.getItem(LEADS_KEY) || "[]");
  const updated = leads.map((l: any) => l.id === id ? { ...l, status } : l);
  localStorage.setItem(LEADS_KEY, JSON.stringify(updated));
  return updated;
}

export async function updateLeadAdminMemo(id: string, adminMemo: string): Promise<Lead[]> {
  try {
    const res = await fetch(`/api/leads/${id}/memo`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminMemo })
    });
    if (res.ok) {
      return await getLeads();
    }
  } catch (e) {
    console.warn("API update memo failed, falling back to localStorage", e);
  }

  const leads = JSON.parse(localStorage.getItem(LEADS_KEY) || "[]");
  const updated = leads.map((l: any) => l.id === id ? { ...l, adminMemo } : l);
  localStorage.setItem(LEADS_KEY, JSON.stringify(updated));
  return updated;
}

export async function deleteLead(id: string): Promise<Lead[]> {
  try {
    const res = await fetch(`/api/leads/${id}`, {
      method: "DELETE"
    });
    if (res.ok) {
      return await getLeads();
    }
  } catch (e) {
    console.warn("API delete lead failed, falling back to localStorage", e);
  }

  const leads = JSON.parse(localStorage.getItem(LEADS_KEY) || "[]");
  const filtered = leads.filter((l: any) => l.id !== id);
  localStorage.setItem(LEADS_KEY, JSON.stringify(filtered));
  return filtered;
}

export async function resetLeads(): Promise<Lead[]> {
  try {
    const res = await fetch("/api/leads/reset", {
      method: "POST"
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("API reset leads failed, falling back to localStorage", e);
  }

  localStorage.setItem(LEADS_KEY, JSON.stringify(INITIAL_MOCK_LEADS));
  return INITIAL_MOCK_LEADS;
}

export async function getTrackedEvents(): Promise<TrackedEvent[]> {
  try {
    const res = await fetch("/api/events");
    if (res.ok) {
      return await res.json();
    }
  } catch (e) {
    console.warn("API fetch events failed, falling back to localStorage", e);
  }

  const data = localStorage.getItem(EVENTS_KEY);
  if (!data) {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(INITIAL_MOCK_EVENTS));
    return INITIAL_MOCK_EVENTS;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

export async function addTrackedEvent(eventName: string, category: string, details: string): Promise<TrackedEvent[]> {
  try {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, category, details })
    });
    if (res.ok) {
      return await getTrackedEvents();
    }
  } catch (e) {
    console.warn("API add event failed, falling back to localStorage", e);
  }

  const events = JSON.parse(localStorage.getItem(EVENTS_KEY) || "[]");
  if (events.length === 0) {
    events.push(...INITIAL_MOCK_EVENTS);
  }
  const newEvent: TrackedEvent = {
    id: `ev-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    timestamp: new Date().toISOString(),
    eventName,
    category,
    details
  };
  events.unshift(newEvent);
  const limited = events.slice(0, 100);
  localStorage.setItem(EVENTS_KEY, JSON.stringify(limited));
  return limited;
}

export async function clearEvents(): Promise<TrackedEvent[]> {
  try {
    const res = await fetch("/api/events", {
      method: "DELETE"
    });
    if (res.ok) {
      return [];
    }
  } catch (e) {
    console.warn("API clear events failed, falling back to localStorage", e);
  }

  localStorage.setItem(EVENTS_KEY, JSON.stringify([]));
  return [];
}

export function getUTMParams(): { source: string; medium: string; campaign: string } {
  if (typeof window === "undefined") {
    return { source: "", medium: "", campaign: "" };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    source: params.get("utm_source") || "",
    medium: params.get("utm_medium") || "",
    campaign: params.get("utm_campaign") || ""
  };
}
