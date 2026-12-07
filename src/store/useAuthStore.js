import { create } from 'zustand';
import { supabase } from '../lib/supabaseClient';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthOpen: false,
  isLoading: false,
  errorMsg: "",

  setAuthOpen: (isOpen) => set({ isAuthOpen: isOpen, errorMsg: "" }),
  setErrorMsg: (msg) => set({ errorMsg: msg }),

  // 登录
  signIn: async (email, password) => {
    set({ isLoading: true, errorMsg: "" });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      set({ errorMsg: error.message, isLoading: false });
      return false;
    }
    
    set({ user: data.user, isAuthOpen: false, isLoading: false });
    return true;
  },

  // 注册
  signUp: async (email, password) => {
    set({ isLoading: true, errorMsg: "" });
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      set({ errorMsg: error.message, isLoading: false });
      return false;
    }
    
    // 因为关掉了邮箱验证，注册后直接登录成功
    if (data.user && data.session) {
      set({ user: data.user, isAuthOpen: false, isLoading: false });
      return true;
    } else {
      set({ errorMsg: "註冊成功，但可能需要驗證郵箱。", isLoading: false });
      return false;
    }
  },

  // 登出
  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },

  // 初始化（监听 Supabase 的 Auth 状态变化）
  initAuth: () => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      set({ user: session?.user || null });
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ user: session?.user || null });
    });
  }
}));