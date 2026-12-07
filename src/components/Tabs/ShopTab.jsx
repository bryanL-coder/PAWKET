import React from 'react';
import { usePawketStore } from '../../store/usePawketStore';
import { SHOP_ITEMS } from '../../data/constants';

export const ShopTab = () => {
  const { coins, inventory, equippedHat, currentPet, buyOrEquipItem } = usePawketStore();

  return (
    <div className="space-y-3.5">
      <div className="cartoon-card bg-[#FFE5EC] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white border-[2.5px] border-[#2B213A] flex items-center justify-center text-2xl shadow-[0_3px_0_#2B213A]">
              🛍️
            </div>
            <div>
              <h2 className="text-base font-black text-[#2B213A]">PAWKET 萌寵雜貨店</h2>
              <p className="text-[11px] font-bold text-[#6E6282]">買玩具、換可愛帽子、領養新夥伴！</p>
            </div>
          </div>
          <div className="cartoon-pill bg-[#FFD166] px-3 py-1 text-sm font-black">
            🪙 {coins}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {SHOP_ITEMS.map((item) => {
          const isOwned = inventory.includes(item.id);
          const isEquippedHat = equippedHat === item.id;
          const isCurrentPet = currentPet === item.petType;

          return (
            <div key={item.id} className="cartoon-card bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-[#2B213A] bg-[#F8F2FC] text-2xl p-2.5 shadow-[0_3px_0_#2B213A]">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-extrabold bg-[#BDE0FE] px-2 py-0.5 rounded-full border border-[#2B213A]">
                        {item.category}
                      </span>
                      <h3 className="text-sm font-black truncate">{item.name}</h3>
                    </div>
                    <p className="text-[11px] font-bold text-[#6E6282] mt-1 leading-snug">{item.desc}</p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {!isOwned && (
                    <p className="text-xs font-black text-[#D97706] mb-1">🪙 {item.price}</p>
                  )}

                  <button
                    onClick={() => buyOrEquipItem(item)}
                    className={`px-3.5 py-2 cartoon-btn text-xs font-black cursor-pointer ${
                      isCurrentPet || isEquippedHat
                        ? "bg-[#FFAFCC] text-[#2B213A]"
                        : isOwned
                        ? "bg-[#80ED99] text-[#2B213A]"
                        : "bg-[#FFD166] text-[#2B213A]"
                    }`}
                  >
                    {isCurrentPet
                      ? "✓ 陪伴中"
                      : isEquippedHat
                      ? "✓ 穿戴中"
                      : isOwned
                      ? "使用"
                      : "購買"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};