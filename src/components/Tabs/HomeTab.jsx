import React, { useState, useRef, useEffect } from 'react';
import { Mic, Square, Sparkles, Pencil } from 'lucide-react';
import { usePawketStore } from '../../store/usePawketStore';
import { CATEGORY_META } from '../../data/constants';
import { getCopy, getLanguageMeta } from '../../utils/i18n';

export const HomeTab = ({ language = 'zh-HK' }) => {
  const {
    budget,
    expenses,
    inputAmount,
    inputCategory,
    setInputAmount,
    setInputCategory,
    logExpense,
    addExpenseFromVoice,
  } = usePawketStore();

  const t = getCopy(language);
  const langMeta = getLanguageMeta(language);

  const [inputMode, setInputMode] = useState('MANUAL');
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceStatus, setVoiceStatus] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = langMeta.speechLang;

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript(t.listening);
    };

    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const text = event.results[current][0].transcript;
      setTranscript(text);

      if (event.results[current].isFinal) {
        const result = addExpenseFromVoice(text);
        if (result?.success) {
          setVoiceStatus(`✅ ${result.categoryName} $${result.amount}`);
        } else {
          setVoiceStatus(`❌ ${result?.msg || ''}`);
        }
        setTimeout(() => setVoiceStatus(''), 4000);
      }
    };

    recognition.onerror = (e) => {
      setIsListening(false);
      if (e.error !== 'no-speech') {
        setVoiceStatus(`⚠️ (${e.error})`);
        setTimeout(() => setVoiceStatus(''), 3000);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, [addExpenseFromVoice, langMeta.speechLang, t.listening]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      if (!recognitionRef.current) {
        setVoiceStatus('⚠️');
        setTimeout(() => setVoiceStatus(''), 3000);
        return;
      }
      setTranscript('');
      setVoiceStatus('');
      try {
        recognitionRef.current.start();
      } catch {}
    }
  };

  const spent = expenses.reduce((s, e) => s + e.amount, 0);
  const totalSavings = expenses.reduce(
    (s, e) => s + (e.saving ?? e.amount * 0.05),
    0
  );
  const parsedAmount = parseFloat(inputAmount) || 0;
  const previewSaving = (parsedAmount * 0.05).toFixed(2);
  const isOverBudget = budget > 0 && spent > budget;

  const handleManualSubmit = () => {
    if (parsedAmount <= 0) return;
    logExpense();
  };

  const handleAiQuickParse = (customText) => {
    const textToParse = (
      typeof customText === 'string' ? customText : aiPrompt
    ).trim();
    if (!textToParse) return;
    const result = addExpenseFromVoice(textToParse);
    if (result?.success) {
      setAiFeedback(`✨ ${result.categoryName} $${result.amount}`);
      setAiPrompt('');
    } else {
      setAiFeedback(`💡 ${result?.msg || ''}`);
    }
    setTimeout(() => setAiFeedback(''), 4000);
  };

  return (
    <div className="w-full space-y-3.5">
      <div className="grid grid-cols-2 gap-3">
        <div className="cartoon-card bg-[#FFFDF9] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-[#7B2CBF]">
            <span>💸</span>
            <span>{t.todaySpent}</span>
          </div>
          <p className="my-1 text-2xl font-black text-[#2B213A]">${spent}</p>
          <span
            className={`inline-block rounded-full border border-[#2B213A] px-2 py-0.5 text-[10px] font-extrabold ${
              !isOverBudget
                ? 'bg-[#B7E4C7] text-[#1B4332]'
                : 'bg-[#FFCCD5] text-[#800F2F]'
            }`}
          >
            {!isOverBudget
              ? `${t.remaining} $${Math.max(0, budget - spent)}`
              : `${t.overBudget} $${spent - budget}`}
          </span>
        </div>

        <div className="cartoon-card bg-[#D8F3DC] p-3.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-[#1B4332]">
            <span>🐷</span>
            <span>{t.autoSaving5}</span>
          </div>
          <p className="my-1 text-2xl font-black text-[#1B4332]">
            ${totalSavings.toFixed(2)}
          </p>
          <span className="inline-block rounded-full border border-[#2B213A] bg-white px-2 py-0.5 text-[10px] font-extrabold text-[#2D6A4F]">
            {t.autoSavingBadge}
          </span>
        </div>
      </div>

      <div className="cartoon-card bg-[#FFFDF9] p-4">
        <div className="mb-3.5 grid grid-cols-3 gap-1.5 rounded-2xl border-2 border-[#2B213A] bg-[#F4EFFA] p-1">
          <button
            type="button"
            onClick={() => setInputMode('MANUAL')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-black transition-all ${
              inputMode === 'MANUAL'
                ? 'border-2 border-[#2B213A] bg-[#80ED99] text-[#2B213A] shadow-[0_2px_0_#2B213A]'
                : 'text-[#6E6282]'
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>{t.manual}</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode('AI')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-black transition-all ${
              inputMode === 'AI'
                ? 'border-2 border-[#2B213A] bg-[#E0AAFF] text-[#2B213A] shadow-[0_2px_0_#2B213A]'
                : 'text-[#6E6282]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.aiAssistant}</span>
          </button>

          <button
            type="button"
            onClick={() => setInputMode('VOICE')}
            className={`flex cursor-pointer items-center justify-center gap-1 rounded-xl py-1.5 text-xs font-black transition-all ${
              inputMode === 'VOICE'
                ? 'border-2 border-[#2B213A] bg-[#FFAFCC] text-[#2B213A] shadow-[0_2px_0_#2B213A]'
                : 'text-[#6E6282]'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span>{t.voice}</span>
          </button>
        </div>

        {inputMode === 'MANUAL' && (
          <div>
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-[#6E6282]">
                  $
                </span>
                <input
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                  inputMode="decimal"
                  placeholder={t.enterAmount}
                  className="cartoon-input w-full bg-white py-2.5 pl-7 pr-3 text-sm font-black outline-none placeholder:text-gray-400"
                />
              </div>
              <select
                value={inputCategory}
                onChange={(e) => setInputCategory(e.target.value)}
                className="cartoon-input w-28 cursor-pointer bg-[#FFF3B0] px-2.5 py-2 text-xs font-black outline-none"
              >
                {Object.entries(CATEGORY_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.icon} {t.categories[key] || meta.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-2 flex items-center justify-between px-1 text-[11px] font-extrabold text-[#2D6A4F]">
              <span>🐷 {t.previewSaving}</span>
              <span>+${previewSaving}</span>
            </div>

            <button
              type="button"
              onClick={handleManualSubmit}
              className="cartoon-btn mt-2.5 w-full cursor-pointer bg-[#80ED99] py-2.5 text-sm font-black"
            >
              {t.saveExpense}
            </button>
          </div>
        )}

        {inputMode === 'AI' && (
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold text-[#6E6282]">{t.aiHint}</p>
            <div className="flex gap-2">
              <input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAiQuickParse()}
                placeholder={t.aiPlaceholder}
                className="cartoon-input flex-1 bg-white px-3 py-2 text-xs font-black outline-none"
              />
              <button
                type="button"
                onClick={() => handleAiQuickParse()}
                className="cartoon-btn shrink-0 cursor-pointer bg-[#E0AAFF] px-3.5 py-2 text-xs font-black"
              >
                {t.aiSubmit}
              </button>
            </div>
            {aiFeedback && (
              <div className="rounded-xl border-2 border-[#2B213A] bg-[#FAF5FF] px-2 py-1.5 text-center text-xs font-black">
                {aiFeedback}
              </div>
            )}
          </div>
        )}

        {inputMode === 'VOICE' && (
          <div className="relative flex flex-col items-center justify-center py-2">
            <p className="mb-3 text-center text-[11px] font-bold text-[#7B2CBF]">
              {t.voiceHint}
            </p>
            {isListening && (
              <>
                <div className="pointer-events-none absolute h-20 w-20 animate-ping rounded-full bg-[#FF7096]/20" />
                <div className="pointer-events-none absolute h-24 w-24 animate-pulse rounded-full bg-[#FF7096]/30" />
              </>
            )}

            <button
              type="button"
              onClick={toggleListening}
              className={`relative z-10 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border-[3px] border-[#2B213A] shadow-[0_4px_0_#2B213A] transition-transform active:translate-y-1 active:shadow-none ${
                isListening
                  ? 'bg-[#FF7096] text-white'
                  : 'bg-[#FFAFCC] text-[#2B213A]'
              }`}
            >
              {isListening ? (
                <Square className="h-6 w-6 fill-current" />
              ) : (
                <Mic className="h-7 w-7" />
              )}
            </button>

            <p className="mt-3 min-h-[20px] px-2 text-center text-xs font-black text-[#2B213A]">
              {transcript || (isListening ? t.speakNow : t.micPrompt)}
            </p>

            {voiceStatus && (
              <div className="mt-2 w-full rounded-xl border-2 border-[#2B213A] bg-white py-1.5 text-center text-xs font-black">
                {voiceStatus}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};