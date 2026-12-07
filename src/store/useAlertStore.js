import { create } from 'zustand';

export const useAlertStore = create((set) => ({
  isOpen: false,
  type: 'alert', // 'alert' | 'confirm' | 'prompt'
  title: '',
  message: '',
  defaultValue: '',
  onConfirm: null,
  onCancel: null,

  // 普通提示
  showAlert: (message, title = "提示") => 
    set({ isOpen: true, type: 'alert', title, message, onConfirm: null, onCancel: null }),

  // 确认/取消（比如删除）
  showConfirm: (message, onConfirm, title = "確認操作") => 
    set({ isOpen: true, type: 'confirm', title, message, onConfirm, onCancel: null }),

  // 输入框（比如修改金额）
  showPrompt: (message, defaultValue, onConfirm, title = "請輸入") => 
    set({ isOpen: true, type: 'prompt', title, message, defaultValue, onConfirm, onCancel: null }),

  // 关闭
  closeAlert: () => set({ isOpen: false }),
}));