import React, { useEffect, useRef, useState } from 'react';
import { usePawketStore } from '../../store/usePawketStore';
import { PET_DEFINITIONS } from '../../data/constants';
import { getCopy, getLanguageMeta, LANGUAGES } from '../../utils/i18n';

const LANGUAGE_OPTIONS = LANGUAGES.filter((item) => item.code !== 'zh-TW');

export const GardenTab = ({ language: propLanguage, onChangeLanguage }) => {
  const { currentPet, happiness, setPetMood, setCurrentPet } = usePawketStore();
  const roomRef = useRef(null);
  const [isSwitchOpen, setIsSwitchOpen] = useState(false);
  const [localLanguage, setLocalLanguage] = useState(propLanguage || 'zh-HK');

  const activeLanguage = propLanguage || localLanguage;
  const t = getCopy(activeLanguage);

  const allPets = Object.values(PET_DEFINITIONS);
  const activePetDef = PET_DEFINITIONS[currentPet] || allPets[0];
  const activePetName =
    t.cats?.[activePetDef?.id] ||
    t.cats?.[currentPet] ||
    activePetDef?.name ||
    'JINX';

  useEffect(() => {
    if (propLanguage && propLanguage !== 'zh-TW') {
      setLocalLanguage(propLanguage);
    }
  }, [propLanguage]);

  useEffect(() => {
    const handleExternalLangChange = (e) => {
      const nextCode = e.detail?.code;
      if (nextCode && nextCode !== 'zh-TW') {
        setLocalLanguage(nextCode);
      }
    };
    window.addEventListener('pawket-language-change', handleExternalLangChange);
    return () =>
      window.removeEventListener('pawket-language-change', handleExternalLangChange);
  }, []);

  useEffect(() => {
    if (!roomRef.current) return;
    const timer = setTimeout(() => {
      const rect = roomRef.current.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent('pet-walk-to', {
          detail: {
            x: rect.left + rect.width / 2 - 48,
            y: rect.top + rect.height * 0.55,
            instant: true,
          },
        })
      );
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const handleLanguageChange = (nextCode) => {
    if (!nextCode || nextCode === 'zh-TW') return;
    setLocalLanguage(nextCode);
    onChangeLanguage?.(nextCode);
    const selected = getLanguageMeta(nextCode);
    window.dispatchEvent(
      new CustomEvent('pawket-language-change', {
        detail: {
          code: selected.code,
          speechLang: selected.speechLang,
        },
      })
    );
  };

  const triggerPetWalk = (e, name, nextMood = null) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const targetX = rect.left + rect.width / 2 - 20;
    const targetY = rect.top - 20;
    window.dispatchEvent(
      new CustomEvent('pet-walk-to', {
        detail: { x: targetX, y: targetY, label: name, instant: false },
      })
    );
    if (nextMood) {
      setPetMood(nextMood);
    }
  };

  const handleSwitchPet = (petType) => {
    setCurrentPet(petType);
    setIsSwitchOpen(false);
  };

  const roomLabels = {
    'zh-HK': {
      selectLang: '選擇語言',
      switchPetTitle: '選擇陪伴寵物',
      cancel: '取消',
      cozyBed: '溫暖小窩',
      toyBox: '玩具箱',
      foodBowl: '美味食盆',
    },
    'zh-CN': {
      selectLang: '选择语言',
      switchPetTitle: '选择陪伴宠物',
      cancel: '取消',
      cozyBed: '温暖小窝',
      toyBox: '玩具箱',
      foodBowl: '美味食盆',
    },
    en: {
      selectLang: 'Select Language',
      switchPetTitle: 'Choose Companion Pet',
      cancel: 'Cancel',
      cozyBed: 'Cozy Bed',
      toyBox: 'Toy Box',
      foodBowl: 'Food Bowl',
    },
  };

  const r = roomLabels[activeLanguage] || roomLabels['zh-HK'];

  return (
    <div className="relative w-full">
      {/* 寵物狀態與語言切換列 */}
      <div className="cartoon-card mb-4 flex flex-wrap items-center justify-between gap-2 bg-[#FFFDF9] p-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#2B213A] bg-white text-xl shadow-[0_2px_0_#2B213A]">
            {activePetDef?.icon}
          </span>
          <div>
            <p className="text-sm font-black text-[#2B213A]">{activePetName}</p>
            <p className="text-[10px] font-bold text-[#4A6B70]">
              {t.affinity}: {happiness}%
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* 語言選擇器（預設廣東話 zh-HK，已移除繁體 zh-TW） */}
          <label className="sr-only" htmlFor="pawket-language-select">
            {r.selectLang}
          </label>
          <select
            id="pawket-language-select"
            value={activeLanguage}
            onChange={(e) => handleLanguageChange(e.target.value)}
            aria-label={r.selectLang}
            className="cartoon-input cursor-pointer bg-[#E0FBFC] px-2.5 py-1.5 text-xs font-black text-[#2B213A] outline-none"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                🌐 {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsSwitchOpen(true)}
            className="cartoon-btn cursor-pointer bg-[#FFD166] px-3 py-1.5 text-xs font-black"
          >
            🔄 {t.switchBtn}
          </button>
        </div>
      </div>

      {/* 房間主體區域 */}
      <div
        ref={roomRef}
        className="cartoon-card relative flex min-h-[460px] flex-col overflow-hidden bg-[#FDF4E3] shadow-[0_10px_0_#2B213A]"
      >
        {/* 窗戶與窗簾 */}
        <div className="absolute left-1/2 top-8 flex h-32 w-48 -translate-x-1/2 flex-col overflow-hidden rounded-t-full border-[3px] border-[#2B213A] bg-[#BDE0FE] shadow-inner">
          <div className="absolute bottom-0 left-1/2 top-0 z-10 w-1.5 -translate-x-1/2 bg-[#2B213A]" />
          <div className="absolute left-0 right-0 top-1/2 z-10 h-1.5 -translate-y-1/2 bg-[#2B213A]" />
          <div className="relative h-full w-full bg-gradient-to-b from-[#90E0EF] to-[#CAF0F8]">
            <div className="absolute left-4 top-4 h-6 w-6 rounded-full bg-[#FFD166]" />
            <div className="absolute bottom-0 h-8 w-full scale-150 rounded-t-[50%] bg-[#95D5B2]" />
          </div>
          <div className="absolute left-0 top-0 z-0 h-full w-8 rounded-r-lg border-r-[3px] border-[#2B213A] bg-[#FFAFCC] shadow-md" />
          <div className="absolute right-0 top-0 z-0 h-full w-8 rounded-l-lg border-l-[3px] border-[#2B213A] bg-[#FFAFCC] shadow-md" />
        </div>

        {/* 牆壁波點裝飾 */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[55%] opacity-20"
          style={{
            backgroundImage: 'radial-gradient(#2B213A 1px, transparent 1px)',
            backgroundSize: '16px 16px',
          }}
        />

        {/* 左右互動家具區 */}
        <div className="absolute bottom-24 left-0 z-10 flex w-full items-end justify-between px-6">
          <div
            className="group relative flex cursor-pointer flex-col items-center gap-2"
            onClick={(e) => {
              triggerPetWalk(e, r.cozyBed, 'SLEEPING');
            }}
          >
            <div className="relative flex h-14 w-20 items-center justify-center rounded-[50%] border-[3px] border-[#2B213A] bg-[#FFD166] shadow-[0_6px_0_#2B213A] transition-transform group-hover:-translate-y-1">
              <div className="absolute -top-2 h-8 w-16 rounded-full border-[3px] border-[#2B213A] bg-white" />
              <span className="absolute -top-6 text-xl">💤</span>
            </div>
            <span className="rounded-full border-2 border-[#2B213A] bg-white px-2.5 py-1 text-[10px] font-black shadow-[0_2px_0_#2B213A]">
              {r.cozyBed}
            </span>
          </div>

          <div
            className="group relative flex cursor-pointer flex-col items-center gap-2"
            onClick={(e) => {
              triggerPetWalk(e, r.toyBox, 'PLAYING');
              setTimeout(() => setPetMood('HAPPY'), 3000);
            }}
          >
            <div className="relative flex h-16 w-16 items-center justify-center rounded-xl border-[3px] border-[#2B213A] bg-[#80ED99] shadow-[0_6px_0_#2B213A] transition-transform group-hover:-translate-y-1">
              <span className="text-2xl">🧸</span>
              <span className="absolute -right-2 -top-3 text-xl">✨</span>
            </div>
            <span className="rounded-full border-2 border-[#2B213A] bg-white px-2.5 py-1 text-[10px] font-black shadow-[0_2px_0_#2B213A]">
              {r.toyBox}
            </span>
          </div>
        </div>

        {/* 美味食盆 */}
        <div
          className="group absolute bottom-10 left-1/2 z-20 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-2"
          onClick={(e) => {
            triggerPetWalk(e, r.foodBowl, 'HAPPY');
          }}
        >
          <div className="relative flex h-12 w-24 flex-col items-center justify-end transition-transform group-hover:-translate-y-1">
            <div className="relative flex h-9 w-[88px] items-center justify-center overflow-hidden rounded-b-[28px] rounded-t-[10px] border-[3px] border-[#2B213A] bg-[#4CC9F0] shadow-[0_5px_0_#2B213A]">
              <div className="absolute inset-x-1 top-0 h-2.5 rounded-t-[8px] border-b-2 border-[#2B213A]/30 bg-[#90E0EF]" />
              <span className="relative z-10 mt-1 text-lg leading-none">🍖</span>
            </div>
            <div className="mt-1 h-2 w-16 rounded-full bg-black/15 blur-[2px]" />
          </div>
          <span className="rounded-full border-2 border-[#2B213A] bg-white px-2.5 py-1 text-[10px] font-black shadow-[0_2px_0_#2B213A]">
            {r.foodBowl}
          </span>
        </div>

        {/* 地板系統 */}
        <div className="absolute bottom-0 z-0 h-[38%] w-full border-t-[4px] border-[#2B213A] bg-[#E2B98F]">
          <div
            className="h-full w-full opacity-30"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, transparent, transparent 20px, #8B5A2B 20px, #8B5A2B 22px)',
            }}
          />
          <div className="absolute bottom-0 left-1/3 top-0 w-[2px] bg-[#8B5A2B] opacity-40" />
          <div className="absolute bottom-0 left-2/3 top-0 w-[2px] bg-[#8B5A2B] opacity-40" />
          <div className="absolute left-1/2 top-4 flex h-24 w-48 -translate-x-1/2 items-center justify-center rounded-[50%] border-[3px] border-[#2B213A] bg-[#FF8FAB] shadow-[0_4px_0_#2B213A]">
            <div className="h-14 w-36 rounded-[50%] border-2 border-dashed border-white opacity-40" />
          </div>
        </div>

        <div className="absolute bottom-2 left-4 z-10 text-3xl">🪴</div>
        <div className="absolute bottom-2 right-4 z-10 text-3xl">📦</div>
      </div>

      {/* 切換寵物彈窗 */}
      {isSwitchOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2B213A]/50 p-4 backdrop-blur-sm">
          <div className="cartoon-card w-full max-w-sm bg-[#FFFDF9] p-5">
            <h3 className="mb-4 text-center text-lg font-black text-[#2B213A]">
              {r.switchPetTitle}
            </h3>

            <div className="mb-4 grid grid-cols-2 gap-3">
              {allPets.map((pet) => {
                const petLabel =
                  t.cats?.[pet.id] || t.cats?.[pet.type] || pet.name;
                return (
                  <div
                    key={pet.id}
                    onClick={() => handleSwitchPet(pet.id)}
                    className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-[3px] p-3 transition-all ${
                      currentPet === pet.id
                        ? 'border-[#FF477E] bg-[#FFF0F6] shadow-[0_4px_0_#FF477E]'
                        : 'border-[#2B213A] bg-white hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-4xl">{pet.icon}</span>
                    <span className="text-xs font-black text-[#2B213A]">
                      {petLabel}
                    </span>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsSwitchOpen(false)}
              className="cartoon-btn w-full cursor-pointer bg-[#E5E7EB] py-2 text-xs font-black text-gray-600"
            >
              {r.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};