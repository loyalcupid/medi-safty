import { Lead, TrackedEvent, ConsultationStatus } from "../types";

export async function getLeads(): Promise<Lead[]> {
  const res = await fetch("/api/leads");
  if (!res.ok) throw new Error("서버에서 신청 목록을 불러오지 못했습니다.");
  return res.json();
}

export async function saveLead(leadData: Omit<Lead, "id" | "createdAt" | "status" | "adminMemo">): Promise<Lead> {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(leadData)
  });
  if (!res.ok) throw new Error("상담 신청 저장에 실패했습니다. 잠시 후 다시 시도해 주세요.");
  return res.json();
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
  const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("삭제에 실패했습니다.");
  return getLeads();
}

export async function resetLeads(): Promise<Lead[]> {
  const res = await fetch("/api/leads/reset", { method: "POST" });
  if (!res.ok) throw new Error("데이터 리셋에 실패했습니다.");
  return res.json();
}

export async function getTrackedEvents(): Promise<TrackedEvent[]> {
  const res = await fetch("/api/events");
  if (!res.ok) throw new Error("이벤트 목록을 불러오지 못했습니다.");
  return res.json();
}

export async function addTrackedEvent(eventName: string, category: string, details: string): Promise<TrackedEvent[]> {
  try {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventName, category, details })
    });
    if (res.ok) return getTrackedEvents();
  } catch (_) {
    // 이벤트 트래킹 실패는 UX에 영향 주지 않도록 조용히 처리
  }
  return [];
}

export async function clearEvents(): Promise<TrackedEvent[]> {
  const res = await fetch("/api/events", { method: "DELETE" });
  if (!res.ok) throw new Error("이벤트 초기화에 실패했습니다.");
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

export function detectDeviceType(): "pc" | "mobile" {
  if (typeof window === "undefined") return "pc";
  return window.innerWidth < 768 ? "mobile" : "pc";
}
