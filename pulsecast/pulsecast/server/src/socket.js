const { Server } = require("socket.io");
const { analyzeBatch } = require("./services/tenseai");
const sentimentEngine = require("./services/sentimentEngine");
const topicDetector = require("./services/topicDetector");
const alertEngine = require("./services/alertEngine");
const { saveMessage, saveSentimentLog, saveTopic, saveAlert, saveEngagementScore } = require("./services/db");

let recentMessages = [];
let messageQueue = [];
let processing = false;
let sessionMessages = [];

function calcEngagementScore(stats) {
  const { messageRate, windows, emotions } = stats;
  const w1 = windows?.["1min"] || {};
  const expectedRate = 5;
  let score = 50;
  score += Math.min((messageRate / expectedRate) * 20, 20);
  score += ((w1.positive || 0) - (w1.negative || 0)) * 20;
  score -= (emotions?.confusion || 0) * 15;
  score -= (emotions?.anger || 0) * 20;
  return Math.round(Math.max(0, Math.min(100, score)));
}

async function processQueue(io) {
  if (processing || messageQueue.length === 0) return;
  processing = true;

  const batch = messageQueue.splice(0, 10);
  try {
    const results = await analyzeBatch(batch);

    results.forEach((result, i) => {
      const msg = batch[i];
      const topics = topicDetector.addMessage(msg.text, msg.id);
      const fullResult = { ...result, topics, text: msg.text };

      sentimentEngine.addResult(fullResult);
      recentMessages.push({ ...msg, ...fullResult });
      sessionMessages.push({ ...msg, ...fullResult, timestamp: Date.now() });
      if (recentMessages.length > 200) recentMessages.shift();

      io.emit("analysis:result", fullResult);

      // Save to database
      saveMessage(msg);
      saveSentimentLog(msg.id, result.sentiment, result.score, result.confidence);
      
      topics.forEach(topic => {
        saveTopic(topic.name, topic.confidence);
      });

      const distress = alertEngine.checkDistress(msg.text, msg.id);
      if (distress) {
        io.emit("alert:distress", distress);
        saveAlert(distress);
      }
    });

    const stats = sentimentEngine.getStats();
    const topTopics = topicDetector.getTopTopics(5);
    const engagementScore = calcEngagementScore(stats);
    const newAlerts = alertEngine.check(stats, recentMessages);

    io.emit("stats:update", { ...stats, engagementScore, topTopics });
    newAlerts.forEach(alert => {
      io.emit("alert:triggered", alert);
      saveAlert(alert);
    });

    // Save engagement score
    saveEngagementScore(engagementScore, recentMessages.length, new Set(recentMessages.map(m => m.author)).size);

  } catch (err) {
    console.error("Processing error:", err);
  }

  processing = false;
}

function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: process.env.CORS_ORIGIN || "http://localhost:5173", methods: ["GET", "POST"] }
  });

  setInterval(() => processQueue(io), 2000);

  setInterval(() => {
    const stats = sentimentEngine.getStats();
    const topTopics = topicDetector.getTopTopics(5);
    const engagementScore = calcEngagementScore(stats);
    io.emit("stats:update", { ...stats, engagementScore, topTopics });
  }, 3000);

  io.on("connection", (socket) => {
    console.log("Client connected:", socket.id);

    socket.on("message:incoming", (msg) => {
      messageQueue.push(msg);
    });

    socket.on("alert:resolve", ({ alertId }) => {
      alertEngine.resolveAlert(alertId);
    });

    socket.on("session:end", () => {
      const report = generateReport();
      socket.emit("report:ready", report);
    });

    socket.on("disconnect", () => {
      console.log("Client disconnected:", socket.id);
    });
  });

  return io;
}

function generateReport() {
  const msgs = sessionMessages;
  if (!msgs.length) return null;

  const duration = msgs.length > 1
    ? Math.round((msgs[msgs.length - 1].timestamp - msgs[0].timestamp) / 60000)
    : 0;

  const pos = msgs.filter(m => m.sentiment === "positive");
  const neg = msgs.filter(m => m.sentiment === "negative");

  let bestWindow = { score: -1, msgs: [], timestamp: null };
  let worstWindow = { score: 2, msgs: [], timestamp: null };

  msgs.forEach((m, i) => {
    const window = msgs.slice(Math.max(0, i - 5), i + 5);
    const posRatio = window.filter(w => w.sentiment === "positive").length / window.length;
    const negRatio = window.filter(w => w.sentiment === "negative").length / window.length;
    if (posRatio > bestWindow.score) { bestWindow = { score: posRatio, msgs: window, timestamp: m.timestamp }; }
    if (negRatio > (1 - worstWindow.score)) { worstWindow = { score: 1 - negRatio, msgs: window, timestamp: m.timestamp }; }
  });

  const topTopics = topicDetector.getTopTopics(3);

  return {
    sessionId: `session_${Date.now()}`,
    duration,
    totalMessages: msgs.length,
    overallSentiment: {
      positive: +(pos.length / msgs.length).toFixed(2),
      neutral: +((msgs.length - pos.length - neg.length) / msgs.length).toFixed(2),
      negative: +(neg.length / msgs.length).toFixed(2)
    },
    bestMoment: {
      timestamp: bestWindow.timestamp,
      messages: bestWindow.msgs.slice(0, 3).map(m => m.text),
      score: +bestWindow.score.toFixed(2)
    },
    worstMoment: {
      timestamp: worstWindow.timestamp,
      messages: worstWindow.msgs.slice(0, 3).map(m => m.text),
      score: +(1 - worstWindow.score).toFixed(2)
    },
    topIssues: topTopics,
    recommendations: generateRecommendations(msgs, topTopics)
  };
}

function generateRecommendations(msgs, topIssues) {
  const recs = [];
  const confusionRatio = msgs.filter(m => m.emotion === "confusion").length / msgs.length;
  const angerRatio = msgs.filter(m => m.emotion === "anger").length / msgs.length;

  if (confusionRatio > 0.2) recs.push("High confusion detected—consider adding more examples and pausing for Q&A more frequently.");
  if (angerRatio > 0.15) recs.push("Frustration was elevated—address technical issues faster and set clear expectations upfront.");
  if (topIssues.find(t => t.topic === "audio")) recs.push("Audio was flagged multiple times—test all equipment thoroughly before the next session.");
  if (topIssues.find(t => t.topic === "pace")) recs.push("Pacing was a concern—consider a brief recap slide every 10 minutes.");
  if (!recs.length) recs.push("Great session! Keep the same energy and interaction level for next time.");
  return recs;
}

module.exports = { initSocket };