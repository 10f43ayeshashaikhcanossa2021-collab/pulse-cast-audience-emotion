import { useState } from "react";
import { getEmotionColor } from "../utils/helpers";

const REPLY_TEMPLATES = {
  anger_spike: [
    { text: "We hear you and we're addressing the issue right now. Thank you for your patience! 🙏", emotion: "anger", topic: "general" },
    { text: "Apologies for the disruption! Working on a fix—please bear with us for 2 minutes.", emotion: "anger", topic: "general" },
    { text: "Thanks for flagging this. We're on it!", emotion: "frustration", topic: "general" }
  ],
  confusion_wave: [
    { text: "Let me pause and recap that section. Here's a quick summary of what we covered...", emotion: "confusion", topic: "content" },
    { text: "Good point—let me explain that differently with a concrete example. 📝", emotion: "confusion", topic: "content" },
    { text: "I'll slow down! Let me break this into 3 simple steps.", emotion: "confusion", topic: "pace" }
  ],
  disengagement: [
    { text: "Quick check-in! How's everyone doing? Drop a 1-5 in chat 👇", emotion: "neutral", topic: "engagement" },
    { text: "Let's make this interactive—what questions do you have so far?", emotion: "neutral", topic: "engagement" },
    { text: "Quick poll time! Are you following along? React with ✅ or ❓", emotion: "neutral", topic: "engagement" }
  ],
  default: [
    { text: "Thank you all for being here! Let us know if you have any questions. 😊", emotion: "neutral", topic: "general" },
    { text: "We appreciate your engagement! Keep the questions coming.", emotion: "neutral", topic: "general" }
  ]
};

export default function SuggestedReplies({ alerts }) {
  const [copied, setCopied] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editTexts, setEditTexts] = useState({});

  const topAlert = alerts.find(a => !a.resolved);
  const templateKey = topAlert?.type || "default";
  const templates = topAlert?.suggestedReplies?.length ? topAlert.suggestedReplies : REPLY_TEMPLATES[templateKey] || REPLY_TEMPLATES.default;

  const copy = (text, id) => {
    navigator.clipboard.writeText(editTexts[id] || text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-slate-100 font-semibold text-sm">Suggested Replies</h2>
        {topAlert && <span className="text-xs bg-indigo-600/30 text-indigo-300 px-2 py-0.5 rounded-full capitalize">{topAlert.type?.replace("_", " ")}</span>}
      </div>
      <div className="flex-1 overflow-y-auto space-y-3">
        {templates.map((reply, i) => {
          const id = `reply_${i}`;
          const isEditing = editingId === id;
          const displayText = editTexts[id] || reply.text;
          return (
            <div key={i} className="bg-slate-900 rounded-lg p-3 border border-slate-700">
              <div className="flex gap-2 mb-2">
                <span className="text-xs px-2 py-0.5 rounded-full capitalize" style={{ backgroundColor: getEmotionColor(reply.emotion) + "33", color: getEmotionColor(reply.emotion) }}>{reply.emotion}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-700 text-slate-400 capitalize">{reply.topic}</span>
              </div>
              {isEditing
                ? <textarea className="w-full bg-slate-800 text-slate-200 text-xs rounded p-2 border border-indigo-500 focus:outline-none resize-none" rows={3} value={displayText} onChange={e => setEditTexts(prev => ({ ...prev, [id]: e.target.value }))}/>
                : <p className="text-slate-300 text-xs leading-relaxed">{displayText}</p>
              }
              <div className="flex gap-2 mt-2">
                <button onClick={() => copy(reply.text, id)} className={`flex-1 text-xs py-1.5 rounded-lg transition-colors font-medium ${copied === id ? "bg-emerald-600 text-white" : "bg-indigo-600 hover:bg-indigo-500 text-white"}`}>
                  {copied === id ? "✅ Copied!" : "📋 Copy"}
                </button>
                <button onClick={() => setEditingId(isEditing ? null : id)} className="text-xs py-1.5 px-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">
                  {isEditing ? "Done" : "Edit"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}