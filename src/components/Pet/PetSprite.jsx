import React, { useEffect, useRef, useState } from 'react';

// 綠幕去背＋黑邊裁切短片元件：移除亮綠幕與左右黑邊，並放大主體呈現
const GreenScreenCatVideo = ({
  src = '/meme-cat.mp4',
  active = false,
  mood = 'HAPPY',
}) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    setVideoFailed(false);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!active || !video || !canvas || videoFailed) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let cancelled = false;

    const renderFrame = () => {
      if (cancelled) return;

      if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        // 裁切掉左右兩側常見的黑邊（保留中間 68% 寬度，聚焦黑貓主體）
        const cropX = Math.floor(vw * 0.16);
        const cropY = Math.floor(vh * 0.04);
        const cropW = Math.max(1, Math.floor(vw * 0.68));
        const cropH = Math.max(1, Math.floor(vh * 0.92));

        if (canvas.width !== cropW || canvas.height !== cropH) {
          canvas.width = cropW;
          canvas.height = cropH;
        }

        try {
          ctx.clearRect(0, 0, cropW, cropH);
          ctx.drawImage(video, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

          const frame = ctx.getImageData(0, 0, cropW, cropH);
          const data = frame.data;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            // 1) 移除亮綠幕 (#00FF00 附近)
            const isGreenScreen = g > 95 && g - r > 35 && g - b > 35;

            // 2) 移除影片兩側/背景的純黑或極暗色塊（保留貓眼黃白高光與粉紅細節）
            const brightness = (r + g + b) / 3;
            const isDarkBg = brightness < 18 && Math.max(r, g, b) - Math.min(r, g, b) < 12;

            if (isGreenScreen) {
              const greenness = Math.min(1, (g - Math.max(r, b) - 35) / 85);
              data[i + 3] = Math.round(data[i + 3] * (1 - greenness));
            } else if (isDarkBg) {
              data[i + 3] = 0;
            }
          }

          ctx.putImageData(frame, 0, 0);
        } catch {
          setVideoFailed(true);
          return;
        }
      }

      rafRef.current = requestAnimationFrame(renderFrame);
    };

    video.currentTime = 0;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (!cancelled) setVideoFailed(true);
      });
    }

    rafRef.current = requestAnimationFrame(renderFrame);

    const fallbackTimer = setTimeout(() => {
      if (!cancelled && video.readyState < 2) {
        setVideoFailed(true);
      }
    }, 1500);

    return () => {
      cancelled = true;
      clearTimeout(fallbackTimer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      try {
        video.pause();
      } catch {}
    };
  }, [active, src, videoFailed]);

  if (videoFailed) {
    return <CartoonJinxBlackCat mood={mood} />;
  }

  return (
    <div className="relative flex h-32 w-32 scale-125 items-center justify-center">
      <video
        ref={videoRef}
        src={src}
        muted
        loop
        playsInline
        preload="auto"
        onError={() => setVideoFailed(true)}
        className="hidden"
      />
      <canvas
        ref={canvasRef}
        className="h-full w-full object-contain opacity-100 drop-shadow-[0_8px_0_rgba(43,33,58,0.32)]"
      />
    </div>
  );
};

// 1) JINX 魔性討抱抱黑貓
export const CartoonJinxBlackCat = ({ mood }) => (
  <svg viewBox="0 0 200 220" className="h-full w-full drop-shadow-[0_6px_0_rgba(43,33,58,0.25)]">
    <path d="M 135 165 Q 178 155 168 122 Q 160 102 172 86" stroke="#1F1D2B" strokeWidth="16" strokeLinecap="round" fill="none" />
    <path d="M 135 165 Q 178 155 168 122 Q 160 102 172 86" stroke="#39354F" strokeWidth="5" strokeLinecap="round" fill="none" strokeDasharray="10 12" />
    <ellipse cx="78" cy="196" rx="15" ry="11" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" />
    <ellipse cx="122" cy="196" rx="15" ry="11" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" />
    <path d="M 66 105 C 60 150 65 192 78 192 L 122 192 C 135 192 140 150 134 105 Z" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" />
    <path d="M 100 148 C 94 140 84 144 88 154 C 92 161 100 166 100 166 C 100 166 108 161 112 154 C 116 144 106 140 100 148 Z" fill="#FF8FAB" opacity="0.85" />
    <path d="M 74 118 C 42 114 18 88 13 73 C 8 61 23 53 33 67 C 47 82 68 103 78 108 Z" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" />
    <circle cx="15" cy="70" r="5" fill="#FF8FAB" />
    <path d="M 126 118 C 158 114 182 88 187 73 C 192 61 177 53 167 67 C 153 82 132 103 122 108 Z" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" />
    <circle cx="185" cy="70" r="5" fill="#FF8FAB" />
    <polygon points="58,62 42,16 82,42" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" strokeLinejoin="round" />
    <polygon points="142,62 158,16 118,42" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" strokeLinejoin="round" />
    <polygon points="62,56 50,26 76,43" fill="#FF8FAB" />
    <polygon points="138,56 150,26 124,43" fill="#FF8FAB" />
    <ellipse cx="100" cy="70" rx="46" ry="39" fill="#1F1D2B" stroke="#12101A" strokeWidth="3" />
    <ellipse cx="64" cy="78" rx="8" ry="5" fill="#FF7096" opacity="0.7" />
    <ellipse cx="136" cy="78" rx="8" ry="5" fill="#FF7096" opacity="0.7" />
    {mood === 'SLEEPING' ? (
      <>
        <path d="M 69 64 Q 80 72 91 64" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M 109 64 Q 120 72 131 64" stroke="#FFD166" strokeWidth="4" strokeLinecap="round" fill="none" />
      </>
    ) : (
      <>
        <ellipse cx="80" cy="62" rx="12" ry="13" fill="#FFE66D" />
        <ellipse cx="120" cy="62" rx="12" ry="13" fill="#FFE66D" />
        <ellipse cx="80" cy="62" rx="5" ry="9.5" fill="#12101A" />
        <ellipse cx="120" cy="62" rx="5" ry="9.5" fill="#12101A" />
        <circle cx="76" cy="57" r="3.5" fill="#FFFFFF" />
        <circle cx="116" cy="57" r="3.5" fill="#FFFFFF" />
      </>
    )}
    <ellipse cx="100" cy="73" rx="4.5" ry="3.2" fill="#FF8FAB" />
    <path d="M 82 81 Q 100 96 118 81 Z" fill="#FFFFFF" stroke="#12101A" strokeWidth="2.5" strokeLinejoin="round" />
    <line x1="91" y1="82" x2="91" y2="89" stroke="#12101A" strokeWidth="2" />
    <line x1="100" y1="83" x2="100" y2="91" stroke="#12101A" strokeWidth="2" />
    <line x1="109" y1="82" x2="109" y2="89" stroke="#12101A" strokeWidth="2" />
  </svg>
);

// 2) MOMO 可愛三花貓咪
export const CartoonMomoCat = ({ mood }) => (
  <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-[0_6px_0_rgba(43,33,58,0.22)]">
    <path d="M 142 150 Q 178 135 170 98 Q 165 82 152 88" stroke="#2B213A" strokeWidth="16" strokeLinecap="round" fill="none" />
    <path d="M 142 150 Q 178 135 170 98 Q 165 82 152 88" stroke="#FFB703" strokeWidth="10" strokeLinecap="round" fill="none" />
    <ellipse cx="105" cy="145" rx="44" ry="34" fill="#FFFDF9" stroke="#2B213A" strokeWidth="4" />
    <path d="M 122 118 C 138 122 146 138 140 150 C 130 148 120 135 122 118 Z" fill="#8D6E63" />
    <rect x="74" y="166" width="16" height="18" rx="8" fill="#FFFDF9" stroke="#2B213A" strokeWidth="3.5" />
    <rect x="118" y="166" width="16" height="18" rx="8" fill="#FFFDF9" stroke="#2B213A" strokeWidth="3.5" />
    <polygon points="56,72 44,24 84,48" fill="#FFB703" stroke="#2B213A" strokeWidth="4" strokeLinejoin="round" />
    <polygon points="144,72 156,24 116,48" fill="#8D6E63" stroke="#2B213A" strokeWidth="4" strokeLinejoin="round" />
    <polygon points="60,64 52,36 77,51" fill="#FFAFCC" />
    <polygon points="140,64 148,36 123,51" fill="#FFAFCC" />
    <ellipse cx="100" cy="84" rx="50" ry="42" fill="#FFFDF9" stroke="#2B213A" strokeWidth="4" />
    <path d="M 55 72 C 55 48 82 42 96 44 C 92 64 74 74 55 72 Z" fill="#FFB703" />
    <path d="M 145 72 C 145 48 118 42 104 44 C 108 64 126 74 145 72 Z" fill="#8D6E63" />
    <ellipse cx="64" cy="94" rx="9" ry="5.5" fill="#FF8FAB" opacity="0.75" />
    <ellipse cx="136" cy="94" rx="9" ry="5.5" fill="#FF8FAB" opacity="0.75" />
    {mood === 'SLEEPING' ? (
      <>
        <path d="M 68 82 Q 78 90 88 82" stroke="#2B213A" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M 112 82 Q 122 90 132 82" stroke="#2B213A" strokeWidth="4" strokeLinecap="round" fill="none" />
      </>
    ) : (
      <>
        <circle cx="78" cy="80" r="8.5" fill="#2B213A" />
        <circle cx="122" cy="80" r="8.5" fill="#2B213A" />
        <circle cx="75" cy="77" r="3" fill="#FFFFFF" />
        <circle cx="119" cy="77" r="3" fill="#FFFFFF" />
      </>
    )}
    <ellipse cx="100" cy="89" rx="5" ry="3.5" fill="#FF7096" />
    <path d="M 88 96 Q 94 103 100 95 Q 106 103 112 96" stroke="#2B213A" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    <line x1="42" y1="84" x2="56" y2="87" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
    <line x1="42" y1="95" x2="56" y2="94" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
    <line x1="158" y1="84" x2="144" y2="87" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
    <line x1="158" y1="95" x2="144" y2="94" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
    <path d="M 68 118 Q 100 128 132 118" stroke="#FF5964" strokeWidth="7" strokeLinecap="round" fill="none" />
    <circle cx="100" cy="124" r="7" fill="#FFD166" stroke="#2B213A" strokeWidth="2.5" />
  </svg>
);

// 3) POKI 魔性柴犬 (Cheems 持刀盾精緻版)
export const CartoonPokiDog = ({ mood, isWalking }) => (
  <svg viewBox="0 0 250 200" className="h-full w-full drop-shadow-[0_6px_0_rgba(43,33,58,0.22)]">
    <g
      style={{
        transform: isWalking ? 'translateY(2px) rotate(-10deg)' : 'none',
        transformOrigin: '152px 158px',
        transition: 'transform 0.18s ease-in-out',
      }}
    >
      <path d="M 146 152 L 141 170 C 139 175 141 180 146 180 L 159 180 C 165 180 170 177 168 172 L 160 152 Z" fill="#C97A3E" stroke="#2B213A" strokeWidth="3.8" strokeLinejoin="round" />
      <line x1="155" y1="179" x2="155" y2="174" stroke="#2B213A" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="163" y1="179" x2="163" y2="174" stroke="#2B213A" strokeWidth="2.5" strokeLinecap="round" />
    </g>

    <ellipse cx="120" cy="122" rx="64" ry="48" fill="#E6A15C" stroke="#2B213A" strokeWidth="4.5" />
    <path d="M 62 128 C 62 156 88 168 120 168 C 148 168 174 154 178 130 C 154 134 134 126 112 124 C 90 122 74 128 62 128 Z" fill="#FFF3D6" />
    <path d="M 76 92 C 92 74 148 74 166 96 C 176 108 178 124 166 132 C 152 122 138 106 114 102 C 94 98 82 102 76 92 Z" fill="#C97A3E" opacity="0.7" />

    <g style={{ transform: isWalking ? 'translateY(2px) rotate(-12deg)' : 'none', transformOrigin: '75px 155px', transition: 'transform 0.18s ease-in-out' }}>
      <path d="M 65 155 Q 50 165 55 180 Q 60 188 75 185 Q 88 182 85 155 Z" fill="#F3C68F" stroke="#2B213A" strokeWidth="4" strokeLinejoin="round" />
      <path d="M 63 180 Q 70 184 77 180" stroke="#2B213A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </g>

    <g style={{ transform: isWalking ? 'translateY(-4px) rotate(12deg)' : 'none', transformOrigin: '165px 155px', transition: 'transform 0.18s ease-in-out' }}>
      <path d="M 175 155 Q 190 165 185 180 Q 180 188 165 185 Q 152 182 155 155 Z" fill="#F3C68F" stroke="#2B213A" strokeWidth="4" strokeLinejoin="round" />
      <path d="M 177 180 Q 170 184 163 180" stroke="#2B213A" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </g>

    <path d="M 142 92 Q 154 84 156 98 Q 148 104 142 92 Z" fill="#A65E2E" stroke="#2B213A" strokeWidth="3" />
    <ellipse cx="75" cy="133" rx="8" ry="4.5" fill="#FF8FAB" opacity="0.75" />
    <ellipse cx="132" cy="131" rx="8" ry="4.5" fill="#FF8FAB" opacity="0.75" />

    {mood === 'SLEEPING' ? (
      <>
        <path d="M 78 115 Q 85 121 92 115" stroke="#2B213A" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M 110 114 Q 117 120 124 114" stroke="#2B213A" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      </>
    ) : (
      <>
        <circle cx="85" cy="113" r="6" fill="#2B213A" />
        <circle cx="117" cy="112" r="6" fill="#2B213A" />
        <circle cx="83" cy="111" r="2" fill="#FFFFFF" />
        <circle cx="115" cy="110" r="2" fill="#FFFFFF" />
      </>
    )}

    <ellipse cx="94" cy="126" rx="7.5" ry="5.5" fill="#2B213A" />
    <ellipse cx="92" cy="124" rx="2.5" ry="1.5" fill="#FFFFFF" opacity="0.6" />
    <path d="M 80 137 Q 95 147 118 136" stroke="#2B213A" strokeWidth="3.8" strokeLinecap="round" fill="none" />

    <g style={{ transform: isWalking || mood === 'HAPPY' ? 'rotate(-8deg)' : 'rotate(0deg)', transformOrigin: '58px 128px', transition: 'transform 0.25s ease-in-out' }}>
      <path d="M 60 124 L 38 124" stroke="#2B213A" strokeWidth="14" strokeLinecap="round" />
      <path d="M 60 124 L 38 124" stroke="#F3C68F" strokeWidth="8" strokeLinecap="round" />
      <rect x="31" y="114" width="11" height="36" rx="5" fill="#3D314A" stroke="#2B213A" strokeWidth="3.5" transform="rotate(-10 36 132)" />
      <path d="M 24 114 L 46 110 L 42 42 C 40 24 28 14 22 12 C 16 32 16 74 24 114 Z" fill="#E2E8F0" stroke="#2B213A" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M 24 26 C 21 48 21 78 26 105" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <circle cx="38" cy="120" r="4.5" fill="#F3C68F" stroke="#2B213A" strokeWidth="2.5" />
      <circle cx="39" cy="128" r="4.5" fill="#F3C68F" stroke="#2B213A" strokeWidth="2.5" />
    </g>

    <g style={{ transform: isWalking || mood === 'HAPPY' ? 'rotate(6deg)' : 'rotate(0deg)', transformOrigin: '180px 124px', transition: 'transform 0.25s ease-in-out' }}>
      <path d="M 178 122 L 194 122" stroke="#2B213A" strokeWidth="13" strokeLinecap="round" />
      <path d="M 178 122 L 194 122" stroke="#F3C68F" strokeWidth="7" strokeLinecap="round" />
      <path d="M 188 74 L 214 58 L 234 74 L 230 144 L 212 174 L 190 144 Z" fill="#6C757D" stroke="#2B213A" strokeWidth="4" strokeLinejoin="round" />
      <path d="M 193 78 L 214 64 L 229 78 L 225 140 L 212 165 L 195 140 Z" fill="none" stroke="#FFD166" strokeWidth="3.5" strokeLinejoin="round" />
      <line x1="213" y1="66" x2="212" y2="164" stroke="#FFD166" strokeWidth="4" />
      <line x1="194" y1="112" x2="229" y2="112" stroke="#FFD166" strokeWidth="4" />
      <circle cx="212" cy="112" r="10" fill="#FFD166" stroke="#2B213A" strokeWidth="3" />
    </g>
  </svg>
);

// 4) KERO 軟萌大眼青蛙
export const CartoonKeroFrog = ({ mood }) => (
  <svg viewBox="0 0 200 200" className="h-full w-full drop-shadow-[0_6px_0_rgba(43,33,58,0.22)]">
    <ellipse cx="100" cy="144" rx="48" ry="34" fill="#80ED99" stroke="#2B213A" strokeWidth="4" />
    <ellipse cx="100" cy="148" rx="32" ry="23" fill="#FAEDCD" />
    <ellipse cx="66" cy="174" rx="18" ry="9" fill="#57CC99" stroke="#2B213A" strokeWidth="3.5" />
    <ellipse cx="134" cy="174" rx="18" ry="9" fill="#57CC99" stroke="#2B213A" strokeWidth="3.5" />
    <circle cx="72" cy="52" r="24" fill="#80ED99" stroke="#2B213A" strokeWidth="4" />
    <circle cx="128" cy="52" r="24" fill="#80ED99" stroke="#2B213A" strokeWidth="4" />
    <ellipse cx="100" cy="94" rx="58" ry="42" fill="#80ED99" stroke="#2B213A" strokeWidth="4" />
    <ellipse cx="100" cy="86" rx="52" ry="34" fill="#80ED99" />
    <circle cx="72" cy="52" r="16" fill="#FFFFFF" stroke="#2B213A" strokeWidth="3" />
    <circle cx="128" cy="52" r="16" fill="#FFFFFF" stroke="#2B213A" strokeWidth="3" />
    {mood === 'SLEEPING' ? (
      <>
        <path d="M 62 52 Q 72 60 82 52" stroke="#2B213A" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M 118 52 Q 128 60 138 52" stroke="#2B213A" strokeWidth="4" strokeLinecap="round" fill="none" />
      </>
    ) : (
      <>
        <circle cx="74" cy="52" r="8" fill="#2B213A" />
        <circle cx="126" cy="52" r="8" fill="#2B213A" />
        <circle cx="71" cy="48" r="3" fill="#FFFFFF" />
        <circle cx="123" cy="48" r="3" fill="#FFFFFF" />
      </>
    )}
    <ellipse cx="60" cy="95" rx="11" ry="6.5" fill="#FF8FAB" opacity="0.85" />
    <ellipse cx="140" cy="95" rx="11" ry="6.5" fill="#FF8FAB" opacity="0.85" />
    <path d="M 78 96 Q 100 116 122 96" stroke="#2B213A" strokeWidth="4" strokeLinecap="round" fill="none" />
  </svg>
);

export const CartoonPetSprite = ({
  petType,
  mood,
  hat,
  activeToy,
  isWalking,
  isSliding = false,
  facing = 1,
}) => {
  const [isCelebrating, setIsCelebrating] = useState(false);

  useEffect(() => {
    let timerId = null;
    const handleCelebrate = () => {
      setIsCelebrating(true);
      if (timerId) clearTimeout(timerId);
      timerId = setTimeout(() => {
        setIsCelebrating(false);
      }, 3500);
    };

    window.addEventListener('pawket-celebrate-cat', handleCelebrate);
    return () => {
      window.removeEventListener('pawket-celebrate-cat', handleCelebrate);
      if (timerId) clearTimeout(timerId);
    };
  }, []);

  const isBlackCatMemeActive =
    isCelebrating ||
    ((!petType || petType === 'BLACK_CAT') && (isSliding || mood === 'PLAYING'));

  return (
    <div className="relative flex flex-col items-center justify-center">
      {isCelebrating && (
        <div className="pointer-events-none absolute -top-12 z-30 animate-bounce rounded-full border-2 border-[#2B213A] bg-[#FFD166] px-2.5 py-0.5 text-xs font-black shadow-[0_2px_0_#2B213A]">
          🎉
        </div>
      )}
      {hat && (
        <div className="pointer-events-none absolute -top-6 z-20 animate-bounce text-3xl drop-shadow-[0_2px_0_#2B213A]">
          {hat === 'hat_party' && '🎉'}
          {hat === 'hat_glasses' && '🕶️'}
          {hat === 'hat_crown' && '👑'}
        </div>
      )}
      {mood === 'PLAYING' && activeToy && (
        <div className="pointer-events-none absolute -left-7 bottom-1 z-20 animate-bounce text-3xl drop-shadow-[0_2px_0_#2B213A]">
          {activeToy === 'toy_ball' && '⚽'}
          {activeToy === 'toy_duck' && '🦆'}
          {activeToy === 'toy_arcade' && '🕹️'}
        </div>
      )}
      {mood === 'SLEEPING' && (
        <div className="animate-zzz pointer-events-none absolute -right-2 -top-6 z-30 rounded-full border-2 border-[#2B213A] bg-white px-2 py-0.5 text-xs font-black text-[#4361EE] shadow-[0_2px_0_#2B213A]">
          Zzz...
        </div>
      )}
      {mood === 'ANGRY' && (
        <div className="animate-anger pointer-events-none absolute -right-1 -top-6 z-30 text-2xl">
          💢
        </div>
      )}
      {mood === 'HAPPY' && !isWalking && (
        <div className="pointer-events-none absolute -right-1 -top-4 z-30 animate-bounce text-lg font-black text-[#FF5964] drop-shadow-[0_2px_0_#fff]">
          ♪
        </div>
      )}

      <div
        className={isWalking ? 'animate-walk-bob' : 'animate-gentle-bounce'}
        style={{
          transform: facing === -1 ? 'scaleX(-1)' : 'none',
          transition: 'transform 140ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      >
        <div
          className={`relative flex items-center justify-center ${
            isBlackCatMemeActive ? 'h-32 w-32' : 'h-24 w-24'
          } ${isWalking || mood === 'HAPPY' || isCelebrating ? 'animate-hug' : ''}`}
        >
          {isBlackCatMemeActive ? (
            <GreenScreenCatVideo
              src="/meme-cat.mp4"
              active={true}
              mood={mood}
            />
          ) : petType === 'CAT' ? (
            <CartoonMomoCat mood={mood} />
          ) : petType === 'DOG' ? (
            <CartoonPokiDog mood={mood} isWalking={isWalking} />
          ) : petType === 'FROG' ? (
            <CartoonKeroFrog mood={mood} />
          ) : (
            <CartoonJinxBlackCat mood={mood} />
          )}
        </div>
      </div>
    </div>
  );
};