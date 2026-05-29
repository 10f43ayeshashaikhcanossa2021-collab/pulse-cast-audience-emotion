import { useState } from "react";
import { getEmotionColor, truncate } from "../utils/helpers";

export default function AutoHighlights({ analysisResults, stats }) {
  const [tab, setTab] = useState("negative");

  const negative = [...analysisResults].filter(r => r.sentiment === "negative").sort((a, b) => (a.sentimentScore || 0) - (b.sentimentScore || 0)).slice(0, 5);
  const positive = [...analysisResults].filter(r => r.sentiment === "positive").sort((a, b) => (b.sentimentScore || 0) - (a.sentimentScore || 0)).slice(0, 5);
  const topTopics = stats?.topTopics || [];

  const MessageCard = ({ msg, type }) => (
    <div className="bg-slate-900 rounded-lg p-3 border border-slate-700">
      <div className="flex items-start justify-between gap-2">
        <p className="text-slate-200 text-xs leading-relaxed">{truncate(msg.text, 100)}</p>
        <span className="text-xs px-2 py-0.5 rounded-full shrink-0 capitalize font-medium" style={{ backgroundColor: getEmotionColor(msg.emotion) + "33", color: getEmotionColor(msg.emotion) }}>
          {msg.emotion}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="flex-1 bg-slate-700 rounded-full h-1">
          <div className="h-1 rounded-full" style={{ width: `${Math.abs(msg.sentimentScore || 0) * 100}%`, backgroundColor: type === "negative" ? "#EF4444" : "#10B981" }}/>
        </div>
        <span className="text-slate-500 text-xs">{Math.round(Math.abs(msg.sentimentScore || 0) * 100)}%</span>
      </div>
    </div>
  );

  const tabs = [
    { id: "negative", label: "🔴 Negative", count: negative.length },
    { id: "positive", label: "🟢 Positive", count: positive.length },
    { id: "clusters", label: "📦 Clusters", count: topTopics.length }
  ];

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 h-full flex flex-col">
      <h2 className="text-slate-100 font-semibold text-sm mb-3">Auto-Highlights</h2>
      <div className="flex gap-1 mb-3">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 text-xs py-1.5 px-2 rounded-lg transition-colors ${tab === t.id ? "bg-indigo-600 text-white" : "bg-slate-700 text-slate-400 hover:bg-slate-600"}`}>
            {t.label} {t.count > 0 && <span className="opacity-70">({t.count})</span>}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto space-y-2">
        {tab === "negative" && (negative.length === 0 ? <p className="text-slate-500 text-xs text-center py-6">No negative messages yet</p> : negative.map((msg, i) => <MessageCard key={i} msg={msg} type="negative"/>))}
        {tab === "positive" && (positive.length === 0 ? <p className="text-slate-500 text-xs text-center py-6">No positive messages yet</p> : positive.map((msg, i) => <MessageCard key={i} msg={msg} type="positive"/>))}
        {tab === "clusters" && (topTopics.length === 0
          ? <p className="text-slate-500 text-xs text-center py-6">No clusters detected yet</p>
          : topTopics.map((t, i) => (
              <div key={i} className="bg-slate-900 rounded-lg p-3 border border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="text-slate-200 text-xs capitalize font-medium">{t.topic}</span>
                  <span className="text-xs bg-indigo-600/30 text-indigo-300 px-2 py-0.5 rounded-full">{t.count} msgs</span>
                </div>
                {t.samples?.slice(0, 2).map((s, j) => <p key={j} className="text-slate-500 text-xs mt-1 truncate">"{s}"</p>)}
              </div>
            ))
        )}
      </div>
    </div>
  );
}