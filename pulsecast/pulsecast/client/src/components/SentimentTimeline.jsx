import { useEffect, useState } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function SentimentTimeline({ stats }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!stats) return;
    const w = stats.windows?.["1min"] || {};
    setHistory(prev => {
      const point = {
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        positive: Math.round((w.positive || 0) * 100),
        neutral: Math.round((w.neutral || 0) * 100),
        negative: Math.round((w.negative || 0) * 100),
        moodSwing: stats.moodSwing?.detected || false
      };
      return [...prev, point].slice(-60);
    });
  }, [stats]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-slate-900 border border-slate-600 rounded-lg p-3 text-xs">
        <p className="text-slate-400 mb-1">{label}</p>
        {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}%</p>)}
      </div>
    );
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-slate-100 font-semibold text-sm">Live Sentiment Timeline</h2>
        <div className="flex gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"/>Positive</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-500 inline-block"/>Neutral</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"/>Negative</span>
        </div>
      </div>

      {history.length < 2 ? (
        <div className="flex items-center justify-center h-48 text-slate-500 text-sm">Waiting for messages...</div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={history} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
            <defs>
              <linearGradient id="gPos" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/><stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gNeg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.4}/><stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="gNeu" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6B7280" stopOpacity={0.3}/><stop offset="95%" stopColor="#6B7280" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="time" tick={{ fill: "#64748B", fontSize: 10 }} interval="preserveStartEnd"/>
            <YAxis tick={{ fill: "#64748B", fontSize: 10 }} domain={[0, 100]} unit="%"/>
            <Tooltip content={<CustomTooltip />}/>
            <Area type="monotone" dataKey="positive" stroke="#10B981" fill="url(#gPos)" strokeWidth={2}/>
            <Area type="monotone" dataKey="neutral" stroke="#6B7280" fill="url(#gNeu)" strokeWidth={2}/>
            <Area type="monotone" dataKey="negative" stroke="#EF4444" fill="url(#gNeg)" strokeWidth={2}/>
          </AreaChart>
        </ResponsiveContainer>
      )}

      {stats?.moodSwing?.detected && (
        <div className="mt-2 flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block"/>
          <span className="text-red-400 text-xs font-medium">
            Mood Swing: {stats.moodSwing.direction} shift ({Math.round(stats.moodSwing.magnitude * 100)}%)
          </span>
        </div>
      )}
    </div>
  );
}   