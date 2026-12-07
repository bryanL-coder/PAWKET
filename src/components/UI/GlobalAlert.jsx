import React, { useState, useEffect } from 'react';
import { useAlertStore } from '../../store/useAlertStore';

export const GlobalAlert = () => {
  const { isOpen, type, title, message, defaultValue, onConfirm, onCancel, closeAlert } = useAlertStore();
  const [inputValue, setInputValue] = useState("");

  // 每次弹窗打开时，重置输入框的值
  useEffect(() => {
    if (isOpen && type === 'prompt') {
      setInputValue(defaultValue || "");
    }
  }, [isOpen, type, defaultValue]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) onConfirm(type === 'prompt' ? inputValue : undefined);
    closeAlert();
  };

  const handleCancel = () => {
    if (onCancel) onCancel();
    closeAlert();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2B213A]/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="cartoon-card bg-[#FFFDF9] w-full max-w-xs p-5 animate-in zoom-in-95 duration-200">
        
        {/* 标题 */}
        <h3 className="text-center text-lg font-black text-[#2B213A] mb-2">{title}</h3>
        
        {/* 提示信息 */}
        <p className="text-center text-xs font-bold text-[#6E6282] mb-4 leading-relaxed whitespace-pre-wrap">
          {message}
        </p>

        {/* 输入框 (仅 prompt 类型) */}
        {type === 'prompt' && (
          <div className="mb-4">
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full cartoon-input bg-white px-3 py-2 text-center text-lg font-black outline-none"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleConfirm()}
            />
          </div>
        )}

        {/* 按钮区 */}
        <div className="flex gap-2.5 mt-2">
          {type !== 'alert' && (
            <button
              onClick={handleCancel}
              className="flex-1 cartoon-btn bg-[#E5E7EB] py-2 text-xs font-black text-gray-600"
            >
              取消
            </button>
          )}
          <button
            onClick={handleConfirm}
            className={`flex-1 cartoon-btn py-2 text-xs font-black ${
              type === 'confirm' && title.includes('刪除') ? 'bg-[#FF477E] text-white' : 'bg-[#80ED99] text-[#2B213A]'
            }`}
          >
            確定
          </button>
        </div>
      </div>
    </div>
  );
};