export function getEmotionColor(emotion) {
  const colors = {
    joy: "#FBBF24", excitement: "#A78BFA", confusion: "#F97316",
    frustration: "#F59E0B", anger: "#EF4444", neutral: "#6B7280"
  };
  return colors[emotion] || "#6B7280";
}

export function getSentimentColor(sentiment) {
  return sentiment === "positive" ? "#10B981" : sentiment === "negative" ? "#EF4444" : "#6B7280";
}

export function getScoreColor(score) {
  if (score >= 70) return "#10B981";
  if (score >= 40) return "#F59E0B";
  return "#EF4444";
}

export function getSeverityColor(severity) {
  return severity === "urgent" ? "#EF4444" : severity === "warning" ? "#F59E0B" : "#3B82F6";
}

export function truncate(text, len = 80) {
  if (!text) return "";
  return text.length > len ? text.slice(0, len) + "…" : text;
}

export function generateId() {
  return `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}