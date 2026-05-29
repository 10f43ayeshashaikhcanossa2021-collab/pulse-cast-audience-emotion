import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { getEmotionColor } from "../utils/helpers";

const EMOTIONS = ["joy","excitement","confusion","frustration","anger","neutral"];
const EMOJI = { joy:"😄", excitement:"🎉", confusion:"😕", frustration:"😤", anger:"😡", neutral:"😐" };

export default function EmotionBreakdown({ stats }) {
  const emotions = stats?.emotions || {};
  const data = EMOTIONS.map(e => ({ name: e, value: Math.round((emotions[e] || 0) * 100) })).filter(e => e.value > 0);
  const dominant = [...data].sort((a, b) => b.value - a.value)[0];

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 h-full">
      <h2 className="text-slate-100 font-semibold text-sm mb-3">Emotion Breakdown</h2>
      {data.length === 0 ? (
        <div className="flex items-center justify-center h-40 text-slate-500 text-sm">Waiting for data...</div>
      ) : (
        <>
          <div className="relative">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={data} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={2}>
                  {data.map(entry => <Cell key={entry.name} fill={getEmotionColor(entry.name)}/>)}
                </Pie>
                <Tooltip content={({ active, payload }) =>
                  active && payload?.length
                    ? <div className="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs text-slate-200">{payload[0].name}: {payload[0].value}%</div>
                    : null
                }/>
              </PieChart>
            </ResponsiveContainer>
            {dominant && (
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl">{EMOJI[dominant.name]}</span>
                <span className="text-xs text-slate-300 capitalize mt-1">{dominant.name}</span>
                <span className="text-xs text-slate-400">{dominant.value}%</span>
              </div>
            )}
          </div>
          <div className="space-y-1.5 mt-2">
            {EMOTIONS.filter(e => emotions[e] > 0).map(e => (
              <div key={e} className="flex items-center gap-2">
                <span className="text-xs text-slate-400 w-20 capitalize">{e}</span>
                <div className="flex-1 bg-slate-700 rounded-full h-1.5">
                  <div className="h-1.5 rounded-full transition-all duration-500" style={{ width: `${Math.round((emotions[e] || 0) * 100)}%`, backgroundColor: getEmotionColor(e) }}/>
                </div>
                <span className="text-xs text-slate-400 w-8 text-right">{Math.round((emotions[e] || 0) * 100)}%</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}