export default function PostEventReport({ report, onClose }) {
  if (!report) return null;

  const copy = () => {
    const text = `PulseCast Session Report\nDuration: ${report.duration} min | Messages: ${report.totalMessages}\nSentiment: ${Math.round(report.overallSentiment.positive * 100)}% Positive, ${Math.round(report.overallSentiment.negative * 100)}% Negative\nTop Issues: ${report.topIssues?.map(t => `${t.topic} (${t.count})`).join(", ")}\nRecommendations:\n${report.recommendations?.map((r, i) => `${i + 1}. ${r}`).join("\n")}`;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 rounded-2xl border border-slate-700 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div>
            <h2 className="text-slate-100 font-bold text-lg">📊 Post-Event Report</h2>
            <p className="text-slate-500 text-xs mt-0.5">Session ID: {report.sessionId}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 text-xl">×</button>
        </div>
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-slate-300 font-semibold text-sm mb-3">Session Overview</h3>
            <div className="grid grid-cols-3 gap-3">
              {[{ label: "Duration", value: `${report.duration} min` }, { label: "Total Messages", value: report.totalMessages }, { label: "Positive Rate", value: `${Math.round(report.overallSentiment.positive * 100)}%` }].map((s, i) => (
                <div key={i} className="bg-slate-800 rounded-lg p-3 text-center">
                  <p className="text-slate-100 font-bold text-lg">{s.value}</p>
                  <p className="text-slate-500 text-xs">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="flex rounded-full overflow-hidden h-3 mt-3">
              <div className="bg-emerald-500" style={{ width: `${Math.round(report.overallSentiment.positive * 100)}%` }}/>
              <div className="bg-slate-600" style={{ width: `${Math.round(report.overallSentiment.neutral * 100)}%` }}/>
              <div className="bg-red-500" style={{ width: `${Math.round(report.overallSentiment.negative * 100)}%` }}/>
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>✅ {Math.round(report.overallSentiment.positive * 100)}% Positive</span>
              <span>⬜ {Math.round(report.overallSentiment.neutral * 100)}% Neutral</span>
              <span>❌ {Math.round(report.overallSentiment.negative * 100)}% Negative</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
              <p className="text-emerald-400 font-semibold text-xs mb-2">🏆 Best Moment</p>
              <p className="text-slate-400 text-xs mb-2">Score: {Math.round(report.bestMoment.score * 100)}%</p>
              {report.bestMoment.messages?.slice(0, 2).map((m, i) => <p key={i} className="text-slate-300 text-xs italic">"{m}"</p>)}
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
              <p className="text-red-400 font-semibold text-xs mb-2">⚠️ Worst Moment</p>
              <p className="text-slate-400 text-xs mb-2">Score: {Math.round(report.worstMoment.score * 100)}%</p>
              {report.worstMoment.messages?.slice(0, 2).map((m, i) => <p key={i} className="text-slate-300 text-xs italic">"{m}"</p>)}
            </div>
          </div>

          {report.topIssues?.length > 0 && (
            <div>
              <h3 className="text-slate-300 font-semibold text-sm mb-3">Top Issues</h3>
              {report.topIssues.map((issue, i) => (
                <div key={i} className="flex items-center justify-between bg-slate-800 rounded-lg px-3 py-2 mb-2">
                  <span className="text-slate-300 text-xs capitalize">{issue.topic}</span>
                  <span className="text-indigo-300 text-xs">{issue.count} messages</span>
                </div>
              ))}
            </div>
          )}

          <div>
            <h3 className="text-slate-300 font-semibold text-sm mb-3">Recommendations</h3>
            {report.recommendations?.map((rec, i) => (
              <div key={i} className="flex gap-3 bg-slate-800 rounded-lg p-3 mb-2">
                <span className="text-indigo-400 font-bold text-xs shrink-0">{i + 1}.</span>
                <p className="text-slate-300 text-xs leading-relaxed">{rec}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={copy} className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm py-2.5 rounded-xl font-medium transition-colors">📋 Copy Report</button>
            <button onClick={onClose} className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm py-2.5 rounded-xl font-medium transition-colors">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}