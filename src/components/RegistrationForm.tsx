import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ShieldCheck, Phone, User, Check, Calendar, AlertCircle, Sparkles, Send, CheckCircle2 } from "lucide-react";
import { addTrackedEvent, getUTMParams, detectDeviceType } from "../utils/crm";

interface RegistrationFormProps {
  preSelectedCategories: string[];
  preMemo: string;
  onClearPreSelection: () => void;
  onSubmitSuccess: (lead: any) => void;
}

const CATEGORY_OPTIONS = [
  "간병 준비",
  "암 대비",
  "암 진단 후 대응",
  "상해 사고 보상",
  "건강검진 상담",
  "노후 준비",
  "기타 상담"
];

const AGE_GROUPS = [
  "선택 안함",
  "20대",
  "30대",
  "40대",
  "50대",
  "60대",
  "70대 이상"
];

const PREFERRED_TIMES = [
  "상관없음",
  "오전시간",
  "오후시간",
  "저녁시간",
  "주말/공휴일"
];

export default function RegistrationForm({
  preSelectedCategories,
  preMemo,
  onClearPreSelection,
  onSubmitSuccess
}: RegistrationFormProps) {
  // Input fields state
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [ageGroup, setAgeGroup] = useState("선택 안함");
  const [preferredTime, setPreferredTime] = useState("상관없음");
  const [memo, setMemo] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [privacyAgreed, setPrivacyAgreed] = useState(false);

  // Errors state
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitSuccessful, setIsSubmitSuccessful] = useState(false);
  const [submittedLeadInfo, setSubmittedLeadInfo] = useState<any>(null);

  // Synchronize preSelected categories from checklist buttons
  useEffect(() => {
    if (preSelectedCategories && preSelectedCategories.length > 0) {
      setSelectedCategories(preSelectedCategories);
    }
  }, [preSelectedCategories]);

  // Synchronize story memo
  useEffect(() => {
    if (preMemo) {
      setMemo(preMemo);
    }
  }, [preMemo]);

  // Handle phone number hyphen formatting
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/[^0-9]/g, "");
    let formatted = rawVal;
    if (rawVal.length >= 4 && rawVal.length <= 7) {
      formatted = `${rawVal.slice(0, 3)}-${rawVal.slice(3)}`;
    } else if (rawVal.length >= 8) {
      formatted = `${rawVal.slice(0, 3)}-${rawVal.slice(3, 7)}-${rawVal.slice(7, 11)}`;
    }
    setPhoneNumber(formatted);
    // Realtime clear phone error
    if (errors.phoneNumber) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy.phoneNumber;
        return copy;
      });
    }
  };

  // Category toggle handler
  const handleToggleCategory = (category: string) => {
    let updated: string[];
    if (selectedCategories.includes(category)) {
      updated = selectedCategories.filter(c => c !== category);
    } else {
      updated = [...selectedCategories, category];
    }
    setSelectedCategories(updated);
    addTrackedEvent("form_category_toggle", category, `관심 주제 선택 변경: [${updated.join(", ")}]`);

    if (errors.categories) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy.categories;
        return copy;
      });
    }
    // Clear parent trigger states to allow manual customizations
    onClearPreSelection();
  };

  // Form Validation and submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addTrackedEvent("form_submit_attempt", "Submit Button", "사용자가 무료 상담 신청 버튼을 클릭했습니다.");

    const newErrors: { [key: string]: string } = {};

    // 1. Name Check
    if (!name.trim()) {
      newErrors.name = "이름을 정확하게 입력해 주세요.";
    } else if (name.trim().length < 2) {
      newErrors.name = "이름은 최소 2글자 이상이어야 합니다.";
    }

    // 2. Phone Check
    const phoneClean = phoneNumber.replace(/[^0-9]/g, "");
    if (!phoneNumber) {
      newErrors.phoneNumber = "연락처를 입력해 주세요.";
    } else if (phoneClean.length < 10 || phoneClean.length > 11) {
      newErrors.phoneNumber = "올바른 휴대폰 번호 형식을 입력해 주세요 (숫자 10~11자리).";
    }

    // 3. Categories Selection Check
    if (selectedCategories.length === 0) {
      newErrors.categories = "최소 한 가지 이상의 관심 상담 주제를 선택해 주세요.";
    }

    // 4. Privacy terms check
    if (!privacyAgreed) {
      newErrors.privacy = "개인정보 수집 및 이용 동의가 완료되어야 신청이 수수됩니다.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      addTrackedEvent("form_validation_fail", "Validation Engine", `제출 거부됨: ${Object.keys(newErrors).join(", ")}`);
      // Scroll to first error
      const firstErr = Object.keys(newErrors)[0];
      const el = document.getElementById(`form-err-${firstErr}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    // Capture UTM parameters
    const utm = getUTMParams();

    // Success submissions
    const submissionData = {
      name: name.trim(),
      phoneNumber,
      categories: selectedCategories,
      ageGroup,
      preferredTime,
      memo: memo.trim(),
      privacyAgreed,
      utmSource: utm.source || "organic",
      utmMedium: utm.medium || "untracked",
      utmCampaign: utm.campaign || "landing_direct",
      clickedCategories: selectedCategories,
      deviceType: detectDeviceType()
    };

    setIsSubmitSuccessful(true);
    setSubmittedLeadInfo(submissionData);
    setErrors({});

    // Notify parent component to write to localStorage DB
    onSubmitSuccess(submissionData);

    // Smoothly scroll the view to the top of the registration section so that the user immediately sees the success screen
    setTimeout(() => {
      const el = document.getElementById("consultation-form");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 50);

    addTrackedEvent(
      "form_submit_success", 
      name.trim(), 
      `신규 DB 등록 완료: ${name.trim()} (${phoneNumber}) / 주제: ${selectedCategories.join(", ")}`
    );
  };

  // Reset form to receive another entry
  const handleResetForm = () => {
    setName("");
    setPhoneNumber("");
    setAgeGroup("선택 안함");
    setPreferredTime("상관 없음");
    setMemo("");
    setSelectedCategories([]);
    setPrivacyAgreed(false);
    setIsSubmitSuccessful(false);
    setSubmittedLeadInfo(null);
    onClearPreSelection();
    addTrackedEvent("form_new_start", "System Action", "신규 신청서 작성을 위해 폼을 초기화하였습니다.");
  };

  return (
    <section id="consultation-form" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-full uppercase tracking-wider">
            STEP 2. 전문가 무료 상담 신청
          </span>
          <h2 className="text-2xl sm:text-3.5xl font-sans font-bold text-slate-900 mt-3 tracking-tight">
            상담 신청하기
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-slate-500 font-medium">
            아래에 간단한 정보를 남겨주시면 전문 담당자를 연결해드립니다.
          </p>
        </div>

        {/* Centered Form Panel Layout */}
        <div className="max-w-3xl mx-auto">
          
          {/* Main Form Panel */}
          <div className="bg-slate-50/60 rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
            
            {isSubmitSuccessful ? (
              <motion.div 
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="text-center py-16 px-6 sm:py-20 bg-white rounded-3xl border border-slate-100 shadow-xl/10 max-w-xl mx-auto"
              >
                
                {/* Perfect Pastel Green Icon Container matching the attached mock */}
                <div className="w-24 h-24 bg-[#e6fbf3] rounded-full flex items-center justify-center mx-auto mb-8 shadow-xs border border-emerald-50/50">
                  <div className="w-13 h-13 bg-white rounded-full flex items-center justify-center shadow-sm border border-emerald-100/30">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" strokeWidth={2.5} />
                  </div>
                </div>
                
                <h3 className="text-2xl sm:text-[27px] font-sans font-extrabold text-[#0f172a] tracking-tight mb-4">
                  상담신청이 접수되었습니다
                </h3>
                
                <p className="text-slate-500 font-medium text-sm sm:text-[15px] leading-relaxed max-w-xs mx-auto text-center font-sans tracking-tight whitespace-pre-line">
                  빠르고 친절하게 맞춤 안내 연락을 드리겠습니다.
                </p>

                <div className="mt-10 flex justify-center">
                  <button
                    onClick={handleResetForm}
                    className="px-8 py-3.5 bg-[#030712] hover:bg-slate-900 text-white text-xs sm:text-[14px] font-bold rounded-2xl cursor-pointer shadow-md hover:shadow-lg transition-all flex items-center justify-center pointer-events-auto filter drop-shadow-md hover:drop-shadow-lg"
                  >
                    새로운 상담 신청하기
                  </button>
                </div>
              </motion.div>
            ) : (
              // Actual Form inputs
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* 1. Name & Error */}
                <div id="form-err-name">
                  <label htmlFor="user-name" className="block text-xs sm:text-sm font-bold text-slate-800 ml-0.5 mb-1.5 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>성함 <b className="text-red-500">*</b></span>
                  </label>
                  <input
                    type="text"
                    id="user-name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) {
                        setErrors(prev => {
                          const copy = { ...prev };
                          delete copy.name;
                          return copy;
                        });
                      }
                    }}
                    placeholder="성함을 입력해 주세요 (예: 김철수)"
                    className={`w-full bg-white text-slate-900 text-sm font-medium px-4 py-3.5 rounded-xl border focus:outline-none focus:ring-1 transition-all ${
                      errors.name 
                        ? "border-red-400 focus:ring-red-400 focus:border-red-400 bg-red-50/10" 
                        : "border-slate-300 focus:ring-indigo-600 focus:border-indigo-600 focus:bg-white"
                    }`}
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-500 font-semibold flex items-center gap-1 animate-pulse">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                {/* 2. Contact Phone & Error */}
                <div id="form-err-phoneNumber">
                  <label htmlFor="user-phone" className="block text-xs sm:text-sm font-bold text-slate-800 ml-0.5 mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>휴대폰 번호 <b className="text-red-500">*</b></span>
                  </label>
                  <input
                    type="tel"
                    id="user-phone"
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    inputMode="tel"
                    maxLength={13}
                    placeholder="휴대폰 번호 11자리를 입력해 주세요 (예: 010-1234-5678)"
                    className={`w-full bg-white text-slate-900 text-sm font-medium px-4 py-3.5 rounded-xl border focus:outline-none focus:ring-1 transition-all ${
                      errors.phoneNumber 
                        ? "border-red-400 focus:ring-red-400 focus:border-red-400 bg-red-50/10" 
                        : "border-slate-300 focus:ring-indigo-600 focus:border-indigo-600"
                    }`}
                  />
                  {errors.phoneNumber && (
                    <p className="mt-1.5 text-xs text-red-500 font-semibold flex items-center gap-1 animate-pulse">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.phoneNumber}</span>
                    </p>
                  )}
                </div>

                {/* 3. Interest Categories Selection Checkboxes */}
                <div id="form-err-categories">
                  <span className="block text-xs sm:text-sm font-bold text-slate-800 ml-0.5 mb-1.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                    <span>관심 주제 선택 <b className="text-red-500">* (중복 선택 가능)</b></span>
                  </span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORY_OPTIONS.map((cat) => {
                      const isSelected = selectedCategories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => handleToggleCategory(cat)}
                          className={`py-3 px-3 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer text-center transition-all ${
                            isSelected 
                              ? "bg-indigo-600 border-indigo-600 text-white font-extrabold shadow-sm" 
                              : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 font-semibold"
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                  
                  {errors.categories && (
                    <p className="mt-1.5 text-xs text-red-500 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.categories}</span>
                    </p>
                  )}
                </div>

                {/* 4. Split Two column selector - Age and Preferred Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Age selector (Optional) */}
                  <div>
                    <label htmlFor="user-age" className="block text-xs font-bold text-slate-800 ml-0.5 mb-1.5">
                      연령대 <span className="text-slate-400 font-normal">(선택)</span>
                    </label>
                    <select
                      id="user-age"
                      value={ageGroup}
                      onChange={(e) => {
                        setAgeGroup(e.target.value);
                        addTrackedEvent("form_age_select", e.target.value, `연령대 옵션 조율: ${e.target.value}`);
                      }}
                      className="w-full bg-white text-slate-900 text-xs sm:text-sm font-medium px-3.5 py-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 leading-tight"
                    >
                      {AGE_GROUPS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>

                  {/* Preferred calling time */}
                  <div>
                    <label htmlFor="user-time" className="block text-xs font-bold text-slate-800 ml-0.5 mb-1.5">
                      상담 희망 시간 <span className="text-slate-400 font-normal">(선택)</span>
                    </label>
                    <select
                      id="user-time"
                      value={preferredTime}
                      onChange={(e) => {
                        setPreferredTime(e.target.value);
                        addTrackedEvent("form_time_select", e.target.value, `희망상담시간대 설정: ${e.target.value}`);
                      }}
                      className="w-full bg-white text-slate-900 text-xs sm:text-sm font-medium px-3.5 py-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 leading-tight"
                    >
                      {PREFERRED_TIMES.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                </div>

                {/* 5. Custom Memorandum Placeholder */}
                <div>
                  <label htmlFor="user-memo" className="block text-xs sm:text-sm font-bold text-slate-800 ml-0.5 mb-1.5">
                    현재 상황 간단 메모 <span className="text-slate-400 font-normal">(선택)</span>
                  </label>
                  <textarea
                    id="user-memo"
                    rows={3}
                    value={memo}
                    onChange={(e) => setMemo(e.target.value)}
                    placeholder="예시: 부모님 간병비가 많이 걱정됩니다. / 암보험 보장이 충분한지 점검하고 싶습니다. / 최근 낙상으로 다쳤는데 보상이 적용되는지 궁금합니다."
                    className="w-full bg-white text-slate-900 text-xs sm:text-sm font-medium px-4 py-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 leading-relaxed resize-none"
                  ></textarea>
                </div>

                {/* 6. Required Privacy Clause Block (Section 10-4) */}
                <div id="form-err-privacy" className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="user-privacy-agree"
                      checked={privacyAgreed}
                      onChange={(e) => {
                        setPrivacyAgreed(e.target.checked);
                        if (errors.privacy && e.target.checked) {
                          setErrors(prev => {
                            const copy = { ...prev };
                            delete copy.privacy;
                            return copy;
                          });
                        }
                        addTrackedEvent("privacy_agreement_click", e.target.checked ? "Agreed" : "Disagreed", `개인정보 동의 변경: ${e.target.checked ? "동의완료" : "해제완료"}`);
                      }}
                      className="mt-1 w-4.5 h-4.5 rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer accent-indigo-600"
                    />
                    <label htmlFor="user-privacy-agree" className="text-xs sm:text-sm font-bold text-slate-850 cursor-pointer select-none">
                      개인정보 수집 및 이용에 동의합니다. <span className="text-red-500">(필수)</span>
                    </label>
                  </div>
                  
                  <div className="text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-lg leading-normal font-sans">
                    상담 신청을 위해 고객님의 이름, 연락처, 관심 상담 주제, 상담 내용을 수집하며, 수집된 정보는 상담 안내, 포트폴리오 전달 및 고객 응대 목적으로만 한시적으로 소중히 활용됩니다. 동의를 거부하실 수 있으나, 동의하지 않으실 경우 서비스 이용이 불가능합니다.
                  </div>
                  {errors.privacy && (
                    <p className="mt-1 text-xs text-red-500 font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.privacy}</span>
                    </p>
                  )}
                </div>

                {/* Submit Action Button */}
                <button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-sans font-bold text-base py-4 rounded-xl cursor-pointer shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 pointer-events-auto shadow-indigo-200"
                >
                  <span>무료 상담 신청하기</span>
                </button>

              </form>
            )}

          </div>

        </div>
      </div>
    </section>
  );
}
