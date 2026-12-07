import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CATEGORY_META } from '../data/constants';

export const usePawketStore = create(
  persist(
    (set, get) => ({
      // ===== 基础状态 =====
      coins: 200,
      food: 3,
      xp: 65,
      financeXp: 15,
      happiness: 85,
      
      // ===== 记账相关状态 =====
      budget: 150,
      expenses: [
        { name: "餐飲美食", category: "FOOD", amount: 42, saving: 2.1, icon: "🍜", date: new Date().toISOString() },
        { name: "交通出行", category: "TRANSPORT", amount: 12, saving: 0.6, icon: "🚆", date: new Date(Date.now() - 86400000).toISOString() },
        { name: "休閒娛樂", category: "FUN", amount: 18, saving: 0.9, icon: "🥤", date: new Date(Date.now() - 86400000 * 2).toISOString() },
      ],
      inputAmount: "",
      inputCategory: "FOOD",

      // ===== 商店与学院状态 =====
      inventory: ["pet_black_cat", "pet_cat"],
      equippedHat: null,
      selectedToy: null,
      claimedTips: [],

      // ===== 聊天社交状态 =====
      chatUnlocked: false,
      socialInvite: null,
      currentFriend: null,
      messages: [
        { sender: "system", text: "歡迎來到交友聊天室！你可以與在路上結識的寵物主人交流理財心得。" }
      ],
      
      setChatUnlocked: (val) => set({ chatUnlocked: val }),
      setSocialInvite: (invite) => set({ socialInvite: invite }),
      setCurrentFriend: (friend) => set({ currentFriend: friend }),
      addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),

      // ===== 动作（修改状态的方法） =====
      setPetMood: (mood) => set({ petMood: mood }),
      setPetPos: (pos) => set({ petPos: pos }),
      setIsWalking: (isWalking) => set({ isWalking }),
      setPetFacing: (facing) => set({ petFacing: facing }),
      setCurrentPet: (pet) => set({ currentPet: pet }), // <-- 已补齐
      
      addCoins: (amount) => set((state) => ({ coins: state.coins + amount })),
      addFood: (amount) => set((state) => ({ food: state.food + amount })),

      setInputAmount: (amount) => set({ inputAmount: amount }),
      setInputCategory: (category) => set({ inputCategory: category }),

      // ===== 核心逻辑：手动记一笔账 =====
      logExpense: () => {
        const { inputAmount, inputCategory, expenses, coins, food, xp, currentPet } = get();
        const value = Number(inputAmount);
        if (!value || value <= 0) return; 

        const autoSaving = parseFloat((value * 0.05).toFixed(2)); 
        const meta = CATEGORY_META[inputCategory] || CATEGORY_META.OTHER;
        const newExpense = {
          name: meta.label,
          category: inputCategory,
          amount: value,
          saving: autoSaving,
          icon: meta.icon,
          date: new Date().toISOString(),
        };

        let coinBonus = 15;
        if (currentPet === "BLACK_CAT" && Math.random() < 0.2) {
          coinBonus = 30;
        }

        set({
          expenses: [newExpense, ...expenses],
          coins: coins + coinBonus,
          food: food + 1,
          xp: Math.min(100, xp + 8),
          inputAmount: "", 
        });
      },

      // ===== 核心逻辑：AI 语音入账 =====
      addExpenseFromVoice: (text) => {
        // 1. 智能提取金额（支持阿拉伯数字和简单中文数字）
        let amount = 0;
        const numMatch = text.match(/(\d+(\.\d+)?)/);
        if (numMatch) {
          amount = parseFloat(numMatch[0]);
        } else {
          const cnNums = { '一':1, '二':2, '兩':2, '三':3, '四':4, '五':5, '六':6, '七':7, '八':8, '九':9, '十':10, '百':100 };
          for (let char in cnNums) {
            if (text.includes(char)) { amount = cnNums[char] * 10; break; }
          }
        }
        if (amount <= 0) return { success: false, msg: "未識別到金額，請再說一次" };

        // 2. AI 智能分类 (粤语/国语/简繁体全兼容)
        let category = "OTHER";
        const lowerText = text.toLowerCase();

        if (/吃|食|饭|飯|面|麵|茶|咖啡|奶茶|零食|餐|午餐|晚餐|早餐|宵夜|肉|菜|汤|湯|包|粉|麦当劳|麥當勞|肯德基|星巴克|海底捞|海底撈|瑞幸|美团|美團|饿了么|餓了麼|外卖|外賣|饮|飲|food|lunch|dinner|mcdonald|kfc|starbucks|tea|coffee|drink|eat/i.test(lowerText)) {
          category = "FOOD";
        }
        else if (/车|車|地铁|地鐵|巴士|的士|捷运|捷運|高铁|高鐵|加油|机票|機票|滴滴|优步|優步|搭|uber|transport|taxi|bus|train|mtr/i.test(lowerText)) {
          category = "TRANSPORT";
        }
        else if (/书|書|课|課|学费|學費|补习|補習|考试|考試|文具|笔记|筆記|study|book|class|course/i.test(lowerText)) {
          category = "STUDY";
        }
        else if (/玩|电影|電影|游戏|遊戲|唱歌|ktv|门票|門票|旅游|旅遊|酒吧|fun|movie|game|party|bar/i.test(lowerText)) {
          category = "FUN";
        }
        else if (/超市|便利店|七仔|7-11|全家|网购|網購|淘宝|淘寶|拼多多|日用品|supermarket|store/i.test(lowerText)) {
          category = "OTHER";
        }

        // 3. 写入账本
        const { expenses, coins, food, xp, currentPet } = get();
        const autoSaving = parseFloat((amount * 0.05).toFixed(2));
        const meta = CATEGORY_META[category];
        
        const newExpense = {
          name: meta.label,
          category,
          amount,
          saving: autoSaving,
          icon: meta.icon,
          date: new Date().toISOString(),
        };

        let coinBonus = 15;
        if (currentPet === "BLACK_CAT" && Math.random() < 0.2) coinBonus = 30;

        set({
          expenses: [newExpense, ...expenses],
          coins: coins + coinBonus,
          food: food + 1,
          xp: Math.min(100, xp + 8),
        });

        return { success: true, amount, categoryName: meta.label, icon: meta.icon };
      },

      // ===== 删除/修改账单 =====
      deleteExpense: (index) => {
        const { expenses } = get();
        const newExpenses = [...expenses];
        newExpenses.splice(index, 1);
        set({ expenses: newExpenses });
      },

      updateExpense: (index, newAmount) => {
        const { expenses } = get();
        const newExpenses = [...expenses];
        const item = newExpenses[index];
        item.amount = newAmount;
        item.saving = parseFloat((newAmount * 0.05).toFixed(2));
        set({ expenses: newExpenses });
      },

      // ===== 商店逻辑 =====
      buyOrEquipItem: (item) => {
        const { inventory, coins, food, currentPet, equippedHat, selectedToy } = get();
        const isOwned = inventory.includes(item.id);

        if (isOwned) {
          if (item.category === "夥伴") set({ currentPet: item.petType });
          else if (item.category === "裝扮") set({ equippedHat: equippedHat === item.id ? null : item.id });
          else if (item.category === "玩具") {
            set({ selectedToy: item.id, petMood: "PLAYING", happiness: Math.min(100, get().happiness + 25) });
            setTimeout(() => set({ petMood: "HAPPY" }), 3500);
          }
          return;
        }

        if (coins < item.price) return; 

        const newState = { coins: coins - item.price };
        if (item.category === "美食") {
          newState.food = food + item.foodAdd;
        } else {
          newState.inventory = [...inventory, item.id];
        }
        set(newState);
      },

      // ===== 学院逻辑 =====
      claimTipReward: (tip) => {
        const { claimedTips, coins, food, financeXp, currentPet } = get();
        if (claimedTips.includes(tip.id)) return; 

        const rewardCoins = currentPet === "FROG" ? tip.rewardXp + 5 : tip.rewardXp;
        set({
          claimedTips: [...claimedTips, tip.id],
          coins: coins + rewardCoins,
          food: food + 1,
          financeXp: financeXp + tip.rewardXp,
        });
      }
    }),
    {
      name: 'pawket-storage',
    }
  )
);