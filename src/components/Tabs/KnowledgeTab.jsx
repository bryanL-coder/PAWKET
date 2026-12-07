import React, { useMemo } from 'react';
import { usePawketStore } from '../../store/usePawketStore';
import { FINANCIAL_TIPS, RANKS } from '../../data/constants';

export const KnowledgeTab = () => {
  const { financeXp, claimedTips, claimTipReward } = usePawketStore();

  // 计算当前段位
  const currentRank = useMemo(() => {
    let matched = RANKS[0];
    for (let i = RANKS.length - 1; i >= 0; i--) {
      if (financeXp >= RANKS[i].minXp) {
        matched = RANKS[i];
        break;
      }
    }
    return matched;
  }, [financeXp]);

  return (
    <div className="space-y-3.5">
      <div className="cartoon-card bg-[#FFF3B0] p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-white border-[2.5px] border-[#2B213A] flex items-center justify-center text-2xl shadow-[0_3px_0_#2B213A]">
            🎓
          </div>
          <div>
            <h2 className="text-base font-black text-[#2B213A]">PAWKET 理財小學院</h2>
            <p className="text-[11px] font-bold text-[#6E6282]">閱讀存錢知識，賺取金幣與升級段位！</p>
          </div>
        </div>

        {/* 段位进度卡 */}
        <div className="rounded-2xl border-[2.5px] border-[#2B213A] bg-white p-3 shadow-[0_3px_0_#2B213A]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-black text-[#7B2CBF]">{currentRank.name}</span>
            <span className="text-[11px] font-black bg-[#FFAFCC] px-2.5 py-0.5 rounded-full border border-[#2B213A]">
              學分: {financeXp} XP
            </span>
          </div>
          <p className="text-[11px] font-bold text-[#6E6282] mb-2.5">{currentRank.desc}</p>

          <div>
            <div className="flex justify-between text-[10px] font-black mb-1">
              <span>Lv.{currentRank.level}</span>
              <span>{currentRank.level < RANKS.length ? `距離下一段位還需 ${Math.max(0, RANKS[currentRank.level].minXp - financeXp)} XP` : "已達成最高榮譽段位！"}</span>
            </div>
            <div className="h-3.5 rounded-full border-2 border-[#2B213A] bg-[#F3E8FF] overflow-hidden p-0.5">
              <div 
                className="bg-[#80ED99] h-full rounded-full transition-all duration-500" 
                style={{ width: currentRank.level >= RANKS.length ? "100%" : `${Math.min(100, (financeXp / RANKS[currentRank.level].minXp) * 100)}%` }} 
              />
            </div>
          </div>
        </div>
      </div>

      {/* 知识卡片列表 */}
      <div className="space-y-3">
        {FINANCIAL_TIPS.map((tip) => {
          const isClaimed = claimedTips.includes(tip.id);
          return (
            <div key={tip.id} className="cartoon-card bg-white p-4">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="w-10 h-10 rounded-2xl bg-[#F3E8FF] border-2 border-[#2B213A] flex items-center justify-center text-xl shrink-0">
                  {tip.icon}
                </span>
                <div>
                  <span className="inline-block text-[10px] font-extrabold bg-[#CDB4DB] px-2.5 py-0.5 rounded-full border border-[#2B213A]">
                    {tip.tag}
                  </span>
                  <h3 className="text-sm font-black mt-0.5 text-[#2B213A]">{tip.title}</h3>
                </div>
              </div>

              <p className="text-xs font-bold text-[#5A4E6E] leading-relaxed mb-3 bg-[#FFFDF9] p-2.5 rounded-2xl border border-[#2B213A]/15">
                {tip.desc}
              </p>

              <button
                onClick={() => claimTipReward(tip)}
                disabled={isClaimed}
                className={`w-full cartoon-btn py-2 text-xs font-black ${
                  isClaimed
                    ? "bg-[#E5E7EB] text-gray-500 border-gray-400 shadow-none cursor-default"
                    : "bg-[#80ED99] hover:bg-[#6EE787] cursor-pointer"
                }`}
              >
                {isClaimed ? "✓ 已完成學習並領取獎勵" : `打卡學習並領獎 (+${tip.rewardXp} XP, +🪙, +🍙)`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};