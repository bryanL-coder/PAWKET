import React from 'react';

export const BACKDROP_THEMES = {
  SUNNY: {
    id: 'SUNNY',
    label: '🌤️ 糖果晴空',
    labels: {
      'zh-HK': '🌤️ 糖果晴空',
      'zh-CN': '🌤️ 糖果晴空',
      en: '🌤️ Candy Sky',
    },
    skyGradient:
      'linear-gradient(180deg, #64DFDF 0%, #9BF6FF 32%, #FFE5EC 68%, #FFD6A5 100%)',
    hillBack: '#95D5B2',
    hillMid: '#74C69D',
    hillFront: '#52B788',
    sunColor: '#FFD166',
    sunGlow: 'rgba(255, 209, 102, 0.45)',
    flowerColor: '#FF8FAB',
    isNight: false,
  },
  SAKURA: {
    id: 'SAKURA',
    label: '🌸 櫻花草地',
    labels: {
      'zh-HK': '🌸 櫻花草地',
      'zh-CN': '🌸 樱花草地',
      en: '🌸 Sakura Meadow',
    },
    skyGradient:
      'linear-gradient(180deg, #FFAFCC 0%, #FFC8DD 38%, #FDE2E4 72%, #FFF1E6 100%)',
    hillBack: '#F4978E',
    hillMid: '#F8AD9D',
    hillFront: '#80ED99',
    sunColor: '#FFF3B0',
    sunGlow: 'rgba(255, 175, 204, 0.5)',
    flowerColor: '#FF477E',
    isNight: false,
  },
  NIGHT: {
    id: 'NIGHT',
    label: '🌙 夢幻星夜',
    labels: {
      'zh-HK': '🌙 夢幻星夜',
      'zh-CN': '🌙 梦幻星夜',
      en: '🌙 Starry Night',
    },
    skyGradient:
      'linear-gradient(180deg, #3A0CA3 0%, #560BAD 35%, #7209B7 68%, #B5179E 100%)',
    hillBack: '#480CA8',
    hillMid: '#3F37C9',
    hillFront: '#4CC9F0',
    sunColor: '#FFF3B0',
    sunGlow: 'rgba(255, 243, 176, 0.4)',
    flowerColor: '#FFD166',
    isNight: true,
  },
};

export function getBackdropLabel(themeKey, language = 'zh-HK') {
  const theme = BACKDROP_THEMES[themeKey] || BACKDROP_THEMES.SUNNY;
  return theme.labels?.[language] || theme.labels?.['zh-HK'] || theme.label;
}

export const CartoonBackdrop = ({ themeKey }) => {
  const theme = BACKDROP_THEMES[themeKey] || BACKDROP_THEMES.SUNNY;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-all duration-700"
      style={{ background: theme.skyGradient }}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 14px, transparent 14px, transparent 36px)',
        }}
      />

      <div className="right-5 top-6 sm:right-12 absolute">
        {theme.isNight ? (
          <svg
            viewBox="0 0 100 100"
            className="h-20 w-20 drop-shadow-[0_4px_0_#2B213A]"
          >
            <circle cx="50" cy="50" r="42" fill={theme.sunGlow} />
            <path
              d="M 58 18 A 32 32 0 1 0 82 66 A 26 26 0 1 1 58 18 Z"
              fill={theme.sunColor}
              stroke="#2B213A"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg viewBox="0 0 120 120" className="animate-float-slow h-24 w-24">
            <circle cx="60" cy="60" r="48" fill={theme.sunGlow} />
            <circle
              cx="60"
              cy="60"
              r="30"
              fill={theme.sunColor}
              stroke="#2B213A"
              strokeWidth="3.5"
            />
            <circle cx="51" cy="57" r="2.8" fill="#2B213A" />
            <circle cx="69" cy="57" r="2.8" fill="#2B213A" />
            <ellipse
              cx="46"
              cy="63"
              rx="4"
              ry="2.2"
              fill="#FF8FAB"
              opacity="0.8"
            />
            <ellipse
              cx="74"
              cy="63"
              rx="4"
              ry="2.2"
              fill="#FF8FAB"
              opacity="0.8"
            />
            <path
              d="M 55 64 Q 60 69 65 64"
              stroke="#2B213A"
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        )}
      </div>

      <svg
        viewBox="0 0 180 90"
        className="animate-cloud -left-4 top-14 h-20 w-36 opacity-95 absolute"
      >
        <path
          d="M 35 72 L 145 72 A 22 22 0 0 0 142 29 A 28 28 0 0 0 92 18 A 26 26 0 0 0 46 32 A 20 20 0 0 0 35 72 Z"
          fill="#FFFFFF"
          stroke="#2B213A"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
      <svg
        viewBox="0 0 180 90"
        className="animate-cloud -right-5 top-40 h-16 w-32 opacity-90 absolute"
        style={{ animationDelay: '2.5s' }}
      >
        <path
          d="M 35 72 L 145 72 A 22 22 0 0 0 142 29 A 28 28 0 0 0 92 18 A 26 26 0 0 0 46 32 A 20 20 0 0 0 35 72 Z"
          fill="#FFFFFF"
          stroke="#2B213A"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>

      <div className="animate-twinkle left-8 top-28 text-2xl absolute">✨</div>
      <div
        className="animate-float-slow left-4 top-56 text-2xl absolute"
        style={{ animationDelay: '1s' }}
      >
        🪙
      </div>
      <div
        className="animate-float-slow right-6 top-72 text-2xl absolute"
        style={{ animationDelay: '1.8s' }}
      >
        🐾
      </div>
      <div
        className="animate-twinkle left-1/2 top-20 text-xl absolute"
        style={{ animationDelay: '0.8s' }}
      >
        ⭐
      </div>

      <svg
        viewBox="0 0 800 260"
        preserveAspectRatio="none"
        className="bottom-0 left-0 h-56 w-full sm:h-64 absolute"
      >
        <path
          d="M -20 135 Q 160 40 360 120 T 820 95 L 820 260 L -20 260 Z"
          fill={theme.hillBack}
          stroke="#2B213A"
          strokeWidth="4"
        />
        <path
          d="M -20 165 Q 240 85 480 155 T 820 130 L 820 260 L -20 260 Z"
          fill={theme.hillMid}
          stroke="#2B213A"
          strokeWidth="4"
        />
        <path
          d="M -20 190 Q 190 135 420 185 T 820 175 L 820 260 L -20 260 Z"
          fill={theme.hillFront}
          stroke="#2B213A"
          strokeWidth="4.5"
        />
        <g transform="translate(85, 198)">
          <circle
            cx="0"
            cy="-7"
            r="5"
            fill={theme.flowerColor}
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle
            cx="7"
            cy="0"
            r="5"
            fill={theme.flowerColor}
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle
            cx="0"
            cy="7"
            r="5"
            fill={theme.flowerColor}
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle
            cx="-7"
            cy="0"
            r="5"
            fill={theme.flowerColor}
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle cx="0" cy="0" r="4.5" fill="#FFD166" stroke="#2B213A" strokeWidth="2" />
        </g>
        <g transform="translate(690, 192)">
          <circle
            cx="0"
            cy="-7"
            r="5"
            fill="#FFFFFF"
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle
            cx="7"
            cy="0"
            r="5"
            fill="#FFFFFF"
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle
            cx="0"
            cy="7"
            r="5"
            fill="#FFFFFF"
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle
            cx="-7"
            cy="0"
            r="5"
            fill="#FFFFFF"
            stroke="#2B213A"
            strokeWidth="2"
          />
          <circle cx="0" cy="0" r="4.5" fill="#FFD166" stroke="#2B213A" strokeWidth="2" />
        </g>
      </svg>
    </div>
  );
};