import React from "react";
import { ArrowDown, AlertCircle, HeartHandshake, ShieldAlert, Sparkles, Stethoscope, CheckCircle } from "lucide-react";
import { motion } from "motion/react";

interface HeroProps {
  onScrollToSection: (id: string) => void;
}

export default function Hero({ onScrollToSection }: HeroProps) {
  return (
    <section id="hero" className="relative min-h-[85vh] flex items-center bg-gradient-to-b from-indigo-50/70 via-slate-50 to-white pt-10 pb-16 overflow-hidden">
      {/* Decorative background grid and blurs */}
      <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-70"></div>
      
      <div className="absolute top-24 -left-36 w-96 h-96 rounded-full bg-emerald-200/30 blur-3xl"></div>
      <div className="absolute top-1/2 -right-36 w-[450px] h-[450px] rounded-full bg-indigo-200/20 blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col items-center justify-center text-center max-w-4xl mx-auto">
          {/* Main Copy Area */}
          <div className="flex flex-col justify-center text-center items-center z-10">
            {/* Trusted Tagline */}
            <motion.div 
              initial={{ opacity: 0, y: -15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-1.5 bg-indigo-100/70 border border-indigo-200/80 px-3 py-1 rounded-full text-xs font-semibold text-indigo-950 mb-6 shadow-xs"
            >
              <AlertCircle className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
              <span>미루면 늦어지는 인생 비상시 자가대응 요령</span>
            </motion.div>

            {/* Main Title */}
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-sans font-extrabold tracking-tight text-slate-900 leading-tight md:leading-tight lg:leading-tight"
            >
              갑작스러운 질병이나 사고,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-900 via-indigo-700 to-emerald-600">
                우리 가족은<br />
                준비되어 있을까요?
              </span>
            </motion.h1>

            {/* Sub Copy */}
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-6 text-base sm:text-lg text-slate-600 font-normal leading-relaxed max-w-2xl mx-auto font-sans"
            >
              간병, 암, 상해, 건강검진, 노후 준비까지 일어날 수 있는 사안별 대응 체크리스트를 확인하고 필요한 준비 상태를 지금 간편하게 점검해보세요.
            </motion.p>
            

          </div>
        </div>
      </div>
    </section>
  );
}
