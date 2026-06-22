import React, { useState, useEffect } from "react";
import { Lead, TrackedEvent, ConsultationStatus } from "../types";
import {
  getLeads,
  updateLeadStatus,
  updateLeadAdminMemo,
  deleteLead,
  resetLeads,
  getTrackedEvents,
  clearEvents,
  addTrackedEvent,
  syncPendingLeads
} from "../utils/crm";
import { 
  Trash2, 
  Search, 
  Download, 
  RefreshCw, 
  SlidersHorizontal, 
  Filter, 
  Calendar, 
  User, 
  Clock, 
  ClipboardList, 
  CheckCircle, 
  Plus, 
  Activity, 
  Tag, 
  Edit3, 
  Database,
  Briefcase,
  Layers,
  HeartPulse,
  Save,
  CheckCircle2,
  Trash,
  Lock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const STATUS_CHOICES: { value: ConsultationStatus; label: string; color: string }[] = [
  { value: "new", label: "신규 접수", color: "bg-blue-100 text-blue-850 hover:bg-blue-200 border-blue-200" },
  { value: "scheduled", label: "상담 예정", color: "bg-amber-100 text-amber-900 hover:bg-amber-100 border-amber-200" },
  { value: "completed", label: "상담 완료", color: "bg-emerald-100 text-emerald-850 hover:bg-emerald-200 border-emerald-200" },
  { value: "noAnswer", label: "부재중", color: "bg-purple-100 text-purple-850 hover:bg-purple-200 border-purple-200" },
  { value: "retry", label: "재연락 필요", color: "bg-indigo-100 text-indigo-850 hover:bg-indigo-200 border-indigo-200" },
  { value: "cancelled", label: "상담 불필요", color: "bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-200" },
  { value: "contract", label: "계약 완료", color: "bg-rose-150 text-rose-850 bg-rose-50 text-rose-700 hover:bg-rose-100 border-rose-100" }
];

export default function AdminCRM() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [events, setEvents] = useState<TrackedEvent[]>([]);
  
  // Tab control ("leads" or "events")
  const [activeTab, setActiveTab] = useState<"leads" | "events" | "charts">("leads");

  // Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Selected Lead to edit memo/notes
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [editMemoText, setEditMemoText] = useState("");

  // Loading state indicator
  const [isLoading, setIsLoading] = useState(true);

  // 서버 연결 상태
  const [serverOnline, setServerOnline] = useState<boolean | null>(null);

  // Change Password states
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");

  // 진입 시 대기 큐 동기화 후 로드
  useEffect(() => {
    reloadAll(true);
  }, []);

  const reloadAll = async (doSync = false) => {
    setIsLoading(true);
    try {
      // 서버 연결 확인 + 대기 큐 자동 업로드
      const online = await fetch("/api/leads").then(r => r.ok).catch(() => false);
      setServerOnline(online);

      if (online && doSync) {
        await syncPendingLeads();
      }

      const fetchedLeads = await getLeads();
      const fetchedEvents = await getTrackedEvents();
      setLeads(fetchedLeads);
      setEvents(fetchedEvents);
    } catch (e) {
      console.error("Failed to load crm live database:", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Export to CSV helper - satisfies PRD "구글 시트 또는 파일 저장"
  const handleExportCSV = async () => {
    await addTrackedEvent("csv_export", "System Action", `관리자가 ${leads.length}건의 DB를 엑셀 CSV 파일로 내려받았습니다.`);
    
    // Prepare headers
    const headers = ["ID", "신청일시", "이름", "연락처", "관심주제", "연령대", "희망시간", "상황메모", "처리상태", "관리자메모", "UTM Source", "UTM Medium", "UTM Campaign"];
    
    const rows = leads.map(l => {
      const statusObj = STATUS_CHOICES.find(s => s.value === l.status);
      return [
        l.id,
        new Date(l.createdAt).toLocaleString("ko-KR"),
        l.name,
        l.phoneNumber,
        `"${l.categories.join(", ")}"`,
        l.ageGroup,
        l.preferredTime,
        `"${l.memo.replace(/"/g, '""')}"`,
        statusObj ? statusObj.label : l.status,
        `"${l.adminMemo.replace(/"/g, '""')}"`,
        l.utmSource,
        l.utmMedium,
        l.utmCampaign
      ];
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `질병사고_대처_상담신청_leads_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    reloadAll();
  };

  // Update Status directly via dropdown
  const handleStatusChange = async (id: string, status: ConsultationStatus) => {
    const updated = await updateLeadStatus(id, status);
    setLeads(updated);
    
    const label = STATUS_CHOICES.find(s => s.value === status)?.label || status;
    await addTrackedEvent(
      "lead_status_update", 
      status, 
      `관리자가 [ID: ${id.slice(-4)}] 상담 처리 상태를 [${label}]로 변경하였습니다.`
    );
    reloadAll();
  };

  // Open Edit memo interactive model
  const handleOpenEditMemo = (lead: Lead) => {
    setEditingLead(lead);
    setEditMemoText(lead.adminMemo);
  };

  // Save admin memo text
  const handleSaveMemo = async () => {
    if (!editingLead) return;
    const updated = await updateLeadAdminMemo(editingLead.id, editMemoText);
    setLeads(updated);
    await addTrackedEvent(
      "lead_memo_update", 
      editingLead.name, 
      `관리자가 [${editingLead.name}] 고객의 상담 조치 내용을 수정하였습니다.`
    );
    setEditingLead(null);
    reloadAll();
  };

  // Remove lead permanently
  const handleDeleteLead = async (id: string, name: string) => {
    if (confirm(`진짜로 [${name}] 고객님의 상담 신청 데이터를 목록에서 영구적으로 삭제하시겠습니까? (복구 불가능)`)) {
      const updated = await deleteLead(id);
      setLeads(updated);
      await addTrackedEvent("lead_delete", name, `[${name}] 상담 신청 DB 데이터를 삭제했습니다.`);
      reloadAll();
    }
  };

  // Reset to original mock preseed data
  const handleResetData = async () => {
    if (confirm("상담 DB 및 트래킹 데이터를 고품질 초기 데모 샘플 데이터로 리셋하시겠습니까?")) {
      const updated = await resetLeads();
      setLeads(updated);
      await clearEvents();
      await addTrackedEvent("leads_db_rebuilt", "Database Reset", "관리자가 상담 수집 DB를 견고하게 초기화/재작성 완료하였습니다.");
      reloadAll();
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError("");
    setPwdSuccess("");

    if (newPassword.trim().length < 4) {
      setPwdError("비밀번호는 최소 4자 이상이어야 합니다.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdError("비밀번호가 일치하지 않습니다.");
      return;
    }

    localStorage.setItem("crm_admin_password", newPassword);
    setPwdSuccess("비밀번호가 성공적으로 변경되었습니다.");
    await addTrackedEvent("admin_password_changed", "System Action", "관리자가 CRM 로그인 비밀번호를 변경하였습니다.");
    
    // reset form fields after brief timeout
    setTimeout(() => {
      setIsChangingPassword(false);
      setNewPassword("");
      setConfirmPassword("");
      setPwdSuccess("");
    }, 1500);
  };

  // Calculations for KPI overview
  const totalCount = leads.length;
  const newCount = leads.filter(l => l.status === "new").length;
  const inProgressCount = leads.filter(l => ["scheduled", "retry", "noAnswer"].includes(l.status)).length;
  const finishedCount = leads.filter(l => ["completed", "contract"].includes(l.status)).length;

  // Filter application
  const filteredLeads = leads.filter(lead => {
    // 1. Search term (names, phones, memos)
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.phoneNumber.includes(searchTerm) ||
      lead.memo.toLowerCase().includes(searchTerm.toLowerCase());

    // 2. Status filter
    const matchesStatus = statusFilter === "all" || lead.status === statusFilter;

    // 3. Category filter
    const matchesCategory = categoryFilter === "all" || lead.categories.includes(categoryFilter);

    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Calculate stats values for SVG rendering
  const categoryStats: { [key: string]: number } = {
    "간병 준비": 0,
    "암 대비": 0,
    "상해 사고 보상": 0,
    "건강검진 상담": 0,
    "노후 준비": 0,
    "보험 점검": 0
  };
  leads.forEach(l => {
    l.categories.forEach(cat => {
      if (categoryStats[cat] !== undefined) {
        categoryStats[cat]++;
      }
    });
  });

  const trafficStats: { [key: string]: number } = {
    "naver": 0,
    "google": 0,
    "facebook": 0,
    "organic/direct": 0
  };
  leads.forEach(l => {
    const src = l.utmSource ? l.utmSource.toLowerCase() : "";
    if (src.includes("naver")) trafficStats["naver"]++;
    else if (src.includes("google")) trafficStats["google"]++;
    else if (src.includes("facebook") || src.includes("instagram") || src.includes("meta")) trafficStats["facebook"]++;
    else trafficStats["organic/direct"]++;
  });

  return (
    <section className="bg-slate-900 py-10 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Dashboard Title Banner & Settings */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-emerald-400 tracking-widest uppercase">
                BANKDIARY RISK CONTROL SYSTEM
              </span>
            </div>
            <h1 className="text-2xl sm:text-3.5xl font-sans font-extrabold text-white mt-1 tracking-tight flex items-center gap-2">
              <Database className="w-8 h-8 text-indigo-400" />
              <span>실시간 안심 상담 DB 수집 관리기 (CRM)</span>
            </h1>
            <p className="text-xs text-slate-400 mt-2">
              체크리스트 카드 및 폼에서 제출된 신청자의 상황, 관심주제, 연락처 및 광고 유입경로(UTM)를 실시간 모니터링하고 후속 상담을 처리합니다.
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 self-stretch sm:self-auto">
            {/* 서버 연결 상태 배너 */}
            {serverOnline === false && (
              <div className="w-full sm:w-auto px-3 py-1.5 bg-amber-900/50 border border-amber-700/60 rounded-lg text-amber-300 text-[11px] font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse flex-shrink-0"></span>
                서버 연결 안 됨 — 신규 신청은 기기에 임시 저장됩니다. 서버 재시작 후 자동 업로드됩니다.
              </div>
            )}
            {serverOnline === true && (
              <div className="w-full sm:w-auto px-3 py-1.5 bg-emerald-900/40 border border-emerald-700/50 rounded-lg text-emerald-400 text-[11px] font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0"></span>
                서버 연결됨 — PC · 모바일 신청 데이터 공유 중
              </div>
            )}
            <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setIsChangingPassword(true)}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 cursor-pointer flex items-center justify-center gap-2 transition-all"
            >
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              <span>비밀번호 변경</span>
            </button>

            <button
              onClick={handleResetData}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 cursor-pointer flex items-center justify-center gap-2 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
              <span>데모 데이터 리셋</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="flex-1 sm:flex-none px-4 py-2.5 bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-bold rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-all shadow-md shadow-indigo-900/40"
            >
              <Download className="w-3.5 h-3.5 text-white" />
              <span>엑셀 CSV 출력</span>
            </button>
            </div>
          </div>
        </div>

        {/* Dashboard KPIs Overview Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          
          <div className="bg-slate-800/80 rounded-2xl border border-slate-750 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 font-sans">누적 접수 건수</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-700 text-indigo-400 font-bold border border-slate-650">전체 DB</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-white font-mono mt-3">{totalCount} <span className="text-xs text-slate-400">명</span></p>
            <p className="text-[10px] text-slate-500 mt-2 font-medium">실시간 바인딩 완료</p>
          </div>

          <div className="bg-slate-800/80 rounded-2xl border border-slate-750 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-blue-400 font-sans">신규 미처리 대기</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-blue-950/50 text-blue-300 font-bold border border-blue-900">NEW</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-blue-400 font-mono mt-3">{newCount} <span className="text-xs text-slate-400">명</span></p>
            <p className="text-[10px] text-slate-500 mt-2 font-medium">10분내 초동 전화 권고</p>
          </div>

          <div className="bg-slate-800/80 rounded-2xl border border-slate-750 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-500 font-sans">조율 및 상담 예정</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-amber-950/50 text-amber-300 font-bold border border-amber-900">PENDING</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono mt-3">{inProgressCount} <span className="text-xs text-slate-400">명</span></p>
            <p className="text-[10px] text-slate-500 mt-2 font-medium">재통화 및 부재 예정 대상</p>
          </div>

          <div className="bg-slate-800/80 rounded-2xl border border-slate-750 p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-500 font-sans">체결 및 상담 완료</span>
              <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-950/50 text-emerald-300 font-bold border border-emerald-900">SUCCESS</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono mt-3">{finishedCount} <span className="text-xs text-slate-400">명</span></p>
            <p className="text-[10px] text-slate-500 mt-2 font-medium">통보 완료 및 보장 제안 건</p>
          </div>

        </div>

        {/* Console Nav Tabs selectors */}
        <div className="flex justify-start border-b border-slate-800 mt-10">
          <button
            onClick={() => setActiveTab("leads")}
            className={`py-3.5 px-6 text-sm font-bold cursor-pointer transition-all border-b-2 flex items-center gap-2 ${
              activeTab === "leads" 
                ? "border-indigo-500 text-white font-extrabold" 
                : "border-transparent text-slate-500 hover:text-slate-350"
            }`}
          >
            <ClipboardList className="w-4 h-4" />
            <span>수집 DB 테이블 ({filteredLeads.length}개 대상)</span>
          </button>

          <button
            onClick={() => setActiveTab("events")}
            className={`py-3.5 px-6 text-sm font-bold cursor-pointer transition-all border-b-2 flex items-center gap-2 ${
              activeTab === "events" 
                ? "border-indigo-500 text-white font-extrabold" 
                : "border-transparent text-slate-500 hover:text-slate-350"
            }`}
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>임베디드 클릭/광고 트래커 로그</span>
          </button>

          <button
            onClick={() => setActiveTab("charts")}
            className={`py-3.5 px-6 text-sm font-bold cursor-pointer transition-all border-b-2 flex items-center gap-2 ${
              activeTab === "charts" 
                ? "border-indigo-500 text-white font-extrabold" 
                : "border-transparent text-slate-500 hover:text-slate-350"
            }`}
          >
            <Layers className="w-4 h-4 text-indigo-400" />
            <span>매입 분석 그래픽</span>
          </button>
        </div>

        {/* Tab contents (Three variants) */}
        <div className="mt-6">
          
          {/* TAB 1: Leads DB controller Table */}
          {activeTab === "leads" && (
            <div className="space-y-4">
              
              {/* Filter controls panel */}
              <div className="bg-slate-850/80 rounded-xl border border-slate-800 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                
                {/* Search word */}
                <div className="md:col-span-5 relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="신청인 이름, 연락처, 또는 상황메모 기재어 검색..."
                    className="w-full bg-slate-900 border border-slate-750 text-white text-xs sm:text-sm px-10 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                {/* Status selector */}
                <div className="md:col-span-3">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-755 border-slate-750 text-slate-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg focus:outline-none focus:border-indigo-550 leading-tight"
                  >
                    <option value="all">모든 상담 상태 조회</option>
                    <option value="new">신규 접수</option>
                    <option value="scheduled">상담 예정</option>
                    <option value="completed">상담 완료</option>
                    <option value="noAnswer">부재중</option>
                    <option value="retry">재연락 필요</option>
                    <option value="cancelled">상담 불필요</option>
                    <option value="contract">계약 완료</option>
                  </select>
                </div>

                {/* Category selector */}
                <div className="md:col-span-3">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-750 text-slate-200 text-xs sm:text-sm px-3.5 py-2.5 rounded-lg focus:outline-none focus:border-indigo-500 leading-tight"
                  >
                    <option value="all">모든 관심주제 조회</option>
                    <option value="간병 준비">간병 준비</option>
                    <option value="암 대비">암 대비</option>
                    <option value="암 진단 후 대응">암 진단 후 대응</option>
                    <option value="상해 사고 보상">상해 사고 보상</option>
                    <option value="건강검진 상담">건강검진 상담</option>
                    <option value="노후 준비">노후 준비</option>
                    <option value="보험 점검">보험 점검</option>
                    <option value="기타 상담">기타 상담</option>
                  </select>
                </div>

                {/* Clear triggers */}
                <div className="md:col-span-1">
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setStatusFilter("all");
                      setCategoryFilter("all");
                    }}
                    className="w-full text-center py-2.5 bg-slate-800 hover:bg-slate-750 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                  >
                    초기화
                  </button>
                </div>

              </div>

              {/* Leads Responsive Table Scrollable */}
              <div className="bg-slate-850 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-800 border-b border-slate-750 text-[11px] font-bold text-slate-450 uppercase tracking-widest leading-normal">
                        <th className="py-4 px-4 text-slate-300">신청인 (연령)</th>
                        <th className="py-4 px-4 text-slate-300">연락처</th>
                        <th className="py-4 px-4 text-slate-250">신청 일시 (UTM 정보)</th>
                        <th className="py-4 px-4 text-slate-250">선택한 상담 주제</th>
                        <th className="py-4 px-4 text-slate-250">고객 상황 메모</th>
                        <th className="py-4 px-4 text-slate-300">상담 조치 상태</th>
                        <th className="py-4 px-4 text-slate-300">조력 메모</th>
                        <th className="py-4 px-4 text-center text-slate-300">관리</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-xs text-slate-300 font-medium">
                      {isLoading ? (
                        <tr>
                          <td colSpan={8} className="py-20 text-center text-slate-450 font-semibold">
                            <div className="flex flex-col items-center justify-center gap-3 py-6">
                              <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
                              <p className="text-sm font-sans text-slate-400">실시간 데이터베이스 동기화 중...</p>
                            </div>
                          </td>
                        </tr>
                      ) : filteredLeads.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-12 text-center text-slate-500 font-semibold">
                            필터 조건에 부합하는 가입 신청 DB가 존재하지 않습니다. 자가진단을 수립해 신청서를 접수해보세요!
                          </td>
                        </tr>
                      ) : (
                        filteredLeads.map((lead) => {
                          const statusIconColor = STATUS_CHOICES.find(s => s.value === lead.status)?.color || "";
                          return (
                            <tr key={lead.id} className="hover:bg-slate-800/40 transition-colors">
                              {/* 1. Name and age */}
                              <td className="py-4.5 px-4">
                                <div className="flex items-center gap-1.5">
                                  <p className="font-bold text-white text-sm">{lead.name}</p>
                                  {lead.deviceType === "mobile" ? (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-900/60 text-emerald-400 border border-emerald-700/50">모바일</span>
                                  ) : (
                                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-900/60 text-indigo-400 border border-indigo-700/50">PC</span>
                                  )}
                                </div>
                                <p className="text-[10px] text-indigo-400 font-semibold mt-0.5">{lead.ageGroup}</p>
                              </td>

                              {/* 2. Contact details */}
                              <td className="py-4.5 px-4">
                                <p className="font-bold text-slate-100 font-mono text-xs tracking-wider">{lead.phoneNumber}</p>
                                <p className="text-[10px] text-slate-500 font-sans mt-0.5">희망: {lead.preferredTime}</p>
                              </td>

                              {/* 3. DateTime + UTM parameters block */}
                              <td className="py-4.5 px-4 font-normal">
                                <p className="text-[11px] font-mono text-slate-400">{new Date(lead.createdAt).toLocaleString("ko-KR")}</p>
                                <div className="flex gap-1.5 mt-1">
                                  <span className="text-[9px] bg-slate-900 border border-slate-750 px-1 py-0.2 rounded text-slate-500">
                                    src: <b className="text-slate-350">{lead.utmSource || "direct"}</b>
                                  </span>
                                  <span className="text-[9px] bg-slate-900 border border-slate-750 px-1 py-0.2 rounded text-slate-500">
                                    med: <b className="text-slate-350">{lead.utmMedium || "organic"}</b>
                                  </span>
                                </div>
                              </td>

                              {/* 4. Subject Categories list */}
                              <td className="py-4.5 px-4">
                                <div className="flex flex-wrap gap-1 max-w-[150px]">
                                  {lead.categories.map(cat => (
                                    <span 
                                      key={cat} 
                                      className="inline-block bg-slate-900 border border-slate-750 text-indigo-300 text-[10px] px-1.5 py-0.5 rounded font-semibold"
                                    >
                                      {cat}
                                    </span>
                                  ))}
                                </div>
                              </td>

                              {/* 5. Situation Memo text */}
                              <td className="py-4.5 px-4 max-w-[180px]">
                                <p className="truncate font-sans font-medium text-slate-400" title={lead.memo}>
                                  {lead.memo || <span className="text-slate-600 italic">내용 없음</span>}
                                </p>
                              </td>

                              {/* 6. Consultation Status Change dropdown */}
                              <td className="py-4.5 px-4">
                                <select
                                  value={lead.status}
                                  onChange={(e) => handleStatusChange(lead.id, e.target.value as ConsultationStatus)}
                                  className={`px-2 py-1.5 rounded-lg font-bold text-[11px] border focus:outline-none cursor-pointer tracking-tight leading-tight ${statusIconColor}`}
                                >
                                  {STATUS_CHOICES.map(sc => (
                                    <option key={sc.value} value={sc.value}>{sc.label}</option>
                                  ))}
                                </select>
                              </td>

                              {/* 7. Action administrative notes */}
                              <td className="py-4.5 px-4 max-w-[150px]">
                                <div 
                                  onClick={() => handleOpenEditMemo(lead)}
                                  className="flex items-start gap-1 p-1 bg-slate-900/50 border border-slate-800 rounded-lg hover:border-indigo-600 group cursor-pointer transition-all min-h-[30px]"
                                >
                                  <p className="font-sans text-[11px] leading-normal text-slate-400 group-hover:text-indigo-200 line-clamp-2">
                                    {lead.adminMemo || "메모가 비어있습니다. 클릭하여 조치 사항 기재."}
                                  </p>
                                  <Edit3 className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 shrink-0 self-center" />
                                </div>
                              </td>

                              {/* 8. Item action management */}
                              <td className="py-4.5 px-4 text-center">
                                <button
                                  onClick={() => handleDeleteLead(lead.id, lead.name)}
                                  className="p-1 px-2.5 bg-red-950/40 hover:bg-red-900/80 hover:text-white border border-red-900/50 rounded-lg text-red-400 font-bold text-xs inline-flex items-center gap-1 cursor-pointer transition-all"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>삭제</span>
                                </button>
                              </td>

                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Embedded Tracked Clicks Logs */}
          {activeTab === "events" && (
            <div className="space-y-4">
              <div className="bg-slate-850 p-5 rounded-2xl border border-slate-800">
                <div className="flex items-center justify-between pb-3 border-b border-indigo-950">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4.5 h-4.5 text-emerald-400" />
                    <h3 className="text-sm font-extrabold text-white font-sans">실시간 사용자 이벤트 트래킹 리스트 (KPI 측정용)</h3>
                  </div>
                  <button
                    onClick={() => {
                      clearEvents();
                      reloadAll();
                    }}
                    className="p-1 px-3 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white text-xs font-semibold rounded-lg border border-slate-700 cursor-pointer"
                  >
                    로그 모두 지우기
                  </button>
                </div>

                <div className="mt-4 space-y-2 max-h-[500px] overflow-y-auto pr-2">
                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center gap-2 py-12">
                      <RefreshCw className="w-7 h-7 text-indigo-500 animate-spin" />
                      <p className="text-xs text-slate-500 font-sans">실시간 이벤트 동기화 중...</p>
                    </div>
                  ) : events.length === 0 ? (
                    <p className="text-center text-xs text-slate-500 py-10">기록된 유입 클릭 이벤트가 배출되지 않았습니다. 메인 체크리스트나 옵션 스위치를 격렬히 눌러 테스팅해보세요!</p>
                  ) : (
                    events.map((ev) => (
                      <div 
                        key={ev.id} 
                        className="bg-slate-900 border border-slate-800/80 p-3.5 rounded-xl flex items-start sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-start gap-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold tracking-wider shrink-0 ${
                            ev.eventName.includes("submit") 
                              ? "bg-emerald-950 text-emerald-300 border border-emerald-900" 
                              : ev.eventName.includes("checkbox")
                                ? "bg-indigo-950 text-indigo-300 border border-indigo-900"
                                : "bg-slate-800 text-slate-450 border border-slate-700"
                          }`}>
                            {ev.eventName}
                          </span>
                          <div>
                            <p className="text-slate-100 font-semibold font-sans">{ev.details}</p>
                            <p className="text-[10px] text-slate-500 mt-1 font-mono flex items-center gap-2">
                              <span>카테고리: <b className="text-slate-400 font-sans">{ev.category}</b></span>
                              <span>•</span>
                              <span>타임스텝: {new Date(ev.timestamp).toLocaleTimeString("ko-KR")}</span>
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] text-slate-500 font-mono bg-slate-950/80 px-2 py-1 rounded">
                          ID: {ev.id.slice(3, 7)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Custom graphics (SVG bars and traffic) */}
          {activeTab === "charts" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Category stats diagram */}
              <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800">
                <h4 className="text-sm font-bold text-slate-200 pb-3 border-b border-slate-800 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-indigo-400" />
                  <span>신청 주제 선호도 통계</span>
                </h4>
                
                <div className="mt-6 space-y-4">
                  {Object.keys(categoryStats).map(key => {
                    const cnt = categoryStats[key];
                    const percentage = totalCount > 0 ? (cnt / totalCount) * 100 : 0;
                    return (
                      <div key={key} className="text-xs">
                        <div className="flex justify-between text-slate-350 font-medium mb-1">
                          <span>{key}</span>
                          <span className="font-bold text-indigo-400">{cnt}명 ({percentage.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                          <div 
                            className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Traffic sources diagram */}
              <div className="bg-slate-850 p-6 rounded-2xl border border-slate-800">
                <h4 className="text-sm font-bold text-slate-200 pb-3 border-b border-slate-800 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>광고 매체 유입 경로 점수 (UTM Source)</span>
                </h4>

                <div className="mt-6 space-y-4">
                  {Object.keys(trafficStats).map(key => {
                    const cnt = trafficStats[key];
                    const percentage = totalCount > 0 ? (cnt / totalCount) * 100 : 0;
                    
                    let barColors = "from-emerald-500 to-emerald-400";
                    if (key.includes("naver")) barColors = "from-emerald-600 to-emerald-400";
                    else if (key.includes("google")) barColors = "from-red-500 to-red-400";
                    else if (key.includes("facebook")) barColors = "from-indigo-600 to-indigo-400";
                    else barColors = "from-slate-500 to-slate-400";

                    return (
                      <div key={key} className="text-xs">
                        <div className="flex justify-between text-slate-350 font-medium mb-1 uppercase">
                          <span>{key}</span>
                          <span className="font-bold text-white">{cnt}명 ({percentage.toFixed(0)}%)</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                          <div 
                            className={`bg-gradient-to-r ${barColors} h-full rounded-full`}
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Editing Admin Memo Modal Box */}
      <AnimatePresence>
        {editingLead && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-850 border border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl relative"
            >
              <h3 className="text-base font-bold text-white mb-2 font-sans tracking-tight">
                [{editingLead.name}] 고객의 조치 메모 작성
              </h3>
              
              <p className="text-[11px] text-slate-500 mb-4 leading-normal">
                신청 상황: {editingLead.memo || "기입된 메모가 존재하지 않습니다."}
              </p>

              <textarea
                value={editMemoText}
                onChange={(e) => setEditMemoText(e.target.value)}
                rows={4}
                placeholder="전화 부용, 보장 포트폴리오 가이드 전달 등 상담 결과를 남기세요..."
                className="w-full bg-slate-900 border border-slate-750 text-xs sm:text-sm text-white px-4 py-3 rounded-xl focus:outline-none focus:border-indigo-500 leading-normal resize-none font-sans"
              ></textarea>

              <div className="mt-5 flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEditingLead(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleSaveMemo}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  확구 저장
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Change Password Modal Box */}
      <AnimatePresence>
        {isChangingPassword && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-850 border border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative"
            >
              <h3 className="text-base font-bold text-white mb-2 font-sans tracking-tight">
                CRM 로그인 비밀번호 변경
              </h3>
              
              <p className="text-[11px] text-slate-500 mb-4 leading-normal">
                새로운 비밀번호를 입력하여 접근 보안을 강화하세요.
              </p>

              <form onSubmit={handleSavePassword} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                    새 비밀번호
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="최소 4자 이상 입력"
                    className="w-full bg-slate-900 border border-slate-750 text-xs sm:text-sm text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase tracking-wider">
                    비밀번호 확인
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="동일하게 한 번 더 입력"
                    className="w-full bg-slate-900 border border-slate-750 text-xs sm:text-sm text-white px-4 py-2.5 rounded-xl focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>

                {pwdError && (
                  <p className="text-xs text-red-500 font-semibold pt-1">
                    ⚠️ {pwdError}
                  </p>
                )}

                {pwdSuccess && (
                  <p className="text-xs text-emerald-500 font-semibold pt-1">
                    {pwdSuccess}
                  </p>
                )}

                <div className="mt-5 flex gap-2 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setIsChangingPassword(false);
                      setNewPassword("");
                      setConfirmPassword("");
                      setPwdError("");
                      setPwdSuccess("");
                    }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-bold rounded-lg cursor-pointer"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-505 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    수정 저장
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </section>
  );
}
