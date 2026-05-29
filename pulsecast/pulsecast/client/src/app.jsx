import { useState } from "react";
import { useSocket } from "./hooks/useSocket";
import SentimentTimeline from "./components/SentimentTimeline";
import EmotionBreakdown from "./components/EmotionBreakdown";
import AutoHighlights from "./components/AutoHighlights";
import ModeratorAlerts from "./components/ModeratorAlerts";
import SuggestedReplies from "./components/SuggestedReplies";
import EngagementScore from "./components/EngagementScore";
import TopicDetection from "./components/TopicDetection";
import ChatSimulator from "./components/ChatSimulator";
import PostEventReport from "./components/PostEventReport";

export default function App() {
  const { connected, stats, alerts, analysisResults, report, distressAlerts, sendMessage, resolveAlert, endSession } = useSocket();
  const [simulatorOpen, setSimulatorOpen] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [campusMode, setCampusMode] = useState(false);

  const handleEndSession = () => { endSession(); setShowReport(true); };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4">
      <header className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-lg">📡</div>
          <div>
            <h1 className="text-lg font-bold text-slate-100">PulseCast</h1>
            <p className="text-slate-500 text-xs">Live Audience Mood Dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <span className="text-slate-400 text-xs">🧠 Campus Mode</span>
            <div onClick={() => setCampusMode(p => !p)} className={"w-9 h-5 rounded-full transition-colors relative " + (campusMode ? "bg-purple-600" : "bg-slate-700")}>
              <div className={"absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all " + (campusMode ? "left-4" : "left-0.5")}/>
            </div>
          </label>
          <div className="flex items-center gap-2 bg-slate-800 rounded-full px-3 py-1.5">
            <span className={"w-2 h-2 rounded-full " + (connected ? "bg-emerald-500 animate-pulse" : "bg-red-500")}/>
            <span className="text-xs text-slate-400">{connected ? "Live" : "Connecting..."}</span>
          </div>
          <button onClick={handleEndSession} className="bg-slate-700 hover:bg-red-600 text-slate-300 hover:text-white text-xs px-4 py-2 rounded-full transition-colors font-medium">
            End Session
          </button>
        </div>
      </header>

      <div className="mb-4"><EngagementScore stats={stats}/></div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="col-span-2"><SentimentTimeline stats={stats}/></div>
        <div><EmotionBreakdown stats={stats}/></div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="col-span-2 h-64"><AutoHighlights analysisResults={analysisResults} stats={stats}/></div>
        <div className="h-64"><TopicDetection stats={stats}/></div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="h-72"><ModeratorAlerts alerts={alerts} distressAlerts={campusMode ? distressAlerts : []} resolveAlert={resolveAlert}/></div>
        <div className="h-72"><SuggestedReplies alerts={alerts}/></div>
      </div>

      <div className="grid grid-cols-4 gap-3 mb-4">
        {[
          { label: "Messages/min", value: stats?.messageRate || 0 },
          { label: "Total Processed", value: stats?.totalProcessed || 0 },
          { label: "Active Alerts", value: alerts.filter(a => !a.resolved).length },
          { label: "Engagement", value: (stats?.engagementScore || 0) + "/100" }
        ].map((s, i) => (
          <div key={i} className="bg-slate-800 rounded-xl border border-slate-700 px-4 py-3 text-center">
            <p className="text-slate-100 font-bold text-xl">{s.value}</p>
            <p className="text-slate-500 text-xs mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      <ChatSimulator sendMessage={sendMessage} open={simulatorOpen} onToggle={() => setSimulatorOpen(p => !p)}/>
      {showReport && report && <PostEventReport report={report} onClose={() => setShowReport(false)}/>}
    </div>
  );
}
