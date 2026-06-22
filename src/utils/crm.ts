import { Lead, TrackedEvent, ConsultationStatus } from "../types";

const PENDING_KEY = "crm_pending_leads";   // 서버 미연결 시 임시 저장 큐
const EVENTS_KEY  = "crm_local_events";    // 이벤트는 로컬 fallback 유지

// ─── 대기 큐 헬퍼 ────────────────────────────────────────────
function getPendingLeads(): Lead[] {
  try {
    return JSON.parse(localStorage.getItem(PENDING_KEY) || "[]");
  } catch {
    return [];
  }
}

function addPendingLead(lead: Lead) {
  const pending = getPendingLeads();
  pending.unshift(lead);
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
}

function removePendingLead(id: string) {
  const pending = getPendingLeads().filter(l => l.id !== id);
  localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
}

// ─── 서버 연결 가능 여부 확인 ────────────────────────────────
async function isServerAvailable(): Promise<boolean> {
  try {
    const res = await fetch("/api/leads", { method: "GET" });
    return res.ok;
  } catch {
    return false;
  }
}

// ─── 대기 큐 → 서버 업로드 (AdminCRM 진입 시 자동 실행) ──────
export async function syncPendingLeads(): Promise<void> {
  const pending = getPendingLeads();
  if (pending.length === 0) return;

  for (const lead of [...pending]) {
    try {
      // pending lead는 이미 id/createdAt/status를 가지고 있으므로 그대로 전송
      const res = await fetch("/api/leads/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lead)
      });
      if (res.ok) {
        removePendingLead(lead.id);
      }
    } catch {
      // 여전히 서버 불가 → 다음 진입 시 재시도
      break;
    }
  }
}

// ─── 공개 API ────────────────────────────────────────────────

export async function getLeads(): Promise<Lead[]> {
  try {
    const res = await fetch("/api/leads");
    if (res.ok) {
      const serverLeads: Lead[] = await res.json();
      // 아직 서버에 못 올라간 대기 항목이 있으면 표시용으로 앞에 추가
      const pending = getPendingLeads();
      const serverIds = new Set(serverLeads.map(l => l.id));
      const onlyPending = pending.filter(l => !serverIds.has(l.id));
      return [...onlyPending, ...serverLeads];
    }
  } catch (_) {}

  // 서버 불가 시: 대기 큐만 보여줌 (비어있을 수 있음)
  return getPendingLeads();
}

export async function saveLead(
  leadData: Omit<Lead, "id" | "createdAt" | "status" | "adminMemo">
): Promise<Lead> {
  // 낙관적으로 로컬 객체 먼저 만들기
  const localLead: Lead = {
    ...leadData,
    id: `lead-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "new",
    adminMemo: "신규 접수되었습니다. 곧 연락이 진행됩니다."
  };

  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(leadData)
    });
    if (res.ok) {
      return await res.json(); // 서버 저장 성공 → 대기 큐 불필요
    }
  } catch (_) {}

  // 서버 실패 → 대기 큐에 저장, 관리자 접속 시 자동 업로드됨
  addPendingLead(localLead);
  return localLead;
}

export async function updateLeadStatus(id: string, status: ConsultationStatus): Promise<Lead[]> {
  const res = await fetch(`/api/leads/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error("상태 변경에 실패했습니다.");
  return getLeads();
}

export async function updateLeadAdminMemo(id: string, adminMemo: string): Promise<Lead[]> {
  const res = await fetch(`/api/leads/${id}/memo`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ adminMemo })
  });
  if (!res.ok) throw new Error("메모 저장에 실패했습니다.");
  return getLeads();
}

export async function deleteLead(id: string): Promise<Lead[]> {
  // 대기 큐에서 먼저 삭제 시도
  removePendingLead(id);

  try {
    const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
    if (res.ok) return getLeads();
  } catch (_) {}

  return getLeads();
}

export async function resetLeads(): Promise<Lead[]> {
  localStorage.removeItem(PENDING_KEY);
  const res = await fetch("/api/leads/reset", { method: "POST" });
  if (!res.ok) throw new Error("데이터 리셋에 실패했습니다.");
  return res.json();
}

export async function getTrackedEvents(): Promise<TrackedEvent[]> {
  try {
    const res = await fetch("/api/events");
    if (res.ok) return res.json();
  } catch (_) {}

  try {
    return JSON.parse(localStorage.getItem(EVENTS_KEY) || "[]");
  } catch {
    return [];
  }
}

export async function addTrackedEvent(
  eventName: string,
  category: string,
  details: string
): Promise<TrackedEvent[]> {
  try {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, category, details })
    });
    if (res.ok) return getTrackedEvents();
  } catch (_) {}

  // 이벤트 트래킹은 로컬에만 저장 (비핵심)
  try {
    const events: TrackedEvent[] = JSON.parse(localStorage.getItem(EVENTS_KEY) || "[]");
    const newEvent: TrackedEvent = {
      id: `ev-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      eventName,
      category,
      details
    };
    events.unshift(newEvent);
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events.slice(0, 100)));
    return events.slice(0, 100);
  } catch {
    return [];
  }
}

export async function clearEvents(): Promise<TrackedEvent[]> {
  localStorage.removeItem(EVENTS_KEY);
  try {
    await fetch("/api/events", { method: "DELETE" });
  } catch (_) {}
  return [];
}

export function getUTMParams(): { source: string; medium: string; campaign: string } {
  if (typeof window === "undefined") return { source: "", medium: "", campaign: "" };
  const params = new URLSearchParams(window.location.search);
  return {
    source: params.get("utm_source") || "",
    medium: params.get("utm_medium") || "",
    campaign: params.get("utm_campaign") || ""
  };
}

export function detectDeviceType(): "pc" | "mobile" {
  if (typeof window === "undefined") return "pc";
  return window.innerWidth < 768 ? "mobile" : "pc";
}
