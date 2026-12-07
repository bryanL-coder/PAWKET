import React, { useState, useEffect, useRef } from 'react';
import { PetContainer } from './components/Pet/PetContainer';
import { HomeTab } from './components/Tabs/HomeTab';
import { RecordTab } from './components/Tabs/RecordTab';
import { GardenTab } from './components/Tabs/GardenTab';
import { ShopTab } from './components/Tabs/ShopTab';
import { KnowledgeTab } from './components/Tabs/KnowledgeTab';
import {
  CartoonBackdrop,
  BACKDROP_THEMES,
  getBackdropLabel,
} from './components/UI/CartoonBackdrop';
import { GlobalAlert } from './components/UI/GlobalAlert';
import { ChatModal } from './components/UI/ChatModal';
import { AuthModal } from './components/UI/AuthModal';
import { usePawketStore } from './store/usePawketStore';
import { useAuthStore } from './store/useAuthStore';
import { getCopy, getLanguageMeta } from './utils/i18n';
import {
  Home,
  List,
  Mic,
  ShoppingBag,
  Star,
  Volume2,
  VolumeX,
  Coins,
  MessageCircle,
  User,
} from 'lucide-react';

const SOCIAL_COPY = {
  'zh-HK': {
    title: '✨ 散步遇到新朋友！',
    metPrefix: '你的寵物遇到了',
    metMid: '的',
    metSuffix: '！',
    askChat: '要加為好友並解鎖聊天室嗎？',
    helloMsg: '嗨！很高興認識你！你的寵物超級可愛呀～',
    addFriend: '💖 加為好友',
    later: '下次再說',
  },
  'zh-CN': {
    title: '✨ 散步遇到新朋友！',
    metPrefix: '你的宠物遇到了',
    metMid: '的',
    metSuffix: '！',
    askChat: '要加为好友并解锁聊天室吗？',
    helloMsg: '嗨！很高兴认识你！你的宠物超级可爱呀～',
    addFriend: '💖 加为好友',
    later: '下次再说',
  },
  en: {
    title: '✨ Met a New Friend on a Walk!',
    metPrefix: 'Your pet met',
    metMid: "'s",
    metSuffix: '!',
    askChat: 'Add them as a friend and unlock chat?',
    helloMsg: 'Hi! Nice to meet you! Your pet is super cute~',
    addFriend: '💖 Add Friend',
    later: 'Maybe Later',
  },
};

export default function App() {
  const {
    coins,
    budget,
    socialInvite,
    setSocialInvite,
    setCurrentFriend,
    setChatUnlocked,
    addMessage,
    chatUnlocked,
  } = usePawketStore();

  const { user, setAuthOpen, signOut, initAuth } = useAuthStore();

  const [activeTab, setActiveTab] = useState('MIC');
  const [backdropTheme, setBackdropTheme] = useState('SUNNY');
  const [language, setLanguage] = useState('zh-HK');
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const t = getCopy(language);
  const s = SOCIAL_COPY[language] || SOCIAL_COPY['zh-HK'];

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    const meta = getLanguageMeta(language);
    window.dispatchEvent(
      new CustomEvent('pawket-language-change', {
        detail: { code: meta.code, speechLang: meta.speechLang },
      })
    );
  }, [language]);

  useEffect(() => {
    const onExternalLang = (e) => {
      const nextCode = e.detail?.code;
      if (nextCode && nextCode !== 'zh-TW' && nextCode !== language) {
        setLanguage(nextCode);
      }
    };
    window.addEventListener('pawket-language-change', onExternalLang);
    return () =>
      window.removeEventListener('pawket-language-change', onExternalLang);
  }, [language]);

  // ==== BGM 音樂邏輯 ====
  const audioCtxRef = useRef(null);
  const isMusicLoopingRef = useRef(false);

  const playTone = (freq, duration, type = 'triangle') => {
    if (!audioCtxRef.current) return;
    if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();

    try {
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.04, audioCtxRef.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioCtxRef.current.currentTime + duration
      );
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start();
      osc.stop(audioCtxRef.current.currentTime + duration);
    } catch {}
  };

  const playBgmLoop = async () => {
    const notes = [
      { f: 523.25, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 783.99, d: 0.2 },
      { f: 1046.5, d: 0.4 },
      { f: 880.0, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 783.99, d: 0.4 },
      { f: 587.33, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 698.46, d: 0.2 },
      { f: 880.0, d: 0.4 },
      { f: 783.99, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 523.25, d: 0.4 },
    ];
    let index = 0;
    while (isMusicLoopingRef.current) {
      const note = notes[index];
      playTone(note.f, note.d, 'sine');
      await new Promise((r) => setTimeout(r, note.d * 1000 + 50));
      index = (index + 1) % notes.length;
    }
  };

  const toggleMusic = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext ||
        window.webkitAudioContext)();
    }
    if (isPlayingMusic) {
      isMusicLoopingRef.current = false;
      setIsPlayingMusic(false);
    } else {
      if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();
      isMusicLoopingRef.current = true;
      setIsPlayingMusic(true);
      playBgmLoop();
    }
  };

  useEffect(() => {
    return () => {
      isMusicLoopingRef.current = false;
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden p-3.5 font-sans text-[#2B213A]">
      <CartoonBackdrop themeKey={backdropTheme} />
      <PetContainer language={language} />
      <GlobalAlert />
      <AuthModal />

      {socialInvite && (
        <div className="animate-in fade-in fixed inset-0 z-[100] flex items-center justify-center bg-[#2B213A]/60 p-4 backdrop-blur-sm">
          <div className="cartoon-card animate-in zoom-in-95 w-full max-w-xs bg-[#FFF0F6] p-5 text-center">
            <div className="mx-auto flex h-16 w-16 animate-bounce items-center justify-center rounded-full border-[3px] border-[#2B213A] bg-white text-3xl shadow-[0_4px_0_#2B213A]">
              🐾
            </div>
            <h3 className="mt-3 text-lg font-black text-[#9D4EDD]">
              {s.title}
            </h3>
            <p className="mt-2 text-xs font-bold leading-relaxed text-[#2B213A]">
              {s.metPrefix}{' '}
              <span className="font-black text-[#FF477E]">
                {socialInvite.friendName}
              </span>
              {s.metMid}{' '}
              <span className="font-black text-[#FF477E]">
                {socialInvite.friendPet}
              </span>
              {s.metSuffix}
            </p>
            <p className="mt-1 text-[11px] font-bold text-[#6E6282]">
              {s.askChat}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCurrentFriend(socialInvite);
                  setChatUnlocked(true);
                  setSocialInvite(null);
                  addMessage({
                    sender: 'friend',
                    name: `${socialInvite.friendName} (${socialInvite.friendPet})`,
                    text: s.helloMsg,
                  });
                  playTone(1000, 0.2, 'triangle');
                }}
                className="cartoon-btn bg-[#80ED99] py-2 text-xs font-black"
              >
                {s.addFriend}
              </button>
              <button
                type="button"
                onClick={() => setSocialInvite(null)}
                className="cartoon-btn bg-[#FFAFCC] py-2 text-xs font-black"
              >
                {s.later}
              </button>
            </div>
          </div>
        </div>
      )}

      {chatUnlocked && (
        <button
          type="button"
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-[100px] right-4 z-40 flex h-14 w-14 animate-bounce items-center justify-center rounded-full border-[3px] border-[#2B213A] bg-[#80ED99] shadow-[0_4px_0_#2B213A] active:translate-y-1 active:shadow-none"
        >
          <MessageCircle className="h-7 w-7 text-[#2B213A]" />
          <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-full border-2 border-[#2B213A] bg-[#FF477E]" />
        </button>
      )}

      <ChatModal isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />

      <div className="relative z-10 mx-auto max-w-md pb-32">
        {/* 頂部狀態列 */}
        <div className="cartoon-pill mb-3 flex items-center justify-between gap-1.5 bg-[#FFFDF9]/95 px-3 py-1.5 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#2B213A] bg-[#80ED99]" />
            <span className="truncate text-[11px] font-black text-[#2B213A]">
              {t.budget} HK${budget}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const keys = Object.keys(BACKDROP_THEMES);
                setBackdropTheme(
                  keys[(keys.indexOf(backdropTheme) + 1) % keys.length]
                );
              }}
              className="flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#2B213A] bg-[#BDE0FE] px-2.5 py-1 text-[10px] font-black"
            >
              <span>{getBackdropLabel(backdropTheme, language)}</span>
            </button>
            <button
              type="button"
              onClick={toggleMusic}
              className={`flex cursor-pointer items-center gap-1 rounded-full border-2 border-[#2B213A] px-2.5 py-1 text-[10px] font-black transition-colors ${
                isPlayingMusic ? 'bg-[#FFD166]' : 'bg-[#F1F5F9]'
              }`}
            >
              {isPlayingMusic ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* 頂部橫幅：僅在家園分頁顯示 */}
        {activeTab === 'HOME' && (
          <header className="cartoon-card relative mb-3.5 overflow-hidden bg-gradient-to-br from-[#FF8FAB] via-[#FFB3C6] to-[#CDB4DB] p-4">
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <span className="mb-1 inline-block rounded-full border-2 border-[#2B213A] bg-white/90 px-2.5 py-0.5 text-[10px] font-black">
                  {t.petTag}
                </span>
                <h1
                  className="text-3xl font-black tracking-tight text-white"
                  style={{
                    WebkitTextStroke: '2px #2B213A',
                    textShadow: '0 4px 0 #2B213A',
                  }}
                >
                  PAWKET!
                </h1>
                <p className="mt-0.5 text-[11px] font-extrabold text-[#2B213A]/85">
                  {t.tagline}
                </p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="cartoon-pill flex items-center gap-1.5 bg-[#FFD166] px-3 py-1">
                  <Coins className="h-4 w-4 text-yellow-700" />
                  <span className="text-sm font-black">{coins}</span>
                </div>

                {user ? (
                  <button
                    type="button"
                    onClick={() => signOut()}
                    className="cartoon-pill flex cursor-pointer items-center gap-1.5 bg-white px-3 py-1 text-[10px] font-black hover:bg-gray-100"
                    title={t.logoutTitle}
                  >
                    <User className="h-3.5 w-3.5 text-[#2B213A]" />
                    <span className="max-w-[60px] truncate">
                      {user.email.split('@')[0]}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    className="cartoon-pill flex cursor-pointer items-center gap-1.5 bg-[#BDE0FE] px-3 py-1 text-[10px] font-black hover:bg-[#A2D2FF]"
                  >
                    <User className="h-3.5 w-3.5 text-[#2B213A]" />
                    <span>{t.loginRegister}</span>
                  </button>
                )}
              </div>
            </div>
          </header>
        )}

        {/* --- 頁面內容渲染區 --- */}
        {activeTab === 'MIC' && <HomeTab language={language} />}
        {activeTab === 'HOME' && (
          <GardenTab language={language} onChangeLanguage={setLanguage} />
        )}
        {activeTab === 'RECORD' && <RecordTab language={language} />}
        {activeTab === 'SHOP' && <ShopTab language={language} />}
        {activeTab === 'KNOWLEDGE' && <KnowledgeTab language={language} />}
      </div>

      {/* 底部導覽列 */}
      <nav className="fixed bottom-0 left-0 z-30 w-full border-t-[3px] border-[#2B213A] bg-[#FFFDF9]">
        <div className="relative mx-auto flex h-[72px] max-w-md items-center justify-around px-2">
          <button
            type="button"
            onClick={() => setActiveTab('HOME')}
            className={`flex h-full w-14 cursor-pointer flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'HOME' ? 'text-[#FF477E]' : 'text-[#6E6282]'
            }`}
          >
            <Home className="h-6 w-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">{t.navHome}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('RECORD')}
            className={`flex h-full w-14 cursor-pointer flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'RECORD' ? 'text-[#FF477E]' : 'text-[#6E6282]'
            }`}
          >
            <List className="h-6 w-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">{t.navRecord}</span>
          </button>
          <div className="relative flex h-full w-14 justify-center">
            <button
              type="button"
              onClick={() => setActiveTab('MIC')}
              className={`absolute -top-6 left-1/2 flex h-[64px] w-[64px] -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border-[3px] border-[#2B213A] transition-transform active:scale-95 ${
                activeTab === 'MIC'
                  ? 'bg-[#FF7096] text-white shadow-[0_4px_0_#2B213A]'
                  : 'bg-[#FFAFCC] text-[#2B213A] shadow-[0_4px_0_#2B213A]'
              }`}
            >
              <Mic className="h-7 w-7" strokeWidth={2.5} />
            </button>
            <span
              className={`absolute bottom-2 text-[10px] font-black ${
                activeTab === 'MIC' ? 'text-[#FF477E]' : 'text-[#6E6282]'
              }`}
            >
              {t.navMic}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('SHOP')}
            className={`flex h-full w-14 cursor-pointer flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'SHOP' ? 'text-[#FF477E]' : 'text-[#6E6282]'
            }`}
          >
            <ShoppingBag className="h-6 w-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">{t.navShop}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('KNOWLEDGE')}
            className={`flex h-full w-14 cursor-pointer flex-col items-center justify-center gap-1 transition-colors ${
              activeTab === 'KNOWLEDGE' ? 'text-[#FF477E]' : 'text-[#6E6282]'
            }`}
          >
            <Star className="h-6 w-6" strokeWidth={2.5} />
            <span className="text-[10px] font-black">{t.navKnowledge}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}