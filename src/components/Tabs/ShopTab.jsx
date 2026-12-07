import React from 'react';
import { usePawketStore } from '../../store/usePawketStore';
import { SHOP_ITEMS, localizeItem } from '../../data/constants';
import { getCopy } from '../../utils/i18n';

export const ShopTab = ({ language = 'zh-HK' }) => {
  const {
    coins,
    inventory,
    equippedHat,
    currentPet,
    buyOrEquipItem,
    setPetMood,
  } = usePawketStore();

  const t = getCopy(language);

  const handleItemAction = (item) => {
    buyOrEquipItem(item);
    setPetMood?.('HAPPY');
    window.dispatchEvent(
      new CustomEvent('pawket-celebrate-cat', {
        detail: { source: 'SHOP', item },
      })
    );
  };

  return (
    <div className="space-y-3.5">
      <div className="cartoon-card bg-[#FFE5EC] p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[2.5px] border-[#2B213A] bg-white text-2xl shadow-[0_3px_0_#2B213A]">
              🛍️
            </div>
            <div>
              <h2 className="text-base font-black text-[#2B213A]">
                {t.shopTitle}
              </h2>
              <p className="text-[11px] font-bold text-[#6E6282]">
                {t.shopSubtitle}
              </p>
            </div>
          </div>
          <div className="cartoon-pill bg-[#FFD166] px-3 py-1 text-sm font-black">
            🪙 {coins}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {SHOP_ITEMS.map((rawItem) => {
          const item = localizeItem(rawItem, language);
          const isOwned = inventory.includes(rawItem.id);
          const isEquippedHat = equippedHat === rawItem.id;
          const isCurrentPet = currentPet === rawItem.petType;

          return (
            <div key={rawItem.id} className="cartoon-card bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border-[2.5px] border-[#2B213A] bg-[#F8F2FC] p-2.5 text-2xl shadow-[0_3px_0_#2B213A]">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-[#2B213A] bg-[#BDE0FE] px-2 py-0.5 text-[10px] font-extrabold">
                        {item.category}
                      </span>
                      <h3 className="truncate text-sm font-black">{item.name}</h3>
                    </div>
                    <p className="mt-1 text-[11px] font-bold leading-snug text-[#6E6282]">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  {!isOwned && (
                    <p className="mb-1 text-xs font-black text-[#D97706]">
                      🪙 {item.price}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => handleItemAction(rawItem)}
                    className={`cartoon-btn cursor-pointer px-3.5 py-2 text-xs font-black ${
                      isCurrentPet || isEquippedHat
                        ? 'bg-[#FFAFCC] text-[#2B213A]'
                        : isOwned
                        ? 'bg-[#80ED99] text-[#2B213A]'
                        : 'bg-[#FFD166] text-[#2B213A]'
                    }`}
                  >
                    {isCurrentPet
                      ? t.accompanying
                      : isEquippedHat
                      ? t.equipped
                      : isOwned
                      ? t.use
                      : t.buy}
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