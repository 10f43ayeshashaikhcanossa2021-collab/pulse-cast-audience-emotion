const TOPIC_BUCKETS = {
  audio: ["audio","sound","hear","mic","mute","volume","echo","noise","static","silent","quiet"],
  video: ["video","screen","share","camera","blur","freeze","lag","pixelated","black screen"],
  pace: ["fast","slow","speed","pace","rushing","too quick","wait","slow down","speed up","keep up"],
  links: ["link","url","broken","404","access","permission","denied","can't open","not working"],
  content: ["confusing","unclear","explain","what","how","lost","confused","don't get","repeat"],
  registration: ["register","signup","login","access","code","ticket","join","sign in"],
  pricing: ["price","cost","expensive","free","discount","pay","charge","worth"]
};

class TopicDetector {
  constructor() {
    this.topicMessages = {};
    Object.keys(TOPIC_BUCKETS).forEach(t => { this.topicMessages[t] = []; });
    this.windowMessages = [];
  }

  detect(text) {
    const lower = text.toLowerCase();
    const matched = [];
    Object.entries(TOPIC_BUCKETS).forEach(([topic, keywords]) => {
      if (keywords.some(k => lower.includes(k))) matched.push(topic);
    });
    return matched;
  }

  addMessage(text, messageId) {
    const topics = this.detect(text);
    const entry = { text, messageId, timestamp: Date.now(), topics };
    this.windowMessages.push(entry);

    const cutoff = Date.now() - 5 * 60 * 1000;
    this.windowMessages = this.windowMessages.filter(m => m.timestamp > cutoff);

    topics.forEach(t => {
      if (!this.topicMessages[t]) this.topicMessages[t] = [];
      this.topicMessages[t].push(text);
      if (this.topicMessages[t].length > 10) this.topicMessages[t].shift();
    });

    return topics;
  }

  getTopTopics(limit = 5) {
    const counts = {};
    Object.keys(TOPIC_BUCKETS).forEach(t => { counts[t] = 0; });
    this.windowMessages.forEach(m => {
      m.topics.forEach(t => { counts[t] = (counts[t] || 0) + 1; });
    });

    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map(([topic, count]) => ({
        topic,
        count,
        samples: this.topicMessages[topic]?.slice(-3) || []
      }));
  }
}

module.exports = new TopicDetector();