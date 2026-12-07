import React, { useEffect, useRef, useState } from 'react';
import { usePawketStore } from '../../store/usePawketStore';
import { PET_DEFINITIONS} from '../../data/constants';

export const GardenTab = () => {
  // 增加 inventory 和 setCurrentPet
  const { currentPet, happiness, setPetMood, inventory, setCurrentPet } = usePawketStore();
  const roomRef = useRef(null);
  const [isSwitchOpen, setIsSwitchOpen] = useState(false);

  // 计算已解锁的宠物
  const allPets = Object.values(PET_DEFINITIONS);

  useEffect(() => {
    if (!roomRef.current) return;
    setTimeout(() => {
      const rect = roomRef.current.getBoundingClientRect();
      window.dispatchEvent(new CustomEvent('pet-walk-to', {
        detail: { x: rect.left + rect.width / 2 - 48, y: rect.top + rect.height * 0.55, instant: true }
      }));
    }, 100);
  }, []);

  const triggerPetWalk = (e, name) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const targetX = rect.left + rect.width / 2 - 20; 
    const targetY = rect.top - 20; 
    window.dispatchEvent(new CustomEvent('pet-walk-to', { detail: { x: targetX, y: targetY, label: name, instant: false } }));
  };

  const handleSwitchPet = (petType) => {
    setCurrentPet(petType);
    setIsSwitchOpen(false);
  };

  return (
    <div className="w-full relative">
      {/* 宠物状态栏 */}
      <div className="mb-4 cartoon-card bg-[#FFFDF9] p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-10 h-10 rounded-xl bg-white border-2 border-[#2B213A] flex items-center justify-center text-xl shadow-[0_2px_0_#2B213A]">
            {PET_DEFINITIONS[currentPet]?.icon}
          </span>
          <div>
            <p className="text-sm font-black text-[#2B213A]">{PET_DEFINITIONS[currentPet]?.name}</p>
            <p className="text-[10px] font-bold text-[#4A6B70]">好感度: {happiness}%</p>
          </div>
        </div>
        <button 
          onClick={() => setIsSwitchOpen(true)}
          className="cartoon-btn bg-[#FFD166] px-3 py-1.5 text-xs font-black"
        >
          🔄 切換
        </button>
      </div>

      {/* 房间主体区域 (保持上次的立体设计) */}
      <div ref={roomRef} className="cartoon-card bg-[#FDF4E3] relative overflow-hidden min-h-[460px] flex flex-col shadow-[0_10px_0_#2B213A]">
        {/* 窗户与窗帘 */}
        <div className="absolute top-8 left-1/2 -translate-x-1/2 w-48 h-32 bg-[#BDE0FE] border-[3px] border-[#2B213A] rounded-t-full flex flex-col overflow-hidden shadow-inner">
          <div className="absolute top-0 bottom-0 left-1/2 w-1.5 bg-[#2B213A] -translate-x-1/2 z-10"></div>
          <div className="absolute top-1/2 left-0 right-0 h-1.5 bg-[#2B213A] -translate-y-1/2 z-10"></div>
          <div className="w-full h-full bg-gradient-to-b from-[#90E0EF] to-[#CAF0F8] relative">
             <div className="absolute top-4 left-4 w-6 h-6 rounded-full bg-[#FFD166]"></div>
             <div className="absolute bottom-0 w-full h-8 bg-[#95D5B2] rounded-t-[50%] scale-150"></div>
          </div>
          <div className="absolute top-0 left-0 w-8 h-full bg-[#FFAFCC] border-r-[3px] border-[#2B213A] rounded-r-lg z-0 shadow-md"></div>
          <div className="absolute top-0 right-0 w-8 h-full bg-[#FFAFCC] border-l-[3px] border-[#2B213A] rounded-l-lg z-0 shadow-md"></div>
        </div>

        <div className="absolute inset-x-0 top-0 h-[55%] opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#2B213A 1px, transparent 1px)', backgroundSize: '16px 16px' }}></div>

        {/* 互动家具区 */}
        <div className="absolute bottom-24 left-0 w-full px-6 flex justify-between items-end z-10">
          <div className="flex flex-col items-center gap-2 cursor-pointer group relative" onClick={(e) => { triggerPetWalk(e, "小窩"); setPetMood("SLEEPING"); }}>
            <div className="w-20 h-14 bg-[#FFD166] rounded-[50%] border-[3px] border-[#2B213A] flex items-center justify-center shadow-[0_6px_0_#2B213A] group-hover:-translate-y-1 transition-transform relative">
              <div className="absolute -top-2 w-16 h-8 bg-white rounded-full border-[3px] border-[#2B213A]"></div>
              <span className="absolute -top-6 text-xl">💤</span>
            </div>
            <span className="text-[10px] font-black bg-white px-2.5 py-1 rounded-full border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A]">溫暖小窩</span>
          </div>

          <div className="flex flex-col items-center gap-2 cursor-pointer group relative" onClick={(e) => { triggerPetWalk(e, "玩具箱"); setPetMood("PLAYING"); setTimeout(() => setPetMood("HAPPY"), 3000); }}>
            <div className="w-16 h-16 bg-[#80ED99] rounded-xl border-[3px] border-[#2B213A] flex items-center justify-center shadow-[0_6px_0_#2B213A] group-hover:-translate-y-1 transition-transform relative">
              <span className="text-2xl">🧸</span>
              <span className="absolute -top-3 -right-2 text-xl">✨</span>
            </div>
            <span className="text-[10px] font-black bg-white px-2.5 py-1 rounded-full border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A]">玩具箱</span>
          </div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer group z-10" onClick={(e) => triggerPetWalk(e, "食盆")}>
          <div className="w-20 h-10 bg-[#4CC9F0] rounded-b-full border-[3px] border-t-0 border-[#2B213A] flex items-center justify-center shadow-[0_6px_0_#2B213A] group-hover:-translate-y-1 transition-transform relative">
            <span className="text-xl -mt-4">🍖</span>
            <div className="absolute -bottom-2 w-12 h-2 bg-black/10 rounded-full blur-sm"></div>
          </div>
          <span className="text-[10px] font-black bg-white px-2.5 py-1 rounded-full border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A]">美味食盆</span>
        </div>

        {/* 地板系统 */}
        <div className="absolute bottom-0 w-full h-[38%] bg-[#E2B98F] border-t-[4px] border-[#2B213A] z-0">
          <div className="w-full h-full opacity-30" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 20px, #8B5A2B 20px, #8B5A2B 22px)' }}></div>
          <div className="absolute top-0 bottom-0 left-1/3 w-[2px] bg-[#8B5A2B] opacity-40"></div>
          <div className="absolute top-0 bottom-0 left-2/3 w-[2px] bg-[#8B5A2B] opacity-40"></div>
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-48 h-24 bg-[#FF8FAB] rounded-[50%] border-[3px] border-[#2B213A] shadow-[0_4px_0_#2B213A] flex items-center justify-center">
             <div className="w-36 h-14 rounded-[50%] border-2 border-dashed border-white opacity-40"></div>
          </div>
        </div>

        <div className="absolute bottom-2 left-4 text-3xl z-10">🪴</div>
        <div className="absolute bottom-2 right-4 text-3xl z-10">📦</div>
      </div>

      {/* ==========================================
          切换宠物弹窗
         ========================================== */}
      {isSwitchOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2B213A]/50 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="cartoon-card bg-[#FFFDF9] w-full max-w-sm p-5 animate-in zoom-in-95">
            <h3 className="text-center text-lg font-black text-[#2B213A] mb-4">選擇陪伴寵物</h3>
            
            <div className="grid grid-cols-2 gap-3 mb-4">
              {allPets.map(pet => (
                <div 
                  key={pet.id}
                  onClick={() => handleSwitchPet(pet.id)}
                  className={`p-3 flex flex-col items-center gap-2 cursor-pointer rounded-2xl border-[3px] transition-all ${
                    currentPet === pet.id 
                      ? 'border-[#FF477E] bg-[#FFF0F6] shadow-[0_4px_0_#FF477E]' 
                      : 'border-[#2B213A] bg-white hover:bg-gray-50'
                  }`}
                >
                  <span className="text-4xl">{pet.icon}</span>
                  <span className="text-xs font-black text-[#2B213A]">{pet.name}</span>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setIsSwitchOpen(false)}
              className="w-full cartoon-btn bg-[#E5E7EB] py-2 text-xs font-black text-gray-600"
            >
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
};