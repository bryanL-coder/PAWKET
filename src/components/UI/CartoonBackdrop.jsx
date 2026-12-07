import React from 'react';

export const BACKDROP_THEMES = {
  SUNNY: { id: "SUNNY", label: "🌤️ 糖果晴空", skyGradient: "linear-gradient(180deg, #64DFDF 0%, #9BF6FF 32%, #FFE5EC 68%, #FFD6A5 100%)", hillBack: "#95D5B2", hillMid: "#74C69D", hillFront: "#52B788", sunColor: "#FFD166", sunGlow: "rgba(255, 209, 102, 0.45)", flowerColor: "#FF8FAB", isNight: false },
  SAKURA: { id: "SAKURA", label: "🌸 櫻花草地", skyGradient: "linear-gradient(180deg, #FFAFCC 0%, #FFC8DD 38%, #FDE2E4 72%, #FFF1E6 100%)", hillBack: "#F4978E", hillMid: "#F8AD9D", hillFront: "#80ED99", sunColor: "#FFF3B0", sunGlow: "rgba(255, 175, 204, 0.5)", flowerColor: "#FF477E", isNight: false },
  NIGHT: { id: "NIGHT", label: "🌙 夢幻星夜", skyGradient: "linear-gradient(180deg, #3A0CA3 0%, #560BAD 35%, #7209B7 68%, #B5179E 100%)", hillBack: "#480CA8", hillMid: "#3F37C9", hillFront: "#4CC9F0", sunColor: "#FFF3B0", sunGlow: "rgba(255, 243, 176, 0.4)", flowerColor: "#FFD166", isNight: true },
};

export const CartoonBackdrop = ({ themeKey }) => {
  const theme = BACKDROP_THEMES[themeKey] || BACKDROP_THEMES.SUNNY;

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-all duration-700" style={{ background: theme.skyGradient }}>
      {/* 斜向紋理 */}
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 14px, transparent 14px, transparent 36px)" }} />

      {/* 太陽/月亮 */}
      <div className="absolute top-6 right-5 sm:right-12">
        {theme.isNight ? (
          <svg viewBox="0 0 100 100" className="w-20 h-20 drop-shadow-[0_4px_0_#2B213A]">
            <circle cx="50" cy="50" r="42" fill={theme.sunGlow} />
            <path d="M 58 18 A 32 32 0 1 0 82 66 A 26 26 0 1 1 58 18 Z" fill={theme.sunColor} stroke="#2B213A" strokeWidth="3.5" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 120 120" className="w-24 h-24 animate-float-slow">
            <circle cx="60" cy="60" r="48" fill={theme.sunGlow} />
            <circle cx="60" cy="60" r="30" fill={theme.sunColor} stroke="#2B213A" strokeWidth="3.5" />
            <circle cx="51" cy="57" r="2.8" fill="#2B213A" />
            <circle cx="69" cy="57" r="2.8" fill="#2B213A" />
            <ellipse cx="46" cy="63" rx="4" ry="2.2" fill="#FF8FAB" opacity="0.8" />
            <ellipse cx="74" cy="63" rx="4" ry="2.2" fill="#FF8FAB" opacity="0.8" />
            <path d="M 55 64 Q 60 69 65 64" stroke="#2B213A" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </svg>
        )}
      </div>

      {/* 雲朵 */}
      <svg viewBox="0 0 180 90" className="absolute top-14 -left-4 w-36 h-20 animate-cloud opacity-95">
        <path d="M 35 72 L 145 72 A 22 22 0 0 0 142 29 A 28 28 0 0 0 92 18 A 26 26 0 0 0 46 32 A 20 20 0 0 0 35 72 Z" fill="#FFFFFF" stroke="#2B213A" strokeWidth="4" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 180 90" className="absolute top-40 -right-5 w-32 h-16 animate-cloud opacity-90" style={{ animationDelay: "2.5s" }}>
        <path d="M 35 72 L 145 72 A 22 22 0 0 0 142 29 A 28 28 0 0 0 92 18 A 26 26 0 0 0 46 32 A 20 20 0 0 0 35 72 Z" fill="#FFFFFF" stroke="#2B213A" strokeWidth="4" strokeLinejoin="round" />
      </svg>

      {/* 漂浮裝飾 */}
      <div className="absolute top-28 left-8 text-2xl animate-twinkle">✨</div>
      <div className="absolute top-56 left-4 text-2xl animate-float-slow" style={{ animationDelay: "1s" }}>🪙</div>
      <div className="absolute top-72 right-6 text-2xl animate-float-slow" style={{ animationDelay: "1.8s" }}>🐾</div>
      <div className="absolute top-20 left-1/2 text-xl animate-twinkle" style={{ animationDelay: "0.8s" }}>⭐</div>

      {/* 底部山丘 */}
      <svg viewBox="0 0 800 260" preserveAspectRatio="none" className="absolute bottom-0 left-0 w-full h-56 sm:h-64">
        <path d="M -20 135 Q 160 40 360 120 T 820 95 L 820 260 L -20 260 Z" fill={theme.hillBack} stroke="#2B213A" strokeWidth="4" />
        <path d="M -20 165 Q 240 85 480 155 T 820 130 L 820 260 L -20 260 Z" fill={theme.hillMid} stroke="#2B213A" strokeWidth="4" />
        <path d="M -20 190 Q 190 135 420 185 T 820 175 L 820 260 L -20 260 Z" fill={theme.hillFront} stroke="#2B213A" strokeWidth="4.5" />
        {/* 小花 */}
        <g transform="translate(85, 198)">
          <circle cx="0" cy="-7" r="5" fill={theme.flowerColor} stroke="#2B213A" strokeWidth="2" />
          <circle cx="7" cy="0" r="5" fill={theme.flowerColor} stroke="#2B213A" strokeWidth="2" />
          <circle cx="0" cy="7" r="5" fill={theme.flowerColor} stroke="#2B213A" strokeWidth="2" />
          <circle cx="-7" cy="0" r="5" fill={theme.flowerColor} stroke="#2B213A" strokeWidth="2" />
          <circle cx="0" cy="0" r="4.5" fill="#FFD166" stroke="#2B213A" strokeWidth="2" />
        </g>
        <g transform="translate(690, 192)">
          <circle cx="0" cy="-7" r="5" fill="#FFFFFF" stroke="#2B213A" strokeWidth="2" />
          <circle cx="7" cy="0" r="5" fill="#FFFFFF" stroke="#2B213A" strokeWidth="2" />
          <circle cx="0" cy="7" r="5" fill="#FFFFFF" stroke="#2B213A" strokeWidth="2" />
          <circle cx="-7" cy="0" r="5" fill="#FFFFFF" stroke="#2B213A" strokeWidth="2" />
          <circle cx="0" cy="0" r="4.5" fill="#FFD166" stroke="#2B213A" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};