import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useAuthStore } from '../../store/useAuthStore';
import { X, Send, ArrowLeft, Lock } from 'lucide-react';

export const ChatModal = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  
  // 当前房间：默认是公共大厅
  const [currentRoom, setCurrentRoom] = useState("global_room");
  // 私聊对象（如果为 null 则在大厅）
  const [chatTarget, setChatTarget] = useState(null);
  
  const scrollRef = useRef(null);

  // 生成私聊房间号（将两个邮箱按字母排序拼接，确保 A 找 B 和 B 找 A 是同一个房间）
  const getPrivateRoomId = (email1, email2) => {
    const sorted = [email1.toLowerCase(), email2.toLowerCase()].sort();
    return `private_${sorted[0]}_${sorted[1]}`;
  };

  // 1. 监听房间变化，获取历史消息并订阅实时推送
  useEffect(() => {
    if (!isOpen || !user) return;

    setMessages([]); // 切换房间时先清空当前消息

    // 拉取该房间最近的 50 条消息
    const fetchMessages = async () => {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('room_id', currentRoom)
        .order('created_at', { ascending: true })
        .limit(50);
      
      if (!error && data) {
        setMessages(data);
      }
    };
    fetchMessages();

    // 订阅当前房间的 Realtime 新消息
    const channel = supabase
      .channel(`room:${currentRoom}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${currentRoom}` },
        (payload) => {
          setMessages((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [isOpen, user, currentRoom]);

  // 2. 滚动到底部
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  // 3. 发送消息
  const sendMessage = async (e) => {
    e?.preventDefault();
    if (!input.trim() || !user) return;

    const content = input;
    setInput(""); 

    // 插入資料庫（這裡的 room_id 會根據當前是在大廳還是私聊動態變化）
    const { error } = await supabase
      .from('messages')
      .insert([
        { room_id: currentRoom, sender_email: user.email, content: content }
      ]);

    if (error) console.error("發送失敗:", error);
  };

  // 4. 點擊別人頭像/氣泡，發起私聊
  const startPrivateChat = (targetEmail) => {
    if (targetEmail === user.email) return; // 不能跟自己私聊
    const roomId = getPrivateRoomId(user.email, targetEmail);
    setChatTarget(targetEmail);
    setCurrentRoom(roomId);
  };

  // 5. 返回公共大廳
  const backToGlobal = () => {
    setChatTarget(null);
    setCurrentRoom("global_room");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2B213A]/60 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="cartoon-card bg-[#E0F7FA] w-full max-w-md h-[80vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-10">
        
        {/* 聊天室頭部 */}
        <div className="flex items-center justify-between p-4 bg-[#FFFDF9] border-b-[3px] border-[#2B213A]">
          <div className="flex items-center gap-2">
            {chatTarget ? (
              <button onClick={backToGlobal} className="p-1.5 bg-[#FFAFCC] rounded-full border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A] active:translate-y-0.5">
                <ArrowLeft className="w-4 h-4 text-[#2B213A]" />
              </button>
            ) : (
              <span className="w-10 h-10 rounded-full bg-white border-2 border-[#2B213A] flex items-center justify-center text-xl shadow-[0_2px_0_#2B213A]">
                🌍
              </span>
            )}
            
            <div>
              <h2 className="text-sm font-black text-[#2B213A] flex items-center gap-1">
                {chatTarget ? (
                  <><Lock className="w-3.5 h-3.5 text-[#FF477E]"/> 與 {chatTarget.split('@')[0]} 私聊中</>
                ) : (
                  "PAWKET 公共大廳"
                )}
              </h2>
              <p className="text-[10px] font-bold text-[#6E6282]">
                我的身份: {user?.email.split('@')[0] || '未登入'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 bg-[#FFAFCC] rounded-full border-2 border-[#2B213A] active:translate-y-0.5 shadow-[0_2px_0_#2B213A]">
            <X className="w-5 h-5 text-[#2B213A]" />
          </button>
        </div>

        {/* 聊天記錄區 */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
          
          {/* 大廳提示語 */}
          {!chatTarget && messages.length > 0 && (
            <div className="text-center text-[10px] font-bold text-[#6E6282] bg-[#F3E8FF] py-1.5 rounded-full mb-4">
              💡 點擊他人的名字或對話框，可以發起私聊！
            </div>
          )}

          {messages.length === 0 && (
            <div className="text-center text-xs font-bold text-gray-400 mt-10">
              {chatTarget ? "私聊房間空空如也，快打個招呼吧！" : "還沒有人說話，快來搶沙發吧！"}
            </div>
          )}
          
          {messages.map((msg) => {
            const isMe = msg.sender_email === user?.email;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                <div 
                  onClick={() => !isMe && !chatTarget && startPrivateChat(msg.sender_email)}
                  className={`max-w-[85%] px-4 py-2.5 rounded-2xl border-2 border-[#2B213A] shadow-[0_2px_0_#2B213A] transition-transform ${
                    isMe ? "bg-[#80ED99] rounded-br-sm" : "bg-[#FFFDF9] rounded-bl-sm"
                  } ${!isMe && !chatTarget ? "cursor-pointer hover:-translate-y-0.5 hover:bg-[#FFF0F6]" : ""}`}
                >
                  {!isMe && (
                    <p className="text-[9px] font-extrabold text-[#FF477E] mb-0.5">
                      {msg.sender_email.split('@')[0]}
                    </p>
                  )}
                  <p className="text-xs font-bold text-[#2B213A] leading-relaxed">{msg.content}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* 輸入區 */}
        <form onSubmit={sendMessage} className="p-3 bg-[#FFFDF9] border-t-[3px] border-[#2B213A] flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={user ? (chatTarget ? `對 ${chatTarget.split('@')[0]} 說...` : "在大廳輸入訊息...") : "請先登入才能聊天"}
            disabled={!user}
            className="flex-1 cartoon-input bg-white px-4 py-2.5 text-xs font-bold outline-none disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={!user}
            className="cartoon-btn bg-[#FFD166] px-4 py-2 flex items-center justify-center disabled:opacity-50"
          >
            <Send className="w-5 h-5 text-[#2B213A]" />
          </button>
        </form>
      </div>
    </div>
  );
};