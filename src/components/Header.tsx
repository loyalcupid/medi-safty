import React from "react";
import { ShieldCheck, Database, LayoutTemplate, HeartPulse } from "lucide-react";

interface HeaderProps {
  isAdminMode: boolean;
  setIsAdminMode: (mode: boolean) => void;
  onScrollToSection: (id: string) => void;
}

export default function Header({ isAdminMode, setIsAdminMode, onScrollToSection }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand logo */}
        <div 
          onClick={() => {
            setIsAdminMode(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }} 
          className="flex items-center gap-2 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-slate-900 to-indigo-800 flex items-center justify-center text-white shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform duration-200">
            <HeartPulse className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-sans font-bold text-lg tracking-tight text-slate-950">
                골든케어 안심24
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium font-sans">질병 및 사고 대처 가이드</p>
          </div>
        </div>

        {/* Navigation for desktop */}
        {!isAdminMode ? (
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <button 
              onClick={() => onScrollToSection("hero")} 
              className="hover:text-indigo-600 transition-colors pointer-events-auto cursor-pointer"
            >
              홈
            </button>
            <button 
              onClick={() => onScrollToSection("checklists")} 
              className="hover:text-indigo-600 transition-colors pointer-events-auto cursor-pointer"
            >
              상황별 체크리스트
            </button>
            <button 
              onClick={() => onScrollToSection("consultation-form")} 
              className="hover:text-indigo-600 transition-colors pointer-events-auto cursor-pointer"
            >
              무료 상담 신청
            </button>
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
            <Database className="w-3.5 h-3.5" />
            <span>실시간 오프라인 CRM DB 수집 시스템 운영 중</span>
          </div>
        )}

        {/* Administration Mode Switch */}
        {isAdminMode && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setIsAdminMode(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              id="admin-mode-toggle"
              className="flex items-center gap-1.5 px-3 py-2 sm:px-4 rounded-full text-xs font-semibold cursor-pointer border shadow-xs transition-all bg-slate-900 border-slate-900 text-white hover:bg-slate-800"
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              <span>랜딩페이지 보기</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
