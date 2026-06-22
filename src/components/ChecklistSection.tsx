import React, { useState } from "react";
import { checklistsData } from "../data/checklists";
import { ChecklistSectionData, ChecklistItem } from "../types";
import { addTrackedEvent } from "../utils/crm";
import { 
  HeartHandshake, 
  ShieldAlert, 
  Activity, 
  Stethoscope, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  CheckSquare2, 
  Square, 
  AlertTriangle, 
  CheckCircle, 
  ShieldQuestion,
  HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChecklistSectionProps {
  onSelectCategoryAndScroll: (categories: string[], autoMemo: string) => void;
}

// Icon mapper helper
const getSectionIcon = (iconName: string) => {
  switch (iconName) {
    case "HeartHandshake": return <HeartHandshake className="w-5 h-5" />;
    case "ShieldAlert": return <ShieldAlert className="w-5 h-5" />;
    case "Activity": return <Activity className="w-5 h-5" />;
    case "Stethoscope": return <Stethoscope className="w-5 h-5" />;
    case "Sparkles": return <Sparkles className="w-5 h-5" />;
    default: return <HelpCircle className="w-5 h-5" />;
  }
};

export default function ChecklistSection({ onSelectCategoryAndScroll }: ChecklistSectionProps) {
  // Expanded maps for accordions
  const [expandedCard, setExpandedCard] = useState<string | null>(null); // default all closed
  
  // Subcase tab selection for cancer section ("case1" or "case2")
  const [cancerSubCase, setCancerSubCase] = useState<"case1" | "case2">("case1");

  // Accordion toggle handler
  const handleToggleCard = (cardId: string, title: string) => {
    if (expandedCard === cardId) {
      setExpandedCard(null);
      addTrackedEvent("accordion_close", cardId, `[${title}] 대비 카드를 닫았습니다.`);
    } else {
      setExpandedCard(cardId);
      addTrackedEvent("accordion_open", cardId, `[${title}] 대비 카드를 열어 리스트를 확인 중입니다.`);
    }
  };

  // Trigger when a user clicks a CTA on a card
  const handleCtaClick = (card: ChecklistSectionData) => {
    let finalCategories = [...card.categories];
    let customMemoPlaceholder = "";

    // Form memo custom placeholders matching Section 10-3
    if (card.id === "care") {
      customMemoPlaceholder = "부모님 간병비가 갑자기 필요한 상황을 철저하게 진단받고 싶습니다.";
    } else if (card.id === "cancer") {
      if (cancerSubCase === "case1") {
        customMemoPlaceholder = "암 가족력이 대두되어, 암보험 보장 진단비 내역이 넉넉한지 점검하고 싶습니다.";
        finalCategories = ["암 대비"];
      } else {
        customMemoPlaceholder = "이미 암 판정을 받았습니다. 산정특례 보장 범위와 유입 청구 서류에 지도를 구합니다.";
        finalCategories = ["암 대비", "기타 상담"];
      }
    } else if (card.id === "injury") {
      customMemoPlaceholder = "낙상 및 골절 타박상 치료 이후 받아낼 수 있는 실손 및 후유장해 청구 가능성을 확인하고 싶습니다.";
    } else if (card.id === "health") {
      customMemoPlaceholder = "건강검진 진행 전 어떤 보강을 거쳐 진단을 예약하는 것이 실용적인지 검진 연계 상담을 신청합니다.";
    } else if (card.id === "retirement") {
      customMemoPlaceholder = "노후의 고정 생활 의료비 and 간병비 포함해, 국민연금 연동 안심 인컴 대안을 세부 확인하고 싶습니다.";
    }

    // Add track log
    addTrackedEvent(
      `checklist_click_${card.id}`,
      finalCategories.join(", "),
      `[${card.title}] 카드의 상담 신청 버튼을 클릭해 폼으로 스크롤 이동합니다.`
    );
    addTrackedEvent("cta_click_detail", "Hero/Card CTA", `자동 세팅: [${finalCategories.join(", ")}] 카테고리 설정 완료.`);

    onSelectCategoryAndScroll(finalCategories, customMemoPlaceholder);
  };

  return (
    <section id="checklists" className="py-20 bg-slate-50/70 border-y border-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">
            STEP 1. 자가진단 검증하기
          </span>
          <h2 className="text-2xl sm:text-3.5xl font-sans font-bold text-slate-900 mt-3 tracking-tight">
            상황별 대응 체크리스트를<br />확인해보세요
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-slate-500 font-medium font-sans leading-relaxed">
            아래 항목 중 지금 걱정되는 비상 상황을 선택하시면,<br />
            당황하지 않고 꼭 확인해야 할 <span className="text-indigo-700 font-semibold underline underline-offset-4">핵심 체크리스트</span>를 살펴볼 수 있습니다.
          </p>
        </div>

        {/* Checklists Cards Accordions Stack */}
        <div className="space-y-5">
          {checklistsData.map((card) => {
            const isOpened = expandedCard === card.id;
            
            // Calculate how many checked items
            let activeItems: ChecklistItem[] = [];

            if (card.isMultiCase) {
              const nested = card.items as { case1: ChecklistItem[]; case2: ChecklistItem[] };
              activeItems = cancerSubCase === "case1" ? nested.case1 : nested.case2;
            } else {
              activeItems = card.items as ChecklistItem[];
            }

            return (
              <div 
                key={card.id}
                className={`bg-white rounded-2xl border transition-all duration-300 ${
                  isOpened 
                    ? "border-indigo-600 shadow-xl shadow-indigo-100/30 ring-1 ring-indigo-600/50" 
                    : "border-indigo-600/35 hover:border-indigo-600 shadow-xs"
                }`}
              >
                {/* Card Header (Accordion Button) */}
                <button
                  onClick={() => handleToggleCard(card.id, card.title)}
                  className="w-full flex items-center justify-between p-5 sm:p-6 text-left focus:outline-none cursor-pointer pointer-events-auto"
                >
                  <div className="flex items-center gap-4 pr-4">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isOpened ? "bg-indigo-600 text-white shadow-md shadow-indigo-200" : "bg-slate-100 text-slate-700"
                    }`}>
                      {getSectionIcon(card.icon)}
                    </div>
                    <div>
                      <h3 className="font-sans font-bold text-base sm:text-lg text-slate-900 leading-snug group-hover:text-indigo-600">
                        {card.title}
                      </h3>
                      <p className="text-xs text-slate-400 font-medium mt-1 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <div className={`w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center bg-transparent transition-transform duration-300 ${
                      isOpened ? "rotate-180 border-indigo-200 bg-indigo-50 text-indigo-700" : "text-slate-450"
                    }`}>
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </button>

                {/* Card Expandable Body */}
                <AnimatePresence>
                  {isOpened && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden border-t border-slate-100"
                    >
                      <div className="p-5 sm:p-6 bg-slate-50/50">
                        
                        {/* If is Cancer (MultiCase selector Sub tabs) */}
                        {card.isMultiCase && (
                          <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-xl mb-5 border border-slate-200/50">
                            <button
                              onClick={() => {
                                setCancerSubCase("case1");
                                addTrackedEvent("tab_click", "암 대비_Case1", "불안 대비 체크리스트로 전환했습니다.");
                              }}
                              className={`py-2.5 px-3 rounded-lg text-xs font-bold text-center transition-all cursor-pointer ${
                                cancerSubCase === "case1"
                                  ? "bg-white text-indigo-950 shadow-xs border border-slate-200/50 font-extrabold"
                                  : "text-slate-500 hover:text-slate-800"
                              }`}
                            >
                              불안 대비 (자가 자산 진단)
                            </button>
                            <button
                              onClick={() => {
                                setCancerSubCase("case2");
                                addTrackedEvent("tab_click", "암 대비_Case2", "진단 후 실질 서류 체크리스트로 전환했습니다.");
                              }}
                              className={`py-2.5 px-3 rounded-lg text-xs font-bold text-center transition-all cursor-pointer ${
                                cancerSubCase === "case2"
                                  ? "bg-white text-indigo-950 shadow-xs border border-slate-200/50 font-extrabold"
                                  : "text-slate-500 hover:text-slate-800"
                              }`}
                            >
                              진단을 이미 받았다면 (청구 서류 및 사후)
                            </button>
                          </div>
                        )}

                        {/* Checklist Checkboxes Loop */}
                        <div className="space-y-2.5">
                          {activeItems.map((item, index) => {
                            return (
                              <div
                                key={item.id}
                                className="flex items-start gap-3 p-3.5 rounded-xl border bg-white border-slate-200 text-slate-700"
                              >
                                <div className="mt-0.5 text-indigo-600 shrink-0 select-none">
                                  <CheckSquare2 className="w-4.5 h-4.5 text-indigo-600" />
                                </div>
                                <div className="text-xs sm:text-sm font-medium leading-normal flex-1 font-sans text-slate-800">
                                  <span className="text-indigo-600 font-extrabold mr-1">{index + 1}.</span> {item.text}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Card Sub CTA button */}
                        <div className="mt-6 pt-5 border-t border-slate-150 flex justify-end">
                          <button
                            onClick={() => handleCtaClick(card)}
                            className="w-full sm:w-auto px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-1.5 pointer-events-auto cursor-pointer font-sans"
                          >
                            <span>{card.ctaText}</span>
                            <CheckCircle className="w-4 h-4 text-emerald-300" />
                          </button>
                        </div>

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
