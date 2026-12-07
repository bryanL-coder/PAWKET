import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Sparkles, Pencil } from 'lucide-react';
import { usePawketStore } from '../../store/usePawketStore';
import { CATEGORY_META } from '../../data/constants';

export const HomeTab = () => {
  const {
    budget, expenses, inputAmount, inputCategory,
    setInputAmount, setInputCategory, logExpense, addExpenseFromVoice
  } = usePawketStore();

  // 三合一記帳模式切換：'MANUAL' (手動) | 'AI' (AI 助手) | 'VOICE' (語音)
  const [inputMode, setInputMode] = useState("MANUAL");
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiFeedback, setAiFeedback] = useState("");

const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("");
  const recognitionRef = useRef(null);

  // 支援英文 + 中文語音/文字解析（當 store 原生解析不支援英文時自動接手）
  const parseBilingualExpense = (rawText) => {
    if (!rawText) return null;
    const text = rawText.toLowerCase().trim();

    // 1. 優先匹配數字（例如 55、35.5、$120）
    const numMatch = text.match(/(\d+(?:\.\d+)?)/);
    let amount = numMatch ? parseFloat(numMatch[1]) : 0;

    // 2. 若沒有阿拉伯數字，解析英文數字詞彙（如 fifty five -> 55）
    if (!amount) {
      const ones = {
        zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
        six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
        eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
        sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19
      };
      const tens = {
        twenty: 20, thirty: 30, forty: 40, fifty: 50,
        sixty: 60, seventy: 70, eighty: 80, ninety: 90
      };
      const tokens = text.replace(/[^a-z\s]/g, " ").split(/\s+/).filter(Boolean);
      let current = 0;
      let total = 0;
      let foundNumberWord = false;

      for (const word of tokens) {
        if (word in ones) {
          current += ones[word];
          foundNumberWord = true;
        } else if (word in tens) {
          current += tens[word];
          foundNumberWord = true;
        } else if (word === "hundred") {
          current = (current || 1) * 100;
          foundNumberWord = true;
        } else if (word === "thousand") {
          total += (current || 1) * 1000;
          current = 0;
          foundNumberWord = true;
        }
      }
      amount = total + current;
      if (!foundNumberWord || amount <= 0) return null;
    }

    // 3. 對應現有 CATEGORY_META 的 key（若有符合就用對應分類，否則用第一個分類）
    const categoryKeys = Object.keys(CATEGORY_META);
    const pickCategory = (candidates) => {
      for (const c of candidates) {
        if (CATEGORY_META[c]) return c;
      }
      return categoryKeys[0] || "FOOD";
    };

    let categoryKey = categoryKeys[0] || "FOOD";
    if (/eat|food|lunch|dinner|breakfast|meal|snack|mcdonald|kfc|burger|noodle|rice|飯|食|餐|茶|飲|咖啡|coffee|drink|tea|boba/.test(text)) {
      categoryKey = pickCategory(["FOOD", "DINING", "MEAL", "EATING"]);
    } else if (/bus|mtr|subway|train|taxi|uber|tram|ferry|transport|ride|車|搭|地鐵|巴士|小巴/.test(text)) {
      categoryKey = pickCategory(["TRANSPORT", "TRAFFIC", "TRAVEL", "COMMUTE"]);
    } else if (/shop|buy|cloth|clothes|shirt|shoe|mall|taobao|買|衫|購物/.test(text)) {
      categoryKey = pickCategory(["SHOPPING", "ENTERTAINMENT", "LIFE"]);
    }

    return {
      amount,
      categoryKey,
      categoryName: CATEGORY_META[categoryKey]?.label || categoryKey
    };
  };

  const smartAddExpense = (rawText) => {
    const storeResult = addExpenseFromVoice?.(rawText);
    if (storeResult?.success) return storeResult;

    const parsed = parseBilingualExpense(rawText);
    if (!parsed) {
      return { success: false, msg: "請說出或輸入金額，例如：I spent 55 on food" };
    }

    // 寫入 store 的手動輸入狀態並觸發 logExpense，確保與現有資料庫/金幣/5%儲蓄同步
    setInputAmount(String(parsed.amount));
    if (CATEGORY_META[parsed.categoryKey]) {
      setInputCategory(parsed.categoryKey);
    }
    setTimeout(() => {
      logExpense?.();
    }, 0);

    return {
      success: true,
      amount: parsed.amount,
      categoryName: parsed.categoryName
    };
  };

  // 初始化原生語音識別
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    // 支援中英文語音辨識（若瀏覽器依語系自動辨識，可保留 en-US 或 zh-HK）
    recognition.lang = navigator.language?.startsWith("zh") ? "zh-HK" : "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript("聆聽中... 請說出花費 (支援中/英文)");
    };

    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const text = event.results[current][0].transcript;
      setTranscript(text);

      if (event.results[current].isFinal) {
        const result = smartAddExpense(text);
        if (result.success) {
          setVoiceStatus(`✅ 成功記帳：${result.categoryName} $${result.amount}`);
        } else {
          setVoiceStatus(`❌ ${result.msg}`);
        }
        setTimeout(() => setVoiceStatus(""), 4000);
      }
    };

    recognition.onerror = (e) => {
      setIsListening(false);
      if (e.error !== 'no-speech') {
        setVoiceStatus(`⚠️ 識別失敗 (${e.error})`);
        setTimeout(() => setVoiceStatus(""), 3000);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, [addExpenseFromVoice]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        setVoiceStatus("⚠️ 您的瀏覽器不支援語音輸入");
        setTimeout(() => setVoiceStatus(""), 3000);
        return;
      }
      setTranscript("");
      setVoiceStatus("");
      try {
        recognitionRef.current.start();
      } catch (e) {}
    }
  };

  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const totalSavings = expenses.reduce((s, e) => s + (e.saving || (e.amount * 0.05)), 0);
  const parsedAmount = parseFloat(inputAmount) || 0;
  const previewSaving = (parsedAmount * 0.05).toFixed(2);

  const handleAiQuickParse = (customText) => {
    const textToParse = (typeof customText === "string" ? customText : aiPrompt).trim();
    if (!textToParse) {
      setAiFeedback("請輸入消費描述，例如「午餐 45」或「lunch 55」");
      return;
    }
    const result = smartAddExpense(textToParse);
    if (result?.success) {
      setAiFeedback(`✨ AI 已自動分類並入帳：${result.categoryName} $${result.amount}（自動存下 5%）`);
      setAiPrompt("");
    } else {
      setAiFeedback(`💡 ${result?.msg || "請包含金額數字，例如：coffee 32"}`);
    }
    setTimeout(() => setAiFeedback(""), 4000);
  };

  return (
    <div className="w-full space-y-3.5">
      {/* 1. 核心數據：今日總消費 & 5% 自動儲蓄 */}
      <div className="grid grid-cols-2 gap-3">
        <div className="cartoon-card bg-[#FFFDF9] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-[#7B2CBF]">
            <span>💸</span> <span>今日總消費</span>
          </div>
          <p className="my-1 text-2xl font-black text-[#2B213A]">${spent}</p>
          <span className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-[#2B213A] ${spent <= budget ? "bg-[#B7E4C7] text-[#1B4332]" : "bg-[#FFCCD5] text-[#800F2F]"}`}>
            {spent <= budget ? `剩餘 $${budget - spent}` : `超支 $${spent - budget}`}
          </span>
        </div>

        <div className="cartoon-card bg-[#D8F3DC] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-[#1B4332]">
            <span>🐷</span> <span>5% 應儲蓄</span>
          </div>
          <p className="my-1 text-2xl font-black text-[#1B4332]">${totalSavings.toFixed(2)}</p>
          <span className="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-white border border-[#2B213A] text-[#2D6A4F]">
            ✨ 每筆自動存 5%
          </span>
        </div>
      </div>

      {/* 2. 單一聚焦記帳卡片：手動 / AI 助手 / 語音三合一 */}
      <div className="cartoon-card bg-[#FFFDF9] p-4">
        <div className="grid grid-cols-3 gap-1.5 bg-[#F4EFFA] p-1 rounded-2xl border-2 border-[#2B213A] mb-3.5">
          <button
            type="button"
            onClick={() => setInputMode("MANUAL")}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-black transition-all ${
              inputMode === "MANUAL"
                ? "bg-[#80ED99] text-[#2B213A] border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A]"
                : "text-[#6E6282]"
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>手動</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode("AI")}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-black transition-all ${
              inputMode === "AI"
                ? "bg-[#E0AAFF] text-[#2B213A] border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A]"
                : "text-[#6E6282]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI 助手</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode("VOICE")}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-xl text-xs font-black transition-all ${
              inputMode === "VOICE"
                ? "bg-[#FFAFCC] text-[#2B213A] border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A]"
                : "text-[#6E6282]"
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>語音</span>
          </button>
        </div>

        {/* 模式 A：手動記帳 */}
        {inputMode === "MANUAL" && (
          <div>
            <div className="flex gap-2">
              <div className="relative flex-1 min-w-0">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-[#6E6282]">$</span>
                <input
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && logExpense()}
                  inputMode="decimal"
                  placeholder="輸入金額"
                  className="w-full cartoon-input bg-white pl-7 pr-3 py-2.5 text-sm font-black outline-none placeholder:text-gray-400"
                />
              </div>
              <select
                value={inputCategory}
                onChange={(e) => setInputCategory(e.target.value)}
                className="w-28 cartoon-input bg-[#FFF3B0] px-2.5 py-2 text-xs font-black cursor-pointer outline-none"
              >
                {Object.entries(CATEGORY_META).map(([key, meta]) => (
                  <option key={key} value={key}>{meta.icon} {meta.label}</option>
                ))}
              </select>
            </div>

            <div className="mt-2 flex items-center justify-between text-[11px] font-extrabold text-[#2D6A4F] px-1">
              <span>🐷 本筆自動儲蓄 (5%)</span>
              <span>+${previewSaving}</span>
            </div>

            <button
              onClick={logExpense}
              className="mt-2.5 w-full cartoon-btn bg-[#80ED99] py-2.5 text-sm font-black cursor-pointer"
            >
              儲存這筆消費
            </button>
          </div>
        )}

        {/* 模式 B：AI 助手智慧記帳 */}
        {inputMode === "AI" && (
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#6E6282]">
              輸入自然語句，AI 助手自動辨識金額、分類與 5% 儲蓄：
            </p>
            <div className="flex gap-2">
              <input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAiQuickParse()}
                placeholder="例如：午餐麥當勞 38、搭地鐵 12"
                className="flex-1 cartoon-input bg-white px-3 py-2 text-xs font-black outline-none"
              />
              <button
                type="button"
                onClick={() => handleAiQuickParse()}
                className="cartoon-btn bg-[#E0AAFF] px-3.5 py-2 text-xs font-black shrink-0"
              >
                AI 入帳
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["午餐 40", "飲料 22", "交通 15"].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleAiQuickParse(sample)}
                  className="text-[10px] font-black px-2.5 py-1 rounded-full bg-[#F3E8FF] border border-[#2B213A] hover:bg-[#E0AAFF] transition-colors"
                >
                  + {sample}
                </button>
              ))}
            </div>
            {aiFeedback && (
              <div className="text-center text-xs font-black bg-[#FAF5FF] border-2 border-[#2B213A] py-1.5 px-2 rounded-xl">
                {aiFeedback}
              </div>
            )}
          </div>
        )}

        {/* 模式 C：語音記帳 */}
        {inputMode === "VOICE" && (
          <div className="flex flex-col items-center justify-center py-2 relative">
            <p className="text-[11px] font-bold text-[#7B2CBF] mb-3 text-center">
              說出「吃麥當勞 35 塊」，自動分類並存下 5%
            </p>
            {isListening && (
              <>
                <div className="absolute bg-[#FF7096]/20 rounded-full animate-ping w-20 h-20"></div>
                <div className="absolute bg-[#FF7096]/30 rounded-full animate-pulse w-24 h-24"></div>
              </>
            )}

            <button
              type="button"
              onClick={toggleListening}
              className={`relative z-10 w-16 h-16 rounded-full border-[3px] border-[#2B213A] flex items-center justify-center shadow-[0_4px_0_#2B213A] transition-transform active:translate-y-1 active:shadow-none ${
                isListening ? 'bg-[#FF7096] text-white' : 'bg-[#FFAFCC] text-[#2B213A]'
              }`}
            >
              {isListening ? <Square className="w-6 h-6 fill-current" /> : <Mic className="w-7 h-7" />}
            </button>

            <p className="mt-3 text-xs font-black text-[#2B213A] min-h-[20px] px-2 text-center">
              {transcript || (isListening ? "請說話..." : "點擊麥克風開始說話")}
            </p>

            {voiceStatus && (
              <div className="mt-2 w-full text-center text-xs font-black bg-white border-2 border-[#2B213A] py-1.5 rounded-xl">
                {voiceStatus}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

