import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { X, Mail, Lock } from 'lucide-react';

export const AuthModal = () => {
  const { isAuthOpen, setAuthOpen, signIn, signUp, isLoading, errorMsg } = useAuthStore();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  if (!isAuthOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    if (isLoginMode) {
      signIn(email, password);
    } else {
      signUp(email, password);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#2B213A]/70 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="cartoon-card bg-[#FFFDF9] w-full max-w-sm p-6 relative animate-in zoom-in-95">
        
        {/* 关闭按钮 */}
        <button 
          onClick={() => setAuthOpen(false)} 
          className="absolute top-4 right-4 p-1.5 bg-[#FFAFCC] rounded-full border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A] active:translate-y-0.5"
        >
          <X className="w-4 h-4 text-[#2B213A]" />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto bg-[#FFD166] rounded-full border-[3px] border-[#2B213A] flex items-center justify-center text-3xl shadow-[0_4px_0_#2B213A] mb-3">
            {isLoginMode ? "🔑" : "🌟"}
          </div>
          <h2 className="text-xl font-black text-[#2B213A]">
            {isLoginMode ? "歡迎回來！" : "加入 PAWKET"}
          </h2>
          <p className="text-[11px] font-bold text-[#6E6282] mt-1">
            {isLoginMode ? "登入以同步你的理財數據" : "註冊賬號，開啟專屬理財之旅"}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 text-[10px] font-black text-red-500 bg-red-100 border-2 border-red-500 p-2 rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 mb-6">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6E6282]" />
            <input
              type="email"
              placeholder="電子郵箱"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full cartoon-input bg-white pl-9 pr-3 py-2.5 text-xs font-bold outline-none"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6E6282]" />
            <input
              type="password"
              placeholder="密碼 (至少 6 位)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full cartoon-input bg-white pl-9 pr-3 py-2.5 text-xs font-bold outline-none"
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full cartoon-btn bg-[#80ED99] py-2.5 text-sm font-black disabled:opacity-50"
          >
            {isLoading ? "處理中..." : (isLoginMode ? "登入賬號" : "註冊新賬號")}
          </button>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => setIsLoginMode(!isLoginMode)}
            className="text-[11px] font-black text-[#7B2CBF] hover:underline"
          >
            {isLoginMode ? "沒有賬號？點此註冊" : "已有賬號？返回登入"}
          </button>
        </div>
      </div>
    </div>
  );
};