class SentimentEngine {
  constructor() {
    this.messages = [];
    this.moodSwingHistory = [];
  }

  addResult(result) {
    this.messages.push({ ...result, timestamp: Date.now() });
    const cutoff = Date.now() - 10 * 60 * 1000;
    this.messages = this.messages.filter(m => m.timestamp > cutoff);
  }

  getWindow(minutes) {
    const cutoff = Date.now() - minutes * 60 * 1000;
    return this.messages.filter(m => m.timestamp > cutoff);
  }

  calcDistribution(msgs) {
    if (!msgs.length) return { positive: 0, neutral: 0, negative: 0 };
    const counts = { positive: 0, neutral: 0, negative: 0 };
    msgs.forEach(m => counts[m.sentiment]++);
    return {
      positive: +(counts.positive / msgs.length).toFixed(3),
      neutral: +(counts.neutral / msgs.length).toFixed(3),
      negative: +(counts.negative / msgs.length).toFixed(3)
    };
  }

  calcEmotions(msgs) {
    if (!msgs.length) return {};
    const counts = {};
    msgs.forEach(m => { counts[m.emotion] = (counts[m.emotion] || 0) + 1; });
    const total = msgs.length;
    const result = {};
    Object.keys(counts).forEach(e => { result[e] = +(counts[e] / total).toFixed(3); });
    return result;
  }

  detectMoodSwing() {
    const now = Date.now();
    const last30s = this.messages.filter(m => m.timestamp > now - 30000);
    const prev30s = this.messages.filter(m => m.timestamp > now - 60000 && m.timestamp <= now - 30000);

    if (last30s.length < 3 || prev30s.length < 3) return null;

    const lastNeg = last30s.filter(m => m.sentiment === "negative").length / last30s.length;
    const prevNeg = prev30s.filter(m => m.sentiment === "negative").length / prev30s.length;
    const lastPos = last30s.filter(m => m.sentiment === "positive").length / last30s.length;
    const prevPos = prev30s.filter(m => m.sentiment === "positive").length / prev30s.length;

    if (lastNeg - prevNeg > 0.25) {
      const topEmotion = this.getDominantEmotion(last30s);
      return { detected: true, direction: "negative", magnitude: +(lastNeg - prevNeg).toFixed(2), trigger: topEmotion };
    }
    if (prevPos - lastPos > 0.30) {
      return { detected: true, direction: "engagement_drop", magnitude: +(prevPos - lastPos).toFixed(2), trigger: "positive drop" };
    }
    return null;
  }

  getDominantEmotion(msgs) {
    if (!msgs.length) return "neutral";
    const counts = {};
    msgs.forEach(m => { counts[m.emotion] = (counts[m.emotion] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }

  getMessageRate() {
    const last1min = this.getWindow(1);
    return last1min.length;
  }

  getStats() {
    const w1 = this.getWindow(1);
    const w3 = this.getWindow(3);
    const w5 = this.getWindow(5);
    return {
      timestamp: new Date().toISOString(),
      windows: {
        "1min": this.calcDistribution(w1),
        "3min": this.calcDistribution(w3),
        "5min": this.calcDistribution(w5)
      },
      emotions: this.calcEmotions(w1),
      moodSwing: this.detectMoodSwing(),
      messageRate: this.getMessageRate(),
      totalProcessed: this.messages.length
    };
  }
}

module.exports = new SentimentEngine();