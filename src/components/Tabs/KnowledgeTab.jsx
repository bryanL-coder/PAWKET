import React, { useMemo } from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';
import { usePawketStore } from '../../store/usePawketStore';
import { FINANCIAL_TIPS, RANKS, localizeItem } from '../../data/constants';
import { getCopy } from '../../utils/i18n';

const BUDGET_RULE_URL = 'https://vocus.cc/article/6b152996fd8978000194c582';
const MICRO_SAVE_GUIDE_URL =
  'https://www.esquirehk.com/money-investment/2026-savings-guide-18-painless-saving-methods';
const COOL_OFF_VIDEO_URL =
  'https://youtu.be/Pb2ds3vHDKA?si=5VJP-ueQWWZgFDzG';
const COMPOUND_VIDEO_URL =
  'https://youtu.be/0DBPF6tRsuY?si=H9njrhuyBypRhU9T';
const EMERGENCY_FUND_VIDEO_URL =
  'https://youtu.be/2LYms1Zi5TM?si=waKskFwcETnh-CvR';

const getTipResourceLink = (tip, language = 'zh-HK') => {
  const hay = `${tip?.id || ''} ${tip?.title || ''}`.toLowerCase();

  if (hay.includes('50') && hay.includes('30') && hay.includes('20')) {
    return {
      url: BUDGET_RULE_URL,
      label: language === 'en' ? 'Article' : '文章',
      type: 'article',
    };
  }

  if (
    tip?.id === 2 ||
    hay.includes('5%') ||
    hay.includes('微自動儲蓄') ||
    hay.includes('微自动储蓄') ||
    hay.includes('micro-save')
  ) {
    return {
      url: MICRO_SAVE_GUIDE_URL,
      label: language === 'en' ? 'Guide' : '指南',
      type: 'article',
    };
  }

  if (
    tip?.id === 3 ||
    hay.includes('24') ||
    hay.includes('冷靜期') ||
    hay.includes('冷静期') ||
    hay.includes('cool-off')
  ) {
    return {
      url: COOL_OFF_VIDEO_URL,
      label: language === 'en' ? 'Video' : '影片',
      type: 'video',
    };
  }

  if (
    tip?.id === 4 ||
    hay.includes('複利') ||
    hay.includes('复利') ||
    hay.includes('compound')
  ) {
    return {
      url: COMPOUND_VIDEO_URL,
      label: language === 'en' ? 'Video' : '影片',
      type: 'video',
    };
  }

  if (
    tip?.id === 5 ||
    hay.includes('緊急預備金') ||
    hay.includes('紧急预备金') ||
    hay.includes('emergency')
  ) {
    return {
      url: EMERGENCY_FUND_VIDEO_URL,
      label: language === 'en' ? 'Video' : '影片',
      type: 'video',
    };
  }

  return null;
};

export const KnowledgeTab = ({ language = 'zh-HK' }) => {
  const { financeXp, claimedTips, claimTipReward, setPetMood } = usePawketStore();
  const t = getCopy(language);

  const currentRank = useMemo(() => {
    let matched = RANKS[0];
    for (let i = RANKS.length - 1; i >= 0; i--) {
      if (financeXp >= RANKS[i].minXp) {
        matched = RANKS[i];
        break;
      }
    }
    return localizeItem(matched, language);
  }, [financeXp, language]);

  const handleClaimMission = (tip) => {
    if (!claimedTips.includes(tip.id)) {
      claimTipReward(tip);
    }
    setPetMood?.('HAPPY');
    window.dispatchEvent(
      new CustomEvent('pawket-celebrate-cat', {
        detail: { source: 'KNOWLEDGE', tip },
      })
    );
  };

  return (
    <div className="space-y-3.5">
      <div className="cartoon-card bg-[#FFF3B0] p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[2.5px] border-[#2B213A] bg-white text-2xl shadow-[0_3px_0_#2B213A]">
            🎓
          </div>
          <div>
            <h2 className="text-base font-black text-[#2B213A]">
              {t.academyTitle}
            </h2>
            <p className="text-[11px] font-bold text-[#6E6282]">
              {t.academySubtitle}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border-[2.5px] border-[#2B213A] bg-white p-3 shadow-[0_3px_0_#2B213A]">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-black text-[#7B2CBF]">
              {currentRank.name}
            </span>
            <span className="rounded-full border border-[#2B213A] bg-[#FFAFCC] px-2.5 py-0.5 text-[11px] font-black">
              {t.credits}: {financeXp} XP
            </span>
          </div>
          <p className="mb-2.5 text-[11px] font-bold text-[#6E6282]">
            {currentRank.desc}
          </p>

          <div>
            <div className="mb-1 flex justify-between text-[10px] font-black">
              <span>Lv.{currentRank.level}</span>
              <span>
                {currentRank.level < RANKS.length
                  ? `${Math.max(0, RANKS[currentRank.level].minXp - financeXp)} XP`
                  : 'MAX'}
              </span>
            </div>
            <div className="h-3.5 overflow-hidden rounded-full border-2 border-[#2B213A] bg-[#F3E8FF] p-0.5">
              <div
                className="h-full rounded-full bg-[#80ED99] transition-all duration-500"
                style={{
                  width:
                    currentRank.level >= RANKS.length
                      ? '100%'
                      : `${Math.min(
                          100,
                          (financeXp / RANKS[currentRank.level].minXp) * 100
                        )}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {FINANCIAL_TIPS.map((rawTip) => {
          const tip = localizeItem(rawTip, language);
          const isClaimed = claimedTips.includes(rawTip.id);
          const resource = getTipResourceLink(rawTip, language);

          return (
            <div key={rawTip.id} className="cartoon-card bg-white p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-[#2B213A] bg-[#F3E8FF] text-xl">
                    {tip.icon}
                  </span>
                  <div className="min-w-0">
                    <span className="inline-block rounded-full border border-[#2B213A] bg-[#CDB4DB] px-2.5 py-0.5 text-[10px] font-extrabold">
                      {tip.tag}
                    </span>
                    <h3 className="mt-0.5 text-sm font-black text-[#2B213A]">
                      {tip.title}
                    </h3>
                  </div>
                </div>

                {resource && (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`cartoon-btn inline-flex shrink-0 items-center gap-1 px-2.5 py-1.5 text-[11px] font-black text-[#2B213A] no-underline ${
                      resource.type === 'video'
                        ? 'bg-[#FFD6A5] hover:bg-[#FFC685]'
                        : 'bg-[#BDE0FE] hover:bg-[#A2D2FF]'
                    }`}
                  >
                    {resource.type === 'video' ? (
                      <PlayCircle className="h-3.5 w-3.5" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5" />
                    )}
                    <span>{resource.label}</span>
                  </a>
                )}
              </div>

              <p className="mb-3 rounded-2xl border border-[#2B213A]/15 bg-[#FFFDF9] p-2.5 text-xs font-bold leading-relaxed text-[#5A4E6E]">
                {tip.desc}
              </p>

              <button
                type="button"
                onClick={() => handleClaimMission(rawTip)}
                disabled={isClaimed}
                className={`cartoon-btn w-full py-2 text-xs font-black ${
                  isClaimed
                    ? 'cursor-default border-gray-400 bg-[#E5E7EB] text-gray-500 shadow-none'
                    : 'cursor-pointer bg-[#80ED99] hover:bg-[#6EE787]'
                }`}
              >
                {isClaimed
                  ? t.claimedReward
                  : `${t.claimReward} (+${tip.rewardXp} XP, +🪙, +🍙)`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};