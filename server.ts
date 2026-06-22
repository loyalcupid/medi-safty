import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to data files
const DATA_DIR = path.join(process.cwd(), "data");
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

const LEADS_FILE = path.join(DATA_DIR, "leads.json");
const EVENTS_FILE = path.join(DATA_DIR, "events.json");

// Initial mock data
const INITIAL_MOCK_LEADS = [
  {
    id: "lead-1",
    name: "김민수",
    phoneNumber: "010-4521-8902",
    categories: ["간병 준비"],
    ageGroup: "50대",
    preferredTime: "10:00 ~ 12:00",
    memo: "부모님 갑작스런 간병비 걱정으로 어떤 장기요양제도가 있는지, 가지고 계신 보험이 해당되는지 확인하고 싶습니다.",
    privacyAgreed: true,
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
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
    createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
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
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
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
    createdAt: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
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
    createdAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    status: "retry",
    adminMemo: "바쁜 일정으로 주말 상담 요청함. 토요일 오전 10시 예약.",
    utmSource: "google",
    utmMedium: "display",
    utmCampaign: "health_check",
    clickedCategories: ["건강검진 상담"]
  }
];

const INITIAL_MOCK_EVENTS = [
  {
    id: "ev-1",
    timestamp: new Date(Date.now() - 5000).toISOString(),
    eventName: "page_view",
    category: "Landing",
    details: "사용자가 메인 랜딩페이지를 열었습니다."
  }
];

function getStoredLeads() {
  if (!fs.existsSync(LEADS_FILE)) {
    fs.writeFileSync(LEADS_FILE, JSON.stringify(INITIAL_MOCK_LEADS, null, 2), "utf-8");
    return INITIAL_MOCK_LEADS;
  }
  try {
    return JSON.parse(fs.readFileSync(LEADS_FILE, "utf-8"));
  } catch (e) {
    return INITIAL_MOCK_LEADS;
  }
}

function saveStoredLeads(leads: any[]) {
  fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), "utf-8");
}

function getStoredEvents() {
  if (!fs.existsSync(EVENTS_FILE)) {
    fs.writeFileSync(EVENTS_FILE, JSON.stringify(INITIAL_MOCK_EVENTS, null, 2), "utf-8");
    return INITIAL_MOCK_EVENTS;
  }
  try {
    return JSON.parse(fs.readFileSync(EVENTS_FILE, "utf-8"));
  } catch (e) {
    return INITIAL_MOCK_EVENTS;
  }
}

function saveStoredEvents(events: any[]) {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2), "utf-8");
}

// API Endpoints
app.get("/api/leads", (req, res) => {
  res.json(getStoredLeads());
});

app.post("/api/leads", (req, res) => {
  const leads = getStoredLeads();
  const leadData = req.body;
  const newLead = {
    ...leadData,
    id: `lead-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "new",
    adminMemo: "신규 접수되었습니다. 곧 연락이 진행됩니다."
  };
  leads.unshift(newLead);
  saveStoredLeads(leads);

  // automatically track submission event
  const events = getStoredEvents();
  const newEvent = {
    id: `ev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    eventName: "form_submit",
    category: newLead.categories ? newLead.categories.join(", ") : "기타 상담",
    details: `신청자: ${newLead.name} (${newLead.phoneNumber}) - ${newLead.ageGroup}`
  };
  events.unshift(newEvent);
  saveStoredEvents(events.slice(0, 100));

  res.status(201).json(newLead);
});

app.put("/api/leads/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const leads = getStoredLeads();
  let updatedLead = null;
  const updated = leads.map((l: any) => {
    if (l.id === id) {
      updatedLead = { ...l, status };
      return updatedLead;
    }
    return l;
  });
  saveStoredLeads(updated);
  res.json({ success: true, lead: updatedLead });
});

app.put("/api/leads/:id/memo", (req, res) => {
  const { id } = req.params;
  const { adminMemo } = req.body;
  const leads = getStoredLeads();
  let updatedLead = null;
  const updated = leads.map((l: any) => {
    if (l.id === id) {
      updatedLead = { ...l, adminMemo };
      return updatedLead;
    }
    return l;
  });
  saveStoredLeads(updated);
  res.json({ success: true, lead: updatedLead });
});

app.delete("/api/leads/:id", (req, res) => {
  const { id } = req.params;
  const leads = getStoredLeads();
  const filtered = leads.filter((l: any) => l.id !== id);
  saveStoredLeads(filtered);
  res.json({ success: true });
});

// 오프라인(localStorage 대기 큐) 데이터를 서버 DB에 업로드하는 동기화 엔드포인트
app.post("/api/leads/sync", (req, res) => {
  const leads = getStoredLeads();
  const incomingLead = req.body as any;

  // 이미 동일한 id가 있으면 중복 저장 방지
  const alreadyExists = leads.some((l: any) => l.id === incomingLead.id);
  if (alreadyExists) {
    return res.status(200).json({ synced: false, reason: "already_exists" });
  }

  leads.unshift(incomingLead);
  saveStoredLeads(leads);
  res.status(201).json({ synced: true, lead: incomingLead });
});

app.post("/api/leads/reset", (req, res) => {
  saveStoredLeads(INITIAL_MOCK_LEADS);
  res.json(INITIAL_MOCK_LEADS);
});

app.get("/api/events", (req, res) => {
  res.json(getStoredEvents());
});

app.post("/api/events", (req, res) => {
  const { eventName, category, details } = req.body;
  const events = getStoredEvents();
  const newEvent = {
    id: `ev-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    eventName,
    category,
    details
  };
  events.unshift(newEvent);
  const limited = events.slice(0, 100);
  saveStoredEvents(limited);
  res.status(201).json(newEvent);
});

app.delete("/api/events", (req, res) => {
  saveStoredEvents([]);
  res.json({ success: true });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
