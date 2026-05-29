const DISTRESS_KEYWORDS = [
  "want to die","kill myself","end it","no reason to live","give up on life",
  "can't go on","hurt myself","suicide","hopeless","worthless"
];

class AlertEngine {
  constructor() {
    this.alerts = [];
    this.alertIdCounter = 0;
    this.lastAlertTimes = {};
    this.COOLDOWN = 30000;
  }

  canAlert(type) {
    const last = this.lastAlertTimes[type] || 0;
    return Date.now() - last > this.COOLDOWN;
  }

  createAlert(type, severity, message, triggerCount, suggestedReplies = []) {
    if (!this.canAlert(type)) return null;
    this.lastAlertTimes[type] = Date.now();
    const alert = {
      id: `alert_${++this.alertIdCounter}`,
      type, severity, message, triggerCount,
      timestamp: new Date().toISOString(),
      resolved: false,
      suggestedReplies
    };
    this.alerts.push(alert);
    if (this.alerts.length > 50) this.alerts.shift();
    return alert;
  }

  check(stats, recentMessages) {
    const alerts = [];
    const emotions = stats.emotions || {};
    const last20 = recentMessages.slice(-20);

    const angerCount = last20.filter(m => m.emotion === "anger").length;
    const frustrationCount = last20.filter(m => m.emotion === "frustration").length;
    if ((angerCount + frustrationCount) / Math.max(last20.length, 1) > 0.3) {
      const alert = this.createAlert("anger_spike", "urgent",
        `Anger/Frustration rising (${angerCount + frustrationCount} of last ${last20.length} messages)`,
        angerCount + frustrationCount,
        [
          { id: "r1", text: "We hear you and we're addressing the issue right now. Thank you for your patience!", emotion: "anger", topic: "general" },
          { id: "r2", text: "Apologies for the disruption! Working on a fix—please bear with us for 2 minutes.", emotion: "anger", topic: "general" },
          { id: "r3", text: "Thanks for flagging this. We're on it!", emotion: "frustration", topic: "general" }
        ]
      );
      if (alert) alerts.push(alert);
    }

    const confusionCount = last20.filter(m => m.emotion === "confusion").length;
    if (confusionCount / Math.max(last20.length, 1) > 0.4) {
      const alert = this.createAlert("confusion_wave", "warning",
        `High confusion detected (${confusionCount} of last ${last20.length} messages)`,
        confusionCount,
        [
          { id: "r4", text: "Let me pause and recap that section. Here's a quick summary of what we covered...", emotion: "confusion", topic: "content" },
          { id: "r5", text: "Good point—let me explain that differently with a concrete example.", emotion: "confusion", topic: "content" },
          { id: "r6", text: "I'll slow down! Let me break this into 3 simple steps.", emotion: "confusion", topic: "pace" }
        ]
      );
      if (alert) alerts.push(alert);
    }

    if (stats.messageRate < 2 && stats.totalProcessed > 20) {
      const alert = this.createAlert("disengagement", "info",
        "Message rate dropped—audience may be disengaging",
        0,
        [
          { id: "r7", text: "Quick check-in! How's everyone doing? Drop a 1-5 in chat 👇", emotion: "neutral", topic: "engagement" },
          { id: "r8", text: "Let's make this interactive—what questions do you have so far?", emotion: "neutral", topic: "engagement" }
        ]
      );
      if (alert) alerts.push(alert);
    }

    if (stats.moodSwing?.detected) {
      const alert = this.createAlert("mood_swing", "warning",
        `Mood swing detected: ${stats.moodSwing.direction} shift (${(stats.moodSwing.magnitude * 100).toFixed(0)}% change)`,
        0, []
      );
      if (alert) alerts.push(alert);
    }

    return alerts;
  }

  checkDistress(text, messageId) {
    const lower = text.toLowerCase();
    if (DISTRESS_KEYWORDS.some(k => lower.includes(k))) {
      return {
        id: `distress_${messageId}`,
        type: "distress",
        severity: "urgent",
        message: "A participant may need support. Consider reaching out privately.",
        anonymizedId: messageId,
        resources: ["iCall: 9152987821", "Vandrevala Foundation: 1860-2662-345"],
        timestamp: new Date().toISOString()
      };
    }
    return null;
  }

  resolveAlert(alertId) {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) alert.resolved = true;
  }

  getActiveAlerts() {
    return this.alerts.filter(a => !a.resolved).slice(-10);
  }
}

module.exports = new AlertEngine();