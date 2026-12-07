import React, { useMemo, useState } from 'react';
import { MoreHorizontal, Trash2, Edit3 } from 'lucide-react';
import { usePawketStore } from '../../store/usePawketStore';
import { useAlertStore } from '../../store/useAlertStore';
import { CATEGORY_META } from '../../data/constants';
import { getCopy } from '../../utils/i18n';

const CHART_COLORS = ['#FF7096', '#4CC9F0', '#FFD166', '#CDB4DB', '#80ED99'];

const EN_CATEGORY_LABELS = {
  FOOD: 'Food & Dining',
  TRANSPORT: 'Transport',
  STUDY: 'Study',
  FUN: 'Leisure & Fun',
  ENTERTAINMENT: 'Entertainment',
  SHOPPING: 'Shopping',
  OTHER: 'Other',
};

const ZH_TO_EN_LABELS = {
  '餐飲美食': 'Food & Dining',
  '餐饮美食': 'Food & Dining',
  '交通出行': 'Transport',
  '學習進修': 'Study',
  '学习进修': 'Study',
  '休閒娛樂': 'Leisure & Fun',
  '休闲娱乐': 'Leisure & Fun',
  '日常雜項': 'Other',
  '日常杂项': 'Other',
  '其他支出': 'Other',
};

export const RecordTab = ({ language = 'zh-HK' }) => {
  const { expenses, deleteExpense, updateExpense } = usePawketStore();
  const { showConfirm, showPrompt } = useAlertStore();
  const [activeMenuIndex, setActiveMenuIndex] = useState(null);

  const t = getCopy(language);

  const copy = {
    'zh-HK': {
      editPrompt: '請輸入修改後的金額：',
      editTitle: '編輯金額',
      deletePrompt: '確定要刪除這筆記錄嗎？刪除後不可恢復。',
      deleteTitle: '刪除記錄',
      editAction: '編輯金額',
      deleteAction: '刪除此筆',
    },
    'zh-CN': {
      editPrompt: '请输入修改后的金额：',
      editTitle: '编辑金额',
      deletePrompt: '确定要删除这笔记录吗？删除后不可恢复。',
      deleteTitle: '删除记录',
      editAction: '编辑金额',
      deleteAction: '删除此笔',
    },
    en: {
      editPrompt: 'Enter the updated amount:',
      editTitle: 'Edit Amount',
      deletePrompt: 'Delete this record? This cannot be undone.',
      deleteTitle: 'Delete Record',
      editAction: 'Edit Amount',
      deleteAction: 'Delete Item',
    },
  }[language] || {
    editPrompt: '請輸入修改後的金額：',
    editTitle: '編輯金額',
    deletePrompt: '確定要刪除這筆記錄嗎？刪除後不可恢復。',
    deleteTitle: '刪除記錄',
    editAction: '編輯金額',
    deleteAction: '刪除此筆',
  };

  const getCategoryLabel = (categoryKey) => {
    if (language === 'en') {
      return (
        EN_CATEGORY_LABELS[categoryKey] ||
        t.categories?.[categoryKey] ||
        'Other'
      );
    }
    return (
      t.categories?.[categoryKey] ||
      CATEGORY_META[categoryKey]?.label ||
      categoryKey
    );
  };

  const getDisplayExpenseName = (item) => {
    const catLabel = getCategoryLabel(item.category);
    if (language === 'en') {
      if (!item.name || ZH_TO_EN_LABELS[item.name]) {
        return ZH_TO_EN_LABELS[item.name] || catLabel;
      }
    }
    return item.name || catLabel;
  };

  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryStats = useMemo(() => {
    const stats = {};
    expenses.forEach((e) => {
      stats[e.category] = (stats[e.category] || 0) + e.amount;
    });
    return Object.entries(stats)
      .map(([category, amount], index) => ({
        category,
        amount,
        percent: totalSpent ? amount / totalSpent : 0,
        color: CHART_COLORS[index % CHART_COLORS.length],
        meta: CATEGORY_META[category] || CATEGORY_META.OTHER,
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, totalSpent]);

  const dailyStats = useMemo(() => {
    const stats = {};
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      stats[`${d.getMonth() + 1}/${d.getDate()}`] = 0;
    }
    expenses.forEach((e) => {
      if (!e.date) return;
      const d = new Date(e.date);
      const dateStr = `${d.getMonth() + 1}/${d.getDate()}`;
      if (stats[dateStr] !== undefined) stats[dateStr] += e.amount;
    });
    const maxAmount = Math.max(...Object.values(stats), 10);
    return Object.entries(stats).map(([date, amount]) => ({
      date,
      amount,
      heightPercent: (amount / maxAmount) * 100,
    }));
  }, [expenses]);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  let currentOffset = 0;

  const handleEdit = (index, currentAmount) => {
    setActiveMenuIndex(null);
    showPrompt(
      copy.editPrompt,
      currentAmount,
      (newAmt) => {
        const parsed = Number(newAmt);
        if (parsed > 0) {
          updateExpense(index, parsed);
        }
      },
      copy.editTitle
    );
  };

  const handleDelete = (index) => {
    setActiveMenuIndex(null);
    showConfirm(
      copy.deletePrompt,
      () => {
        deleteExpense(index);
      },
      copy.deleteTitle
    );
  };

  return (
    <div
      className="relative space-y-4 pb-20"
      onClick={() => setActiveMenuIndex(null)}
    >
      <div className="cartoon-card bg-[#FFFDF9] p-4 text-center">
        <p className="mb-1 text-xs font-black text-[#7B2CBF]">
          💸 {t.totalPeriodSpent}
        </p>
        <p className="text-3xl font-black text-[#2B213A]">
          ${totalSpent.toFixed(2)}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="cartoon-card flex flex-col items-center justify-center bg-white p-3">
          <p className="mb-2 text-[11px] font-black text-[#6E6282]">
            {t.categoryRatio}
          </p>
          <div className="relative h-28 w-28">
            <svg
              viewBox="0 0 100 100"
              className="h-full w-full -rotate-90 transform"
            >
              <circle
                cx="50"
                cy="50"
                r={radius}
                fill="transparent"
                stroke="#F3F4F6"
                strokeWidth="16"
              />
              {categoryStats.map((stat, i) => {
                const strokeDasharray = `${stat.percent * circumference} ${circumference}`;
                const strokeDashoffset = -currentOffset;
                currentOffset += stat.percent * circumference;
                return (
                  <circle
                    key={i}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="transparent"
                    stroke={stat.color}
                    strokeWidth="16"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 ease-out"
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] font-bold text-gray-400">
                {t.transactions}
              </span>
              <span className="text-lg font-black">{expenses.length}</span>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-x-2 gap-y-1">
            {categoryStats.slice(0, 3).map((stat) => (
              <div
                key={stat.category}
                className="flex items-center gap-1 text-[9px] font-bold"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: stat.color }}
                />
                <span>{getCategoryLabel(stat.category)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="cartoon-card flex flex-col bg-white p-3">
          <p className="mb-2 text-center text-[11px] font-black text-[#6E6282]">
            {t.last5Days}
          </p>
          <div className="flex flex-1 items-end justify-between gap-1 pb-1">
            {dailyStats.map((day, i) => (
              <div
                key={i}
                className="group flex h-full flex-1 flex-col items-center justify-end"
              >
                <div className="relative flex h-full w-full items-end justify-center">
                  <span className="absolute -top-4 text-[8px] font-black opacity-0 transition-opacity group-hover:opacity-100">
                    {day.amount > 0 ? day.amount : ''}
                  </span>
                  <div
                    className="w-full max-w-[12px] rounded-t-md border-2 border-[#2B213A] bg-[#4CC9F0] transition-all duration-500"
                    style={{ height: `${Math.max(day.heightPercent, 5)}%` }}
                  />
                </div>
                <span className="mt-1 whitespace-nowrap text-[8px] font-bold text-gray-500">
                  {day.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="mt-4 flex items-center gap-1.5 px-1 text-xs font-black">
          <span>📒</span> {t.allDetails}
        </h3>
        {expenses.map((item, index) => {
          const meta = CATEGORY_META[item.category] || CATEGORY_META.OTHER;
          const itemDate = item.date ? new Date(item.date) : new Date();
          const dateString = `${itemDate.getMonth() + 1}/${itemDate.getDate()} ${itemDate
            .getHours()
            .toString()
            .padStart(2, '0')}:${itemDate.getMinutes().toString().padStart(2, '0')}`;

          return (
            <div
              key={index}
              className={`cartoon-card-sm relative flex items-center justify-between ${meta.cardBg} p-3`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl border-[2.5px] border-[#2B213A] ${meta.badgeBg} text-xl shadow-[0_2px_0_#2B213A]`}
                >
                  {item.icon}
                </span>
                <div>
                  <p className="text-sm font-black text-[#2B213A]">
                    {getDisplayExpenseName(item)}
                  </p>
                  <span className="inline-block text-[10px] font-bold text-[#6E6282]">
                    {dateString} · {getCategoryLabel(item.category)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className="text-base font-black text-[#2B213A]">
                    -${item.amount}
                  </p>
                  <span className="inline-block rounded-full border border-[#2B213A] bg-[#D8F3DC] px-2 py-0.5 text-[10px] font-extrabold text-[#1B4332]">
                    {t.savedLabel} +$
                    {(item.saving || item.amount * 0.05).toFixed(2)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveMenuIndex(activeMenuIndex === index ? null : index);
                  }}
                  className="rounded-full p-1 text-[#6E6282] hover:bg-black/5"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>

              {activeMenuIndex === index && (
                <div
                  className="animate-in fade-in slide-in-from-top-2 absolute right-8 top-12 z-50 flex min-w-[110px] flex-col overflow-hidden rounded-xl border-[2.5px] border-[#2B213A] bg-white shadow-[0_4px_0_#2B213A] duration-150"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => handleEdit(index, item.amount)}
                    className="flex items-center gap-2 border-b-2 border-[#2B213A]/10 px-3 py-2 text-xs font-black text-[#2B213A] transition-colors hover:bg-[#F3E8FF]"
                  >
                    <Edit3 className="h-4 w-4" /> {copy.editAction}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(index)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-black text-[#FF477E] transition-colors hover:bg-[#FFF0F6]"
                  >
                    <Trash2 className="h-4 w-4" /> {copy.deleteAction}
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