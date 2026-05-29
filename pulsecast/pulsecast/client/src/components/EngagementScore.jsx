import { useState, useEffect } from "react";
import { LineChart, Line, ResponsiveContainer, Tooltip } from "recharts";
import { getScoreColor } from "../utils/helpers";

function getHostTips(stats, score) {
  const tips = [];
  const emotions = stats?.emotions || {};
  const w1 = stats?.windows?.["1min"] || {};
  if (score < 40 && (emotions.confusion || 0) > 0.3) tips.push("🐢 Slow down. Repeat the last key point with a concrete example.");
  if (score < 50 && (stats?.messageRate || 0) < 2) tips.push("💬 Re-engage: Ask a direct question or run a quick poll.");
  if ((emotions.anger || 0) > 0.2) tips.push("🔥 Pause and address the top complaint directly right now.");
  if (score > 70) tips.push("🚀 Great energy! Keep this pace and interaction level going.");
  if ((emotions.confusion || 0) > 0.4) tips.push("📋 Confusion rising—give a recap and ask 'Does this make sense?'");
  if ((w1.negative || 0) > 0.5) tips.push("⚡ Negativity spike—address the main complaint in the next 30 seconds.");
  return tips.slice(0, 2);
}

export default function EngagementScore({ stats }) {
  const [scoreHistory, setScoreHistory] = useState([]);
  const score = stats?.engagementScore || 0;
  const color = getScoreColor(score);
  const tips = getHostTips(stats, score);

  useEffect(() => {
    if (stats?.engagementScore !== undefined) {
      setScoreHistory(prev => [...prev, { score: stats.engagementScore }].slice(-20));
    }
  }, [stats?.engagementScore]);

  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
      <h2 className="text-slate-100 font-semibold text-sm mb-3">Engagement Score</h2>
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <svg width="96" height="96" viewBox="0 0 96 96">
            <circle cx="48" cy="48" r="40" fill="none" stroke="#1E293B" strokeWidth="8"/>
            <circle cx="48" cy="48" r="40" fill="none" stroke={color} strokeWidth="8" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" transform="rotate(-90 48 48)" style={{ transition: "stroke-dashoffset 0.5s ease" }}/>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold" style={{ color }}>{score}</span>
            <span className="text-slate-500 text-xs">/ 100</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-slate-400 text-xs mb-1">Trend</p>
          {scoreHistory.length > 1
            ? <ResponsiveContainer width="100%" height={50}><LineChart data={scoreHistory}><Line type="monotone" dataKey="score" stroke={color} strokeWidth={2} dot={false}/><Tooltip content={({ active, payload }) => active && payload?.length ? <div className="bg-slate-900 text-xs px-2 py-1 rounded text-slate-200">{payload[0].value}</div> : null}/></LineChart></ResponsiveContainer>
            : <div className="text-slate-600 text-xs">Building trend...</div>
          }
          <div className="flex gap-3 mt-1 text-xs text-slate-500">
            <span>Rate: {stats?.messageRate || 0}/min</span>
            <span>Total: {stats?.totalProcessed || 0}</span>
          </div>
        </div>
      </div>
      {tips.length > 0 && (
        <div className="mt-3 space-y-1.5">
          <p className="text-slate-400 text-xs font-medium">Host Tips</p>
          {tips.map((tip, i) => <div key={i} className="bg-slate-900 rounded-lg px-3 py-2 text-xs text-slate-300 border border-slate-700">{tip}</div>)}
        </div>
      )}
    </div>
  );
}