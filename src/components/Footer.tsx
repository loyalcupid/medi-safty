import React from "react";
import { ShieldCheck, HeartPulse, Mail } from "lucide-react";

interface FooterProps {
  onScrollToSection: (id: string) => void;
  onOpenAdmin: () => void;
}

export default function Footer({ onScrollToSection, onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-12 font-sans text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Upper footer columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-850">
          
          {/* Company Brief */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <HeartPulse className="w-4 h-4 text-emerald-400" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-white font-sans">
                골든케어 안심24
              </span>
            </div>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-white font-bold text-xs">바로가기</h4>
            <ul className="space-y-2 text-[11px] font-medium">
              <li>
                <button onClick={() => onScrollToSection("hero")} className="hover:text-white transition-colors cursor-pointer text-left focus:outline-none">
                  홈으로 이동
                </button>
              </li>
              <li>
                <button onClick={() => onScrollToSection("checklists")} className="hover:text-white transition-colors cursor-pointer text-left focus:outline-none">
                  자가진단 체크리스트
                </button>
              </li>
              <li>
                <button onClick={() => onScrollToSection("consultation-form")} className="hover:text-white transition-colors cursor-pointer text-left focus:outline-none">
                  무료 안심상담 신청
                </button>
              </li>
              <li>
                <button onClick={onOpenAdmin} className="text-indigo-400 font-semibold hover:text-white transition-colors cursor-pointer text-left focus:outline-none">
                  관리인 CRM 대시보드 진입
                </button>
              </li>
            </ul>
          </div>

          {/* Client support & metadata */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-white font-bold text-xs">(주)뱅크다이어리</h4>
            <div className="space-y-2.5 text-[11px] leading-relaxed text-slate-450 font-sans">
              <p>파트너사: <b>인카금융서비스 파트너스총괄</b></p>
              <div className="flex items-center gap-1.5 text-slate-400 hover:text-slate-200">
                <Mail className="w-3.5 h-3.5 text-slate-500" />
                <a href="mailto:cs@bankdiary.net" className="underline">cs@bankdiary.net</a>
              </div>
              <p>문의대응 : 평일 오전 9시 ~ 오후6시</p>
            </div>
          </div>

        </div>



        {/* Footer bottom bar */}
        <div className="pt-6 mt-6 border-t border-slate-850 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
          <p>© 2026 골든케어 안심24. All rights reserved. Powered by BankDiary Security Counseling.</p>
          <div className="flex gap-4">
            <span className="hover:text-slate-350 cursor-pointer">개인정보 처리방침</span>
            <span>|</span>
            <span className="hover:text-slate-350 cursor-pointer" onClick={onOpenAdmin}>관리 운영용 (CRM)</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
