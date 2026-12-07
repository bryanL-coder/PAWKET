import React, { useState, useEffect, useRef } from 'react'
import { PetContainer } from './components/Pet/PetContainer'
import { HomeTab } from './components/Tabs/HomeTab'
import { RecordTab } from './components/Tabs/RecordTab'
import { GardenTab } from './components/Tabs/GardenTab'
import { ShopTab } from './components/Tabs/ShopTab'
import { KnowledgeTab } from './components/Tabs/KnowledgeTab'
import { CartoonBackdrop, BACKDROP_THEMES } from './components/UI/CartoonBackdrop'
import { GlobalAlert } from './components/UI/GlobalAlert'
import { ChatModal } from './components/UI/ChatModal'
import { AuthModal } from './components/UI/AuthModal' // <-- 引入登录弹窗
import { usePawketStore } from './store/usePawketStore'
import { useAuthStore } from './store/useAuthStore' // <-- 引入登录状态仓库
import { Home, List, Mic, ShoppingBag, Star, Volume2, VolumeX, Coins, MessageCircle, User, Bell, BellRing } from 'lucide-react'

export default function App() {
  const { 
    coins, budget, 
    socialInvite, setSocialInvite, 
    setCurrentFriend, setChatUnlocked, addMessage, 
    chatUnlocked 
  } = usePawketStore()
  
  // 登录相关状态
  const { user, setAuthOpen, signOut, initAuth } = useAuthStore();

  const [activeTab, setActiveTab] = useState("MIC")
  const [backdropTheme, setBackdropTheme] = useState("SUNNY")
  const [isPlayingMusic, setIsPlayingMusic] = useState(false)
  const [isChatOpen, setIsChatOpen] = useState(false)

  // 商業化每日記帳提醒通知狀態
  const [reminderEnabled, setReminderEnabled] = useState(() => localStorage.getItem("pawket_reminder") === "true")
  const [reminderTime, setReminderTime] = useState(() => localStorage.getItem("pawket_reminder_time") || "20:30")
  const [showReminderPanel, setShowReminderPanel] = useState(false)

  const handleToggleReminder = async () => {
    if (!("Notification" in window)) {
      alert("此瀏覽器暫不支援系統通知功能");
      return;
    }
    if (!reminderEnabled) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        setReminderEnabled(true);
        localStorage.setItem("pawket_reminder", "true");
        new Notification("🐾 PAWKET 記帳提醒已開啟！", {
          body: `你的萌寵會在每天 ${reminderTime} 提醒你回來記帳和餵食喔～`
        });
      } else {
        alert("請在瀏覽器網址列左側允許「通知」權限，才能接收每日記帳提醒！");
      }
    } else {
      setReminderEnabled(false);
      localStorage.setItem("pawket_reminder", "false");
    }
  };

  useEffect(() => {
    if (!reminderEnabled) return;
    const timer = setInterval(() => {
      const now = new Date();
      const currentHM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const todayKey = `pawket_notified_${now.toDateString()}_${reminderTime}`;
      if (currentHM === reminderTime && !localStorage.getItem(todayKey) && Notification.permission === "granted") {
        new Notification("🐾 該記帳啦！你的萌寵肚子餓了", {
          body: "花 5 秒鐘記錄今天的花費，順便存下 5% 儲蓄金吧！"
        });
        localStorage.setItem(todayKey, "true");
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [reminderEnabled, reminderTime]);

  // 初始化时监听登录状态
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  // ==== BGM 音乐逻辑 ====
  const audioCtxRef = useRef(null);
  const isMusicLoopingRef = useRef(false);

  const playTone = (freq, duration, type = "triangle") => {
    if (!audioCtxRef.current) return;
    if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
    
    try {
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.04, audioCtxRef.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start();
      osc.stop(audioCtxRef.current.currentTime + duration);
    } catch (e) {}
  };

  const playBgmLoop = async () => {
    const notes = [
      { f: 523.25, d: 0.2 }, { f: 659.25, d: 0.2 }, { f: 783.99, d: 0.2 }, { f: 1046.50, d: 0.4 },
      { f: 880.00, d: 0.2 }, { f: 659.25, d: 0.2 }, { f: 783.99, d: 0.4 },
      { f: 587.33, d: 0.2 }, { f: 659.25, d: 0.2 }, { f: 698.46, d: 0.2 }, { f: 880.00, d: 0.4 },
      { f: 783.99, d: 0.2 }, { f: 659.25, d: 0.2 }, { f: 523.25, d: 0.4 }
    ];
    let index = 0;
    while (isMusicLoopingRef.current) {
      const note = notes[index];
      playTone(note.f, note.d, "sine");
      await new Promise((r) => setTimeout(r, note.d * 1000 + 50));
      index = (index + 1) % notes.length;
    }
  };

  const toggleMusic = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (isPlayingMusic) {
      isMusicLoopingRef.current = false;
      setIsPlayingMusic(false);
    } else {
      if (audioCtxRef.current.state === "suspended") audioCtxRef.current.resume();
      isMusicLoopingRef.current = true;
      setIsPlayingMusic(true);
      playBgmLoop();
    }
  };

  useEffect(() => {
    return () => { isMusicLoopingRef.current = false; };
  }, []);

  return (
    <div className="min-h-screen p-3.5 text-[#2B213A] relative overflow-x-hidden font-sans">
      <CartoonBackdrop themeKey={backdropTheme} />
      <PetContainer />
      <GlobalAlert />
      <AuthModal /> {/* <-- 挂载登录弹窗 */}

      {/* 社交邀请弹窗 */}
      {socialInvite && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2B213A]/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="cartoon-card bg-[#FFF0F6] w-full max-w-xs p-5 text-center animate-in zoom-in-95">
            <div className="w-16 h-16 mx-auto bg-white rounded-full border-[3px] border-[#2B213A] flex items-center justify-center text-3xl shadow-[0_4px_0_#2B213A] animate-bounce">
              🐾
            </div>
            <h3 className="text-lg font-black mt-3 text-[#9D4EDD]">✨ 散步遇到新朋友！</h3>
            <p className="text-xs font-bold text-[#2B213A] mt-2 leading-relaxed">
              你的寵物遇到了 <span className="text-[#FF477E] font-black">{socialInvite.friendName}</span> 的 <span className="text-[#FF477E] font-black">{socialInvite.friendPet}</span>！
            </p>
            <p className="text-[11px] font-bold text-[#6E6282] mt-1">要加為好友並解鎖聊天室嗎？</p>
            
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  setCurrentFriend(socialInvite);
                  setChatUnlocked(true);
                  setSocialInvite(null);
                  addMessage({ sender: "friend", name: `${socialInvite.friendName} (${socialInvite.friendPet})`, text: "嗨！很高興認識你！你的寵物超級可愛呀～" });
                  playTone(1000, 0.2, "triangle");
                }}
                className="cartoon-btn bg-[#80ED99] py-2 text-xs font-black"
              >
                💖 加為好友
              </button>
              <button
                onClick={() => setSocialInvite(null)}
                className="cartoon-btn bg-[#FFAFCC] py-2 text-xs font-black"
              >
                下次再說
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 悬浮聊天室按钮 */}
      {chatUnlocked && (
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-[100px] right-4 z-40 w-14 h-14 rounded-full border-[3px] border-[#2B213A] bg-[#80ED99] shadow-[0_4px_0_#2B213A] flex items-center justify-center active:translate-y-1 active:shadow-none animate-bounce"
        >
          <MessageCircle className="w-7 h-7 text-[#2B213A]" />
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-[#FF477E] border-2 border-[#2B213A] rounded-full"></span>
        </button>
      )}

        {/* 聊天室弹窗 */}
      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      <div className="relative z-10 mx-auto max-w-md pb-32">
      {/* 精簡商業級頂部導航欄 (Compact Header + Notification Bell) */}
        <header className="mb-3 cartoon-card bg-[#FFFDF9]/95 backdrop-blur-sm px-3.5 py-2.5 relative">
          <div className="flex items-center justify-between gap-2">
            {/* 左側：品牌識別 + 每日預算 */}
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-base font-black tracking-tight text-[#FF477E]">🐾 PAWKET</span>
              <span className="text-[10px] font-black bg-[#E2ECE9] text-[#2B213A] px-2 py-0.5 rounded-full border border-[#2B213A] truncate">
                預算 HK${budget}
              </span>
            </div>

        {/* 右側：每日提醒鈴鐺 + 金幣 + 帳戶 */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => setShowReminderPanel(!showReminderPanel)}
                className={`p-1.5 rounded-full border-2 border-[#2B213A] transition-colors ${reminderEnabled ? "bg-[#80ED99]" : "bg-[#F1F5F9]"}`}
                title="設定每日記帳提醒"
              >
                {reminderEnabled ? <BellRing className="w-3.5 h-3.5 text-[#2B213A]" /> : <Bell className="w-3.5 h-3.5 text-[#6E6282]" />}
              </button>

              <div className="cartoon-pill bg-[#FFD166] px-2.5 py-1 flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-yellow-700" />
                <span className="text-xs font-black">{coins}</span>
              </div>

              {user ? (
                <button
                  onClick={() => signOut()}
                  className="cartoon-pill bg-white px-2.5 py-1 flex items-center gap-1 text-[10px] font-black hover:bg-gray-100"
                  title="點擊登出"
                >
                  <User className="w-3 h-3 text-[#2B213A]" />
                  <span className="truncate max-w-[48px]">{user.email.split('@')[0]}</span>
                </button>
              ) : (
                <button
                  onClick={() => setAuthOpen(true)}
                  className="cartoon-pill bg-[#BDE0FE] px-2.5 py-1 flex items-center gap-1 text-[10px] font-black hover:bg-[#A2D2FF]"
                >
                  <User className="w-3 h-3 text-[#2B213A]" />
                  <span>登入</span>
                </button>
              )}
            </div>
          </div>

        {/* 展開式：每日記帳通知設定面板 */}
          {showReminderPanel && (
            <div className="mt-2.5 pt-2.5 border-t-2 border-dashed border-[#2B213A]/20 flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-[#2B213A]">⏰ 每日提醒:</span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => {
                    setReminderTime(e.target.value);
                    localStorage.setItem("pawket_reminder_time", e.target.value);
                  }}
                  className="border-2 border-[#2B213A] rounded-lg px-1.5 py-0.5 text-[11px] font-bold bg-white"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={toggleMusic}
                  className={`p-1 rounded-lg border-2 border-[#2B213A] ${isPlayingMusic ? "bg-[#FFD166]" : "bg-white"}`}
                  title="背景音樂"
                >
                  {isPlayingMusic ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={handleToggleReminder}
                  className={`px-2.5 py-1 rounded-lg border-2 border-[#2B213A] font-black text-[11px] ${reminderEnabled ? "bg-[#FFAFCC]" : "bg-[#80ED99]"}`}
                >
                  {reminderEnabled ? "關閉提醒" : "開啟通知"}
                </button>
              </div>
            </div>
          )}
        </header>

        {/* --- 页面内容渲染区 --- */}
        {activeTab === "MIC" && <HomeTab />}
        {activeTab === "HOME" && <GardenTab />}
        {activeTab === "RECORD" && <RecordTab />}
        {activeTab === "SHOP" && <ShopTab />}
        {activeTab === "KNOWLEDGE" && <KnowledgeTab />}
      </div>

      {/* 底部导航栏 */}
      <nav className="fixed bottom-0 left-0 w-full z-30 bg-[#FFFDF9] border-t-[3px] border-[#2B213A]">
        <div className="relative mx-auto max-w-md h-[72px] flex items-center justify-around px-2">
          <button onClick={() => setActiveTab("HOME")} className={`flex flex-col items-center justify-center w-14 h-full gap-1 transition-colors ${activeTab === "HOME" ? "text-[#FF477E]" : "text-[#6E6282]"}`}>
            <Home className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">家園</span>
          </button>
          <button onClick={() => setActiveTab("RECORD")} className={`flex flex-col items-center justify-center w-14 h-full gap-1 transition-colors ${activeTab === "RECORD" ? "text-[#FF477E]" : "text-[#6E6282]"}`}>
            <List className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">記錄</span>
          </button>
          <div className="relative w-14 h-full flex justify-center">
            <button 
              onClick={() => setActiveTab("MIC")} 
              className={`absolute left-1/2 -translate-x-1/2 -top-6 flex items-center justify-center w-[64px] h-[64px] rounded-full border-[3px] border-[#2B213A] transition-transform active:scale-95 ${
                activeTab === "MIC" ? "bg-[#FF7096] text-white shadow-[0_4px_0_#2B213A]" : "bg-[#FFAFCC] text-[#2B213A] shadow-[0_4px_0_#2B213A]"
              }`}
            >
              <Mic className="w-7 h-7" strokeWidth={2.5} />
            </button>
            <span className={`absolute bottom-2 text-[10px] font-black ${activeTab === "MIC" ? "text-[#FF477E]" : "text-[#6E6282]"}`}>記帳</span>
          </div>
          <button onClick={() => setActiveTab("SHOP")} className={`flex flex-col items-center justify-center w-14 h-full gap-1 transition-colors ${activeTab === "SHOP" ? "text-[#FF477E]" : "text-[#6E6282]"}`}>
            <ShoppingBag className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">商店</span>
          </button>
          <button onClick={() => setActiveTab("KNOWLEDGE")} className={`flex flex-col items-center justify-center w-14 h-full gap-1 transition-colors ${activeTab === "KNOWLEDGE" ? "text-[#FF477E]" : "text-[#6E6282]"}`}>
            <Star className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">學院</span>
          </button>
        </div>
      </nav>
    </div>
  )
}