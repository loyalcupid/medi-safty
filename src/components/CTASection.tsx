import React from "react";
import { Sparkles, HelpCircle, ArrowRight } from "lucide-react";
import { addTrackedEvent } from "../utils/crm";

interface CTASectionProps {
  onScrollToSection: (id: string) => void;
}

export default function CTASection({ onScrollToSection }: CTASectionProps) {
  const handleClick = () => {
    addTrackedEvent("cta_click_detail", "Mid CTA Section", "중간 상담 유도 배너 '상세하게 더 알아보기'를 클릭했습니다.");
    onScrollToSection("consultation-form");
  };

  return (
    <section id="cta-banner" className="relative py-20 bg-slate-900 overflow-hidden text-center">
      {/* Decorative vectors */}
      <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:20px_20px] opacity-40"></div>
      <div className="absolute -top-24 right-1/4 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl"></div>
      <div className="absolute -bottom-24 left-1/4 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl"></div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 z-10">
        
        {/* Support indicator */}
        <div className="inline-flex items-center gap-1 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full text-xs font-semibold text-indigo-300 mb-6 font-sans">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-spin" style={{ animationDuration: "3s" }} />
          <span>나와 내 가족을 지키는 올바른 선택</span>
        </div>

        {/* Title */}
        <h2 className="text-xl sm:text-3xl font-sans font-extrabold text-white tracking-tight leading-snug">
          체크리스트를 보면서 걱정되는 부분이<br />있으셨나요?
        </h2>

        {/* Paragraphs */}
        <p className="mt-5 text-sm sm:text-base text-slate-300 font-medium max-w-2xl mx-auto font-sans leading-relaxed">
          갑작스러운 질병, 사고, 간병, 암 진단, 건강검진, 노후 준비는<br className="hidden sm:inline" /> 
          개인의 보장 내용과 연령, 가족력 등에 따라 대처법이 다르고 혼자 판단하기 어려운 영역입니다.
        </p>

        <p className="mt-4.5 text-base sm:text-lg text-emerald-400 font-bold font-sans max-w-2xl mx-auto leading-relaxed">
          실제의 구체적인 사안별로 더 상세한 설명을 듣고 싶으시다면 무료 상담을 신청해보세요.
        </p>

        {/* Main interactive big button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={handleClick}
            className="w-full sm:w-auto px-10 py-5 bg-gradient-to-r from-indigo-600 to-indigo-505 bg-indigo-600 hover:from-indigo-500 hover:to-indigo-600 text-white font-sans font-bold text-base rounded-xl cursor-pointer shadow-lg shadow-indigo-900/40 hover:shadow-xl hover:shadow-indigo-500/20 transition-all flex items-center justify-center gap-3 group pointer-events-auto"
          >
            <span>간편 무료 상담신청 이동하기</span>
            <ArrowRight className="w-4.5 h-4.5 text-emerald-400 group-hover:translate-x-1.5 transition-transform" />
          </button>
        </div>

      </div>
    </section>
  );
}
