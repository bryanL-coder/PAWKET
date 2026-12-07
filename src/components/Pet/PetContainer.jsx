import React, { useRef, useState, useEffect } from 'react';
import { CartoonPetSprite } from './PetSprite';
import { usePawketStore } from '../../store/usePawketStore';
import { getCopy } from '../../utils/i18n';

const playTone = (freq = 880, duration = 0.1) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
};

export const PetContainer = ({ language: propLanguage = 'zh-HK' }) => {
  const {
    petPos: rawPos,
    setPetPos,
    petMood = 'HAPPY',
    setPetMood,
    isWalking = false,
    setIsWalking,
    petFacing = 1,
    setPetFacing,
    currentPet = 'BLACK_CAT',
    equippedHat,
    selectedToy,
    happiness,
    setSocialInvite,
    socialInvite,
  } = usePawketStore();

  const [language, setLanguage] = useState(propLanguage);

  useEffect(() => {
    setLanguage(propLanguage);
  }, [propLanguage]);

  useEffect(() => {
    const onLang = (e) => {
      if (e.detail?.code) setLanguage(e.detail.code);
    };
    window.addEventListener('pawket-language-change', onLang);
    return () => window.removeEventListener('pawket-language-change', onLang);
  }, []);

  const t = getCopy(language);

  const petPos =
    rawPos && Number.isFinite(rawPos.x) && Number.isFinite(rawPos.y)
      ? rawPos
      : { x: 150, y: 300 };

  const [isDragging, setIsDragging] = useState(false);
  const [isSliding, setIsSliding] = useState(false);
  const [hearts, setHearts] = useState([]);

  const petBoxRef = useRef(null);
  const posRef = useRef({ x: petPos.x, y: petPos.y });
  const dragRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    offsetX: 0,
    offsetY: 0,
    pointerId: null,
  });
  const slideRef = useRef({ raf: null, active: false });
  const velRef = useRef({ vx: 0, vy: 0 });
  const lastMoveRef = useRef({ x: 0, y: 0, t: 0 });
  const walkRef = useRef({ raf: null, active: false });

  const updateDOM = (x, y) => {
    if (petBoxRef.current) {
      petBoxRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
  };

  const clampPos = (x, y) => {
    const el = petBoxRef.current;
    const w = el ? el.offsetWidth : 96;
    const h = el ? el.offsetHeight : 96;
    return {
      x: Math.min(Math.max(0, x), Math.max(0, window.innerWidth - w - 4)),
      y: Math.min(Math.max(0, y), Math.max(0, window.innerHeight - h - 4)),
    };
  };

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

      const nextX = posRef.current.x + vx * dt;
      const nextY = posRef.current.y + vy * dt;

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

  const handlePetClick = () => {
    playTone(880, 0.15);
    const newHeart = {
      id: Date.now(),
      x: posRef.current.x + 30,
      y: posRef.current.y - 20,
    };
    setHearts((prev) => [...prev, newHeart]);
    setTimeout(
      () => setHearts((prev) => prev.filter((h) => h.id !== newHeart.id)),
      1200
    );

    usePawketStore.setState({ happiness: Math.min(100, happiness + 8) });
    setPetMood('HAPPY');

    if (Math.random() < 0.35 && !socialInvite) {
      const randomNames = ['阿明', 'Jessica', 'KEN', '小美', '阿豪'];
      const randomPets = [
        '🐈‍⬛ Jinx 黑貓',
        '🐕 柴柴 POKI',
        '🐱 三花貓 Momo',
        '🐸 大眼蛙 Kero',
      ];
      setSocialInvite({
        friendName: randomNames[Math.floor(Math.random() * randomNames.length)],
        friendPet: randomPets[Math.floor(Math.random() * randomPets.length)],
      });
      playTone(900, 0.2, 'triangle');
      setTimeout(() => playTone(1200, 0.3, 'sine'), 150);
    }
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();

    stopWalking();
    stopSliding();
    const rect = e.currentTarget.getBoundingClientRect();

    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      pointerId: e.pointerId,
    };

    velRef.current = { vx: 0, vy: 0 };
    lastMoveRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    e.stopPropagation();
    e.preventDefault();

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

    const nextPos = clampPos(
      e.clientX - drag.offsetX,
      e.clientY - drag.offsetY
    );
    posRef.current = nextPos;
    updateDOM(nextPos.x, nextPos.y);
  };

  const handlePointerUp = (e) => {
    const drag = dragRef.current;
    if (!drag.active) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(drag.pointerId);
    } catch {}

    dragRef.current = { ...drag, active: false, pointerId: null };
    setIsDragging(false);

    if (drag.moved) {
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
      handlePetClick();
    }
  };

  useEffect(() => {
    updateDOM(posRef.current.x, posRef.current.y);
  }, []);

  const statusText = isDragging
    ? t.draggingHint
    : isSliding
    ? t.slidingHint
    : isWalking
    ? t.walkingHint
    : t.interactHint;

  return (
    <>
      <div
        ref={petBoxRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className={`fixed left-0 top-0 z-40 cursor-grab select-none touch-none ${
          isDragging ? 'z-50 scale-110 cursor-grabbing' : ''
        }`}
        style={{ willChange: 'transform', touchAction: 'none' }}
      >
        <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-2 border-[#2B213A] bg-white px-2.5 py-0.5 text-[10px] font-black text-[#2B213A] shadow-[0_2px_0_#2B213A]">
          {statusText}
        </div>

        <CartoonPetSprite
          petType={currentPet}
          mood={petMood}
          hat={equippedHat}
          activeToy={selectedToy}
          isWalking={isWalking}
          facing={petFacing}
        />
      </div>

      {hearts.map((h) => (
        <div
          key={h.id}
          className="animate-heart pointer-events-none fixed z-[100] text-2xl drop-shadow-[0_2px_0_#fff]"
          style={{ left: h.x, top: h.y }}
        >
          💖
        </div>
      ))}
    </>
  );
};