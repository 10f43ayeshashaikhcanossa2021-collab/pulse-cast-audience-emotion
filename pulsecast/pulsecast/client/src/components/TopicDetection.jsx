const TOPIC_ICONS = { audio:"🔊", video:"📹", pace:"⏱️", links:"🔗", content:"📝", registration:"📋", pricing:"💰" };

export default function TopicDetection({ stats }) {
  const topics = stats?.topTopics || [];
  const max = topics[0]?.count || 1;

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 h-full">
      <h2 className="text-slate-100 font-semibold text-sm mb-3">Top Issues Live</h2>
      {topics.length === 0
        ? <div className="flex items-center justify-center h-24 text-slate-500 text-xs">No topics detected yet</div>
        : <div className="space-y-3">
            {topics.map((t, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span>{TOPIC_ICONS[t.topic] || "📌"}</span>
                    <span className="text-slate-200 text-xs capitalize font-medium">{t.topic}</span>
                  </div>
                  <span className="text-xs text-slate-400">{t.count} msgs</span>
                </div>
                <div className="bg-slate-700 rounded-full h-1.5">
                  <div className="h-1.5 rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${(t.count / max) * 100}%` }}/>
                </div>
                {t.samples?.length > 0 && <p className="text-slate-600 text-xs mt-1 truncate">"{t.samples[0]}"</p>}
              </div>
            ))}
          </div>
      }
    </div>
  );
}