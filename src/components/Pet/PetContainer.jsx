import React, { useRef, useState, useEffect } from 'react';
import { CartoonPetSprite } from './PetSprite';
import { usePawketStore } from '../../store/usePawketStore';

// 简单的音效生成器 (防止没有音频文件)
const playTone = (freq = 880, duration = 0.1) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
};

// 卡通狗狗：好樣的布魯斯
const BruceDogSprite = ({ mood = "HAPPY", isWalking = false, facing = 1 }) => {
  return (
    <div
      className={`relative w-24 h-24 flex items-center justify-center pointer-events-none select-none ${
        isWalking ? "animate-bounce" : ""
      }`}
      style={{ transform: `scaleX(${facing})` }}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible drop-shadow-[0_4px_0_rgba(43,33,58,0.3)]">
        {/* 尾巴 */}
        <path
          d="M86 76 Q106 60 100 44 Q92 48 84 66"
          fill="#E5A95C"
          stroke="#2B213A"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* 身體 */}
        <ellipse cx="62" cy="82" rx="26" ry="20" fill="#F4C27A" stroke="#2B213A" strokeWidth="4" />
        {/* 淺色胸毛 */}
        <ellipse cx="46" cy="84" rx="11" ry="13" fill="#FFF7E6" />
        {/* 後腿 & 前腿 */}
        <rect x="44" y="94" width="10" height="14" rx="5" fill="#E5A95C" stroke="#2B213A" strokeWidth="3.5" />
        <rect x="70" y="94" width="10" height="14" rx="5" fill="#E5A95C" stroke="#2B213A" strokeWidth="3.5" />
        {/* 頭部 */}
        <circle cx="54" cy="54" r="24" fill="#F4C27A" stroke="#2B213A" strokeWidth="4" />
        {/* 垂耳 */}
        <ellipse cx="32" cy="58" rx="8" ry="15" transform="rotate(14 32 58)" fill="#C88237" stroke="#2B213A" strokeWidth="3.5" />
        <ellipse cx="76" cy="58" rx="8" ry="15" transform="rotate(-14 76 58)" fill="#C88237" stroke="#2B213A" strokeWidth="3.5" />
        {/* 淺色口鼻區 */}
        <ellipse cx="54" cy="62" rx="13" ry="9" fill="#FFF7E6" />
        {/* 眉毛（好樣的氣勢） */}
        <path d="M40 43 L48 46" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
        <path d="M68 43 L60 46" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
        {/* 眼睛 */}
        {mood === "SLEEPING" ? (
          <>
            <path d="M41 51 Q45 54 49 51" fill="none" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
            <path d="M59 51 Q63 54 67 51" fill="none" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="45" cy="51" r="4" fill="#2B213A" />
            <circle cx="63" cy="51" r="4" fill="#2B213A" />
            <circle cx="46.5" cy="49.5" r="1.4" fill="#FFFFFF" />
            <circle cx="64.5" cy="49.5" r="1.4" fill="#FFFFFF" />
          </>
        )}
        {/* 腮紅 */}
        <ellipse cx="37" cy="58" rx="4.5" ry="2.5" fill="#FF9EBB" opacity="0.75" />
        <ellipse cx="71" cy="58" rx="4.5" ry="2.5" fill="#FF9EBB" opacity="0.75" />
        {/* 鼻頭 & 微笑嘴巴 */}
        <ellipse cx="54" cy="59" rx="4" ry="2.8" fill="#2B213A" />
        <path d="M48 64 Q54 70 60 64" fill="none" stroke="#2B213A" strokeWidth="3" strokeLinecap="round" />
        {/* 紅色項圈 & 金牌 */}
        <path d="M36 74 Q54 83 72 74" fill="none" stroke="#FF5D8F" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="54" cy="81" r="4.5" fill="#FFD166" stroke="#2B213A" strokeWidth="2.5" />
      </svg>
    </div>
  );
};

export const PetContainer = () => {
  const { 
    petPos: rawPos, setPetPos, 
    petMood = "HAPPY", setPetMood, 
    isWalking = false, setIsWalking, 
    petFacing = 1, setPetFacing, 
    currentPet = "BLACK_CAT", // 兜底：如果没有宠物，默认黑猫
    equippedHat, selectedToy, happiness,
    setSocialInvite, socialInvite
  } = usePawketStore();

  // 终极防御：如果坐标丢失或为 NaN，直接给个默认值
   const petPos = (rawPos && Number.isFinite(rawPos.x) && Number.isFinite(rawPos.y)) 
    ? rawPos 
    : { x: 150, y: 300 };
  // 加上这行防御代码！
  const [isDragging, setIsDragging] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [hearts, setHearts] = useState([]); // 记录屏幕上的爱心
  
  const petBoxRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const posRef = useRef({ x: petPos.x, y: petPos.y });
  const dragRef = useRef({ active: false, moved: false, startX: 0, startY: 0, offsetX: 0, offsetY: 0, pointerId: null });
  const slideRef = useRef({ raf: null, active: false });
  const velRef = useRef({ vx: 0, vy: 0 });
  const lastMoveRef = useRef({ x: 0, y: 0, t: 0 });
  const walkRef = useRef({ raf: null, active: false });
  

  // 更新 DOM 位置
  const updateDOM = (x, y) => {
    if (petBoxRef.current) {
      petBoxRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  };

  // 边界限制
  const clampPos = (x, y) => {
    const el = petBoxRef.current;
    const w = el ? el.offsetWidth : 96;
    const h = el ? el.offsetHeight : 96;
    return {
      x: Math.min(Math.max(0, x), Math.max(0, window.innerWidth - w - 4)),
      y: Math.min(Math.max(0, y), Math.max(0, window.innerHeight - h - 4)),
    };
  };

  // ===== 滑行 =====
  const stopSliding = () => {
    if (slideRef.current.raf) cancelAnimationFrame(slideRef.current.raf);
    slideRef.current.active = false;
    setIsSliding(false);
  };

  const startSlide = (initialVx, initialVy) => {
    stopSliding();
    slideRef.current.active = true;
    setIsSliding(true);

    let vx = initialVx;
    let vy = initialVy;
    let lastTime = performance.now();

    const step = (now) => {
      if (!slideRef.current.active) return;
      const dt = Math.min(now - lastTime, 32);
      lastTime = now;

      const friction = Math.pow(0.92, dt / 16.67); 
      vx *= friction;
      vy *= friction;

      let nextX = posRef.current.x + vx * dt;
      let nextY = posRef.current.y + vy * dt;

      const clamped = clampPos(nextX, nextY);
      
      if (nextX <= 0 || nextX >= window.innerWidth - 100) vx = -vx * 0.6;
      if (nextY <= 0 || nextY >= window.innerHeight - 100) vy = -vy * 0.6;

      posRef.current = clamped;
      updateDOM(clamped.x, clamped.y);

      if (Math.hypot(vx, vy) > 0.05) {
        slideRef.current.raf = requestAnimationFrame(step);
      } else {
        stopSliding();
        setPetPos(posRef.current);
      }
    };
    slideRef.current.raf = requestAnimationFrame(step);
  };

  // ===== 行走 =====
  const stopWalking = () => {
    if (walkRef.current.raf) {
      cancelAnimationFrame(walkRef.current.raf);
      walkRef.current.raf = null;
    }
    walkRef.current.active = false;
    setIsWalking(false);
  };

  const walkTo = (targetX, targetY) => {
    stopWalking();
    stopSliding();

    walkRef.current.active = true;
    setIsWalking(true);

    const WALK_SPEED = 150; 
    let last = performance.now();

    const step = (now) => {
      if (!walkRef.current.active) return;

      const dt = Math.min(Math.max(now - last, 8), 50);
      last = now;

      const cur = posRef.current;
      const dx = targetX - cur.x;
      const dy = targetY - cur.y;
      const dist = Math.hypot(dx, dy);

      if (dx > 3) setPetFacing(1);
      else if (dx < -3) setPetFacing(-1);

      if (dist <= 2) {
        posRef.current = { x: targetX, y: targetY };
        updateDOM(targetX, targetY);
        setPetPos({ x: targetX, y: targetY });
        walkRef.current.active = false;
        setIsWalking(false);
        return;
      }

      const stepDist = (WALK_SPEED * dt) / 1000;
      if (stepDist >= dist) {
        posRef.current = { x: targetX, y: targetY };
        updateDOM(targetX, targetY);
        setPetPos({ x: targetX, y: targetY });
        walkRef.current.active = false;
        setIsWalking(false);
        return;
      }

      const nextX = cur.x + (dx / dist) * stepDist;
      const nextY = cur.y + (dy / dist) * stepDist;
      
      posRef.current = { x: nextX, y: nextY };
      updateDOM(nextX, nextY);

      walkRef.current.raf = requestAnimationFrame(step);
    };

    walkRef.current.raf = requestAnimationFrame(step);
  };

  // 监听家园的呼叫事件
  useEffect(() => {
    const handleWalkTo = (e) => {
      const { x, y, instant } = e.detail;
      const safeTarget = clampPos(x, y);
      
      if (instant) {
        stopWalking();
        stopSliding();
        posRef.current = safeTarget;
        updateDOM(safeTarget.x, safeTarget.y);
        setPetPos(safeTarget);
      } else {
        walkTo(safeTarget.x, safeTarget.y);
      }
    };
    window.addEventListener('pet-walk-to', handleWalkTo);
    return () => {
      window.removeEventListener('pet-walk-to', handleWalkTo);
      if (walkRef.current.raf) cancelAnimationFrame(walkRef.current.raf);
    };
  }, []);

  // ===== 点击互动逻辑 =====
  const handlePetClick = () => {
    playTone(880, 0.15);
    const newHeart = { id: Date.now(), x: posRef.current.x + 30, y: posRef.current.y - 20 };
    setHearts((prev) => [...prev, newHeart]);
    setTimeout(() => setHearts((prev) => prev.filter((h) => h.id !== newHeart.id)), 1200);

    usePawketStore.setState({ happiness: Math.min(100, happiness + 8) });

    if (petMood === "SLEEPING") {
      setPetMood("HAPPY");
    } else {
      setPetMood("HAPPY");
      // 35% 概率触发交友邀请
      if (Math.random() < 0.35 && !socialInvite) {
        const randomNames = ["阿明", "Jessica", "KEN", "小美", "阿豪"];
        const randomPets = ["🐈‍⬛ 黑貓警長", "🐶 好樣的布魯斯", "🐱 耄耋", "🐸 大眼蛙"];
        setSocialInvite({
          friendName: randomNames[Math.floor(Math.random() * randomNames.length)],
          friendPet: randomPets[Math.floor(Math.random() * randomPets.length)]
        });
        playTone(900, 0.2, "triangle");
        setTimeout(() => playTone(1200, 0.3, "sine"), 150);
      }
    }
  };

  // ===== 拖拽逻辑 =====
  const handlePointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopPropagation(); e.preventDefault();
    
    stopWalking();
    stopSliding();
    const rect = e.currentTarget.getBoundingClientRect();
    
    dragRef.current = {
      active: true, moved: false,
      startX: e.clientX, startY: e.clientY,
      offsetX: e.clientX - rect.left, offsetY: e.clientY - rect.top,
      pointerId: e.pointerId,
    };

    velRef.current = { vx: 0, vy: 0 };
    lastMoveRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    setIsDragging(true);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    e.stopPropagation(); e.preventDefault();

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) drag.moved = true;

    const now = performance.now();
    const dt = now - lastMoveRef.current.t;
    if (dt > 0) {
      const instVx = (e.clientX - lastMoveRef.current.x) / dt;
      const instVy = (e.clientY - lastMoveRef.current.y) / dt;
      const a = 0.5; 
      velRef.current = {
        vx: velRef.current.vx * (1 - a) + instVx * a,
        vy: velRef.current.vy * (1 - a) + instVy * a,
      };
    }
    lastMoveRef.current = { x: e.clientX, y: e.clientY, t: now };

    const nextPos = clampPos(e.clientX - drag.offsetX, e.clientY - drag.offsetY);
    posRef.current = nextPos;
    updateDOM(nextPos.x, nextPos.y);
  };

  const handlePointerUp = (e) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    e.stopPropagation();
    try { e.currentTarget.releasePointerCapture(drag.pointerId); } catch (err) {}

    dragRef.current = { ...drag, active: false, pointerId: null };
    setIsDragging(false);

    if (drag.moved) {
      // 触发滑行
      const idle = performance.now() - lastMoveRef.current.t;
      let { vx, vy } = velRef.current;
      const speed = Math.hypot(vx, vy);

      if (idle < 120 && speed > 0.1) {
        const MAX_V = 2.5; 
        if (speed > MAX_V) {
          vx = (vx / speed) * MAX_V;
          vy = (vy / speed) * MAX_V;
        }
        startSlide(vx, vy);
      } else {
        setPetPos(posRef.current);
      }
    } else {
      // 如果没有移动，视为点击
      handlePetClick();
    }
  };

  useEffect(() => {
    updateDOM(posRef.current.x, posRef.current.y);
  }, []);

  // 即時去背：將 /meme-cat.mp4 的亮綠色背景轉為透明
  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let rafId = null;

    const renderChromaKey = () => {
      if (video.readyState >= 2 && !video.paused && !video.ended) {
        const w = canvas.width;
        const h = canvas.height;
        ctx.drawImage(video, 0, 0, w, h);

        const frame = ctx.getImageData(0, 0, w, h);
        const data = frame.data;

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // 偵測綠幕像素（G 明顯高於 R 與 B）並設為透明
          if (g > 90 && g - r > 45 && g - b > 45) {
            data[i + 3] = 0;
          }
        }

        ctx.putImageData(frame, 0, 0);
      }
      rafId = requestAnimationFrame(renderChromaKey);
    };

    const startPlayback = () => {
      video.play().catch(() => {});
      rafId = requestAnimationFrame(renderChromaKey);
    };

    video.addEventListener("loadeddata", startPlayback);
    if (video.readyState >= 2) startPlayback();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      video.removeEventListener("loadeddata", startPlayback);
    };
  }, []);

  return (
    <>
      <div
        ref={petBoxRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className={`fixed left-0 top-0 z-40 touch-none select-none cursor-grab ${
          isDragging ? "cursor-grabbing scale-110 z-50" : ""
        }`}
        style={{ willChange: "transform", touchAction: "none" }}
      >
        <div className="absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap bg-white text-[#2B213A] border-2 border-[#2B213A] rounded-full text-[10px] font-black px-2.5 py-0.5 shadow-[0_2px_0_#2B213A] pointer-events-none">
          {isDragging
            ? "🖐️ 抓到我啦～"
            : isSliding
            ? "💨 溜滑梯中！"
            : isWalking
            ? "🐾 散步中..."
            : ["DOG", "SHIBA", "POKI", "BRUCE"].includes(String(currentPet).toUpperCase())
            ? "🐶 好樣的布魯斯"
            : "🐾 點擊互動 / 拖我走"}
        </div>

        {currentPet === "BLACK_CAT" ? (
          <div
            className="relative w-24 h-28 flex items-center justify-center pointer-events-none"
            style={{ transform: `scaleX(${petFacing})` }}
          >
            <video
              ref={videoRef}
              src="/meme-cat.mp4"
              autoPlay
              loop
              muted
              playsInline
              className="hidden"
            />
            <canvas
              ref={canvasRef}
              width={144}
              height={192}
              className="w-full h-full object-contain drop-shadow-[0_4px_0_rgba(43,33,58,0.35)]"
            />
          </div>
        ) : ["DOG", "SHIBA", "POKI", "BRUCE"].includes(String(currentPet).toUpperCase()) ? (
          <BruceDogSprite
            mood={petMood}
            isWalking={isWalking}
            facing={petFacing}
          />
        ) : (
          <CartoonPetSprite
            petType={currentPet}
            mood={petMood}
            hat={equippedHat}
            activeToy={selectedToy}
            isWalking={isWalking}
            facing={petFacing}
          />
        )}
      </div>

      {/* 爱心特效渲染层 */}
      {hearts.map((h) => (
        <div
          key={h.id}
          className="fixed z-[100] text-2xl pointer-events-none animate-heart drop-shadow-[0_2px_0_#fff]"
          style={{ left: h.x, top: h.y }}
        >
          💖
        </div>
      ))}
    </>
  );
};