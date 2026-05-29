import { useState, useRef } from "react";
import { generateId } from "../utils/helpers";

const DEMO_SCRIPT = [
  { delay: 1000, text: "Excited to be here! Let's go! 🎉", author: "user_1" },
  { delay: 2500, text: "Great topic, been waiting for this!", author: "user_2" },
  { delay: 4000, text: "This is amazing content!", author: "user_3" },
  { delay: 5500, text: "Love this session so far", author: "user_4" },
  { delay: 7000, text: "Wait, what did you just say?", author: "user_5" },
  { delay: 8500, text: "I'm a bit confused here...", author: "user_6" },
  { delay: 10000, text: "Can you explain that again? Lost me", author: "user_7" },
  { delay: 11500, text: "Too fast! Can't keep up", author: "user_8" },
  { delay: 13000, text: "Can't hear anything!!!", author: "user_9" },
  { delay: 14000, text: "Audio is completely broken", author: "user_10" },
  { delay: 14800, text: "FIX THE MIC please", author: "user_11" },
  { delay: 15500, text: "This is unacceptable, audio has been bad for 5 mins", author: "user_12" },
  { delay: 16200, text: "Can't hear a single word", author: "user_13" },
  { delay: 17000, text: "I'm leaving if this isn't fixed", author: "user_14" },
  { delay: 18000, text: "Same, waste of time if audio doesn't work", author: "user_15" },
  { delay: 22000, text: "Ok audio is better now, thank you!", author: "user_9" },
  { delay: 23500, text: "Much better! Back on track", author: "user_10" },
  { delay: 25000, text: "Great explanation, this makes sense now", author: "user_6" },
  { delay: 26500, text: "This is so useful, thanks for fixing it!", author: "user_3" },
  { delay: 28000, text: "Mind blown 🤯 This is brilliant", author: "user_1" },
  { delay: 29500, text: "Best session ever! Amazing content", author: "user_2" },
  { delay: 31000, text: "This is incredible, learned so much!", author: "user_4" },
  { delay: 32500, text: "Thank you! Staying for the Q&A for sure", author: "user_7" },
];

export default function ChatSimulator({ sendMessage, open, onToggle }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(1);
  const timeoutsRef = useRef([]);
  const scrollRef = useRef(null);

  const startDemo = () => {
    if (running) return;
    setRunning(true);
    setMessages([]);
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];

    DEMO_SCRIPT.forEach(({ delay, text, author }) => {
      const t = setTimeout(() => {
        const msg = { id: generateId(), text, author, timestamp: new Date().toISOString(), source: "simulator" };
        setMessages(prev => {
          const updated = [...prev, msg];
          setTimeout(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, 50);
          return updated;
        });
        sendMessage(msg);
      }, delay / speed);
      timeoutsRef.current.push(t);
    });

    const last = DEMO_SCRIPT[DEMO_SCRIPT.length - 1].delay;
    timeoutsRef.current.push(setTimeout(() => setRunning(false), last / speed + 1000));
  };

  const stopDemo = () => { timeoutsRef.current.forEach(clearTimeout); setRunning(false); };

  const sendManual = () => {
    if (!input.trim()) return;
    const msg = { id: generateId(), text: input.trim(), author: "You", timestamp: new Date().toISOString(), source: "manual" };
    setMessages(prev => [...prev, msg]);
    sendMessage(msg);
    setInput("");
  };

  if (!open) {
    return (
      <button onClick={onToggle} className="fixed bottom-6 right-6 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-full shadow-lg text-sm font-medium transition-colors z-50">
        💬 Chat Simulator
      </button>
    );
  }

  return (
    <div className="fixed bottom-0 right-0 w-80 h-[500px] bg-slate-900 border border-slate-700 rounded-tl-xl shadow-2xl flex flex-col z-50">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
        <span className="text-slate-100 font-semibold text-sm">Chat Simulator</span>
        <button onClick={onToggle} className="text-slate-400 hover:text-slate-200 text-xl leading-none">×</button>
      </div>
      <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-2">
        <button onClick={running ? stopDemo : startDemo}
          className={`flex-1 text-xs py-1.5 rounded-lg font-medium transition-colors ${running ? "bg-red-600 hover:bg-red-500 text-white" : "bg-indigo-600 hover:bg-indigo-500 text-white"}`}>
          {running ? "⏹ Stop Demo" : "▶ Auto Demo"}
        </button>
        <select value={speed} onChange={e => setSpeed(Number(e.target.value))} className="bg-slate-800 text-slate-300 text-xs rounded px-2 py-1.5 border border-slate-700">
          <option value={0.5}>0.5x</option>
          <option value={1}>1x</option>
          <option value={2}>2x</option>
          <option value={3}>3x</option>
        </select>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2">
        {messages.length === 0 && <p className="text-slate-600 text-xs text-center mt-8">Start demo or type a message</p>}
        {messages.map(msg => (
          <div key={msg.id} className="flex flex-col">
            <span className="text-indigo-400 text-xs font-medium">{msg.author}</span>
            <span className="text-slate-300 text-xs bg-slate-800 rounded-lg px-2 py-1 mt-0.5">{msg.text}</span>
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-slate-800">
        <div className="flex gap-2">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendManual()}
            placeholder="Type a message..."
            className="flex-1 bg-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2 border border-slate-700 focus:outline-none focus:border-indigo-500 placeholder-slate-600"/>
          <button onClick={sendManual} className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-3 py-2 rounded-lg transition-colors">Send</button>
        </div>
      </div>
    </div>
  );
}