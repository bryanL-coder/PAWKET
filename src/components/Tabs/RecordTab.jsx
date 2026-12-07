import React, { useMemo, useState } from 'react';
import { MoreHorizontal, Trash2, Edit3 } from 'lucide-react';
import { usePawketStore } from '../../store/usePawketStore';
import { useAlertStore } from '../../store/useAlertStore'; // <--- 引入全局弹窗
import { CATEGORY_META } from '../../data/constants';

const CHART_COLORS = ['#FF7096', '#4CC9F0', '#FFD166', '#CDB4DB', '#80ED99'];

export const RecordTab = () => {
  const { expenses, deleteExpense, updateExpense } = usePawketStore();
  const { showConfirm, showPrompt } = useAlertStore(); // <--- 引入弹窗方法
  const [activeMenuIndex, setActiveMenuIndex] = useState(null);

  // ===== 数据计算 =====
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryStats = useMemo(() => {
    const stats = {};
    expenses.forEach(e => {
      stats[e.category] = (stats[e.category] || 0) + e.amount;
    });
    return Object.entries(stats).map(([category, amount], index) => ({
      category, amount, percent: totalSpent ? (amount / totalSpent) : 0,
      color: CHART_COLORS[index % CHART_COLORS.length],
      meta: CATEGORY_META[category] || CATEGORY_META.OTHER
    })).sort((a, b) => b.amount - a.amount); 
  }, [expenses, totalSpent]);

  const dailyStats = useMemo(() => {
    const stats = {};
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      stats[`${d.getMonth() + 1}/${d.getDate()}`] = 0;
    }
    expenses.forEach(e => {
      if (!e.date) return;
      const d = new Date(e.date);
      const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
      if (stats[dateStr] !== undefined) stats[dateStr] += e.amount;
    });
    const maxAmount = Math.max(...Object.values(stats), 10);
    return Object.entries(stats).map(([date, amount]) => ({
      date, amount, heightPercent: (amount / maxAmount) * 100
    }));
  }, [expenses]);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let currentOffset = 0;

  // ===== 替换后的操作逻辑 =====
  const handleEdit = (index, currentAmount) => {
    setActiveMenuIndex(null);
    showPrompt(
      "請輸入修改後的金額：", 
      currentAmount, 
      (newAmt) => {
        const parsed = Number(newAmt);
        if (parsed > 0) {
          updateExpense(index, parsed);
        } else {
          // 输入非法时的提示 (可以再调一次 showAlert，这里简化处理)
        }
      }, 
      "編輯金額"
    );
  };

  const handleDelete = (index) => {
    setActiveMenuIndex(null);
    showConfirm(
      "確定要刪除這筆記錄嗎？刪除後不可恢復。", 
      () => {
        deleteExpense(index);
      }, 
      "刪除記錄"
    );
  };

  return (
    <div className="space-y-4 pb-20 relative" onClick={() => setActiveMenuIndex(null)}>
      {/* 顶部总览卡 */}
      <div className="cartoon-card bg-[#FFFDF9] p-4 text-center">
        <p className="text-xs font-black text-[#7B2CBF] mb-1">💸 累計總消費</p>
        <p className="text-3xl font-black text-[#2B213A]">${totalSpent.toFixed(2)}</p>
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="cartoon-card bg-white p-3 flex flex-col items-center justify-center">
          <p className="text-[11px] font-black text-[#6E6282] mb-2">分類佔比</p>
          <div className="relative w-28 h-28">
            <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
              <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#F3F4F6" strokeWidth="16" />
              {categoryStats.map((stat, i) => {
                const strokeDasharray = `${stat.percent * circumference} ${circumference}`;
                const strokeDashoffset = -currentOffset;
                currentOffset += stat.percent * circumference;
                return <circle key={i} cx="50" cy="50" r={radius} fill="transparent" stroke={stat.color} strokeWidth="16" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} className="transition-all duration-500 ease-out" />;
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] font-bold text-gray-400">筆數</span>
              <span className="text-lg font-black">{expenses.length}</span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-x-2 gap-y-1">
            {categoryStats.slice(0, 3).map((stat) => (
              <div key={stat.category} className="flex items-center gap-1 text-[9px] font-bold">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: stat.color }}></span>
                <span>{stat.meta.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cartoon-card bg-white p-3 flex flex-col">
          <p className="text-[11px] font-black text-[#6E6282] mb-2 text-center">近5日趨勢</p>
          <div className="flex-1 flex items-end justify-between gap-1 pb-1">
            {dailyStats.map((day, i) => (
              <div key={i} className="flex flex-col items-center flex-1 h-full justify-end group">
                <div className="relative w-full flex justify-center h-full items-end">
                  <span className="absolute -top-4 text-[8px] font-black opacity-0 group-hover:opacity-100 transition-opacity">{day.amount > 0 ? day.amount : ''}</span>
                  <div className="w-full max-w-[12px] bg-[#4CC9F0] rounded-t-md border-2 border-[#2B213A] transition-all duration-500" style={{ height: `${Math.max(day.heightPercent, 5)}%` }}></div>
                </div>
                <span className="text-[8px] font-bold mt-1 text-gray-500 whitespace-nowrap">{day.date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 历史明细列表 */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-black flex items-center gap-1.5 px-1 mt-4">
          <span>📒</span> 全部消費明細
        </h3>
        {expenses.map((item, index) => {
          const meta = CATEGORY_META[item.category] || CATEGORY_META.OTHER;
          const itemDate = item.date ? new Date(item.date) : new Date();
          const dateString = `${itemDate.getMonth() + 1}月${itemDate.getDate()}日 ${itemDate.getHours().toString().padStart(2, '0')}:${itemDate.getMinutes().toString().padStart(2, '0')}`;
          
          return (
            <div key={index} className={`relative flex items-center justify-between cartoon-card-sm ${meta.cardBg} p-3`}>
              <div className="flex items-center gap-3">
                <span className={`flex h-11 w-11 items-center justify-center rounded-2xl border-[2.5px] border-[#2B213A] ${meta.badgeBg} text-xl shadow-[0_2px_0_#2B213A]`}>
                  {item.icon}
                </span>
                <div>
                  <p className="text-sm font-black text-[#2B213A]">{item.name}</p>
                  <span className="inline-block text-[10px] font-bold text-[#6E6282]">{dateString}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-base font-black text-[#2B213A]">-${item.amount}</p>
                  <span className="inline-block text-[10px] font-extrabold bg-[#D8F3DC] text-[#1B4332] px-2 py-0.5 rounded-full border border-[#2B213A]">
                    存 +${(item.saving || item.amount * 0.05).toFixed(2)}
                  </span>
                </div>
                
                {/* ... 按钮 */}
                <button 
                  onClick={(e) => {
                    e.stopPropagation(); 
                    setActiveMenuIndex(activeMenuIndex === index ? null : index);
                  }}
                  className="p-1 rounded-full hover:bg-black/5 text-[#6E6282]"
                >
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>

              {/* 悬浮菜单 */}
              {activeMenuIndex === index && (
                <div 
                  className="absolute right-8 top-12 z-50 bg-white border-[2.5px] border-[#2B213A] rounded-xl shadow-[0_4px_0_#2B213A] overflow-hidden flex flex-col min-w-[100px] animate-in fade-in slide-in-from-top-2 duration-150"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    onClick={() => handleEdit(index, item.amount)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-black text-[#2B213A] hover:bg-[#F3E8FF] transition-colors border-b-2 border-[#2B213A]/10"
                  >
                    <Edit3 className="w-4 h-4" /> 編輯金額
                  </button>
                  <button 
                    onClick={() => handleDelete(index)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-black text-[#FF477E] hover:bg-[#FFF0F6] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" /> 刪除此筆
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};