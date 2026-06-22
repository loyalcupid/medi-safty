import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import ChecklistSection from "./components/ChecklistSection";
import CTASection from "./components/CTASection";
import RegistrationForm from "./components/RegistrationForm";
import AdminCRM from "./components/AdminCRM";
import AdminLogin from "./components/AdminLogin";
import Footer from "./components/Footer";
import { saveLead, addTrackedEvent } from "./utils/crm";
import { Phone, ArrowUp, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isCrmAuthenticated, setIsCrmAuthenticated] = useState(false);
  
  // Category mapping bridge state
  const [preSelectedCategories, setPreSelectedCategories] = useState<string[]>([]);
  const [preMemo, setPreMemo] = useState<string>("");

  // Floating sticky CTA display state for mobile scrolling
  const [showStickyCta, setShowStickyCta] = useState(false);

  // Back to top scroll state
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    if (!isAdminMode) {
      setIsCrmAuthenticated(false);
    }
  }, [isAdminMode]);

  useEffect(() => {
    // Add page view log on startup
    addTrackedEvent("page_view", "Landing Layout", "사용자가 랜딩페이지 메인 화면에 진입하였습니다.");

    const handleScroll = () => {
      if (window.scrollY > 600) {
        setShowStickyCta(true);
      } else {
        setShowStickyCta(false);
      }

      if (window.scrollY > 1000) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Category selection scroll mechanism (Section 11-3)
  const handleSelectCategoryAndScroll = (categories: string[], autoMemo: string) => {
    setPreSelectedCategories(categories);
    setPreMemo(autoMemo);

    // Dynamic scroll smooth
    const element = document.getElementById("consultation-form");
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  };

  const handleClearPreSelection = () => {
    setPreSelectedCategories([]);
    setPreMemo("");
  };

  const handleScrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      addTrackedEvent("navbar_scroll_click", id, `네비게이션 클릭: ${id} 영역으로 화면 이동.`);
    }
  };

  // 서버 가동 중: 서버 DB에 저장 (PC/모바일 공유)
  // 서버 불가 시: localStorage 대기 큐에 저장 → 관리자 접속 시 자동 업로드
  const handleFormSubmitSuccess = async (leadData: any) => {
    try {
      await saveLead(leadData);
    } catch (e) {
      console.error("Lead save failed:", e);
    }
  };

  const handleOpenAdminConsole = () => {
    setIsAdminMode(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    addTrackedEvent("admin_console_access", "Main Header / Footer Link", "관리자가 CRM 대시보드 화면으로 전환하였습니다.");
  };

  return (
    <div className="min-h-screen bg-white text-slate-850 flex flex-col antialiased">
      {/* Header and Branding navigation */}
      <Header 
        isAdminMode={isAdminMode} 
        setIsAdminMode={setIsAdminMode} 
        onScrollToSection={handleScrollToSection} 
      />

      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {!isAdminMode ? (
            // Landing Page View
            <motion.div
              key="landing-page"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Section 1: Hero Cover section */}
              <Hero onScrollToSection={handleScrollToSection} />

              {/* Section 2: Cards and accordions checklists */}
              <ChecklistSection onSelectCategoryAndScroll={handleSelectCategoryAndScroll} />

              {/* Section 3: Mid CTA reassurance banner */}
              <CTASection onScrollToSection={handleScrollToSection} />

              {/* Section 4: Registration form section */}
              <RegistrationForm 
                preSelectedCategories={preSelectedCategories}
                preMemo={preMemo}
                onClearPreSelection={handleClearPreSelection}
                onSubmitSuccess={handleFormSubmitSuccess}
              />
            </motion.div>
          ) : (
            // Back-office CRM Management Panel
            <motion.div
              key="admin-page"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {isCrmAuthenticated ? (
                <AdminCRM />
              ) : (
                <AdminLogin 
                  onLoginSuccess={() => setIsCrmAuthenticated(true)}
                  onCancel={() => setIsAdminMode(false)}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER & Notices */}
      <Footer 
        onScrollToSection={handleScrollToSection} 
        onOpenAdmin={handleOpenAdminConsole} 
      />

      {/* Floating Elements block */}
      {!isAdminMode && (
        <>
          {/* Regular Back to top button */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className={`fixed right-5 z-40 p-3 rounded-full bg-slate-900 text-white shadow-xl hover:bg-indigo-600 transition-all duration-300 focus:outline-none cursor-pointer ${
              showBackToTop ? "bottom-6 opacity-100 scale-100" : "bottom-6 opacity-0 scale-90 pointer-events-none"
            }`}
          >
            <ArrowUp className="w-4 h-4 text-emerald-400" />
          </button>
        </>
      )}
    </div>
  );
}
