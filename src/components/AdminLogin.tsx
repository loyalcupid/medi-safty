import React, { useState } from "react";
import { Lock, Eye, EyeOff, ShieldCheck, X } from "lucide-react";
import { motion } from "motion/react";

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onCancel: () => void;
}

export default function AdminLogin({ onLoginSuccess, onCancel }: AdminLoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Read stored password from localStorage or default to "bank1234"
    const storedPassword = localStorage.getItem("crm_admin_password") || "bank1234";

    if (username !== "bankme") {
      setError("올바르지 않은 사용자 아이디입니다.");
      return;
    }

    if (password !== storedPassword) {
      setError("비밀번호가 일치하지 않습니다.");
      return;
    }

    // Success
    onLoginSuccess();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-55">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative"
      >
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors p-1 rounded-full hover:bg-slate-800"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-indigo-950 border border-indigo-800 rounded-xl flex items-center justify-center mx-auto text-indigo-400 mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">관리자 CRM 로그인</h2>
          <p className="text-xs text-slate-450 mt-1.5 leading-relaxed">
            수집된 상담 DB 조회를 위한 관리인 인증 단계입니다.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
              사용자 ID
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="아이디를 입력하세요 (기본: bankme)"
              className="w-full bg-slate-950 border border-slate-850/80 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-medium placeholder:text-slate-600"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-400 mb-1.5 uppercase tracking-wider">
              비밀번호
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호를 입력하세요"
                className="w-full bg-slate-950 border border-slate-850/80 rounded-xl pl-4 pr-11 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 font-medium placeholder:text-slate-600"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-350"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-500 font-semibold text-center pt-1 animate-pulse">
              ⚠️ {error}
            </p>
          )}

          <div className="pt-2 flex gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors"
            >
              돌아가기
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-555 text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors shadow-md shadow-indigo-950/50"
            >
              인증 및 진입
            </button>
          </div>
        </form>

        <div className="mt-6 flex items-start gap-2 bg-slate-950/40 p-3 rounded-xl border border-slate-850/50">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <p className="text-[10px] text-slate-500 leading-normal">
            개인정보 관리 지침에 따라 인가되지 않은 자의 접근은 제한됩니다. 비밀번호 소지를 철저히 기밀 유지해 주십시오.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
