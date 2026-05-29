const axios = require("axios");

const BASE_URL = process.env.TENSEAI_BASE_URL || "https://api.tenseai.com/v1";
const API_KEY = process.env.TENSEAI_API_KEY || "";

const cache = new Map();
const CACHE_LIMIT = 100;

function getCached(text) {
  return cache.get(text) || null;
}

function setCache(text, result) {
  if (cache.size >= CACHE_LIMIT) {
    const firstKey = cache.keys().next().value;
    cache.delete(firstKey);
  }
  cache.set(text, result);
}

function fallbackAnalysis(text) {
  const lower = text.toLowerCase();
  const positiveWords = ["great","amazing","awesome","love","excellent","good","nice","fantastic","happy","excited","best","perfect","thanks","thank","helpful","clear","understand","got it","yes","wow"];
  const negativeWords = ["bad","terrible","awful","hate","broken","fix","issue","problem","error","wrong","confused","confusing","angry","frustrated","can't","cannot","won't","fail","slow","crash","bug","help","lost","unclear","boring","waste"];
  const angerWords = ["fix","broken","unacceptable","ridiculous","furious","useless","garbage","stupid"];
  const confusionWords = ["confused","confusing","unclear","lost","what","huh","explain","don't understand","make sense"];
  const joyWords = ["amazing","awesome","love","fantastic","excited","best","wow","incredible","brilliant"];

  let posScore = 0, negScore = 0;
  positiveWords.forEach(w => { if (lower.includes(w)) posScore++; });
  negativeWords.forEach(w => { if (lower.includes(w)) negScore++; });

  let sentiment = "neutral";
  let sentimentScore = 0;
  if (posScore > negScore) { sentiment = "positive"; sentimentScore = Math.min(posScore * 0.2, 1); }
  else if (negScore > posScore) { sentiment = "negative"; sentimentScore = -Math.min(negScore * 0.2, 1); }

  let emotion = "neutral";
  let emotionConfidence = 0.5;
  if (angerWords.some(w => lower.includes(w))) { emotion = "anger"; emotionConfidence = 0.8; }
  else if (confusionWords.some(w => lower.includes(w))) { emotion = "confusion"; emotionConfidence = 0.75; }
  else if (joyWords.some(w => lower.includes(w))) { emotion = "joy"; emotionConfidence = 0.8; }
  else if (sentiment === "positive") { emotion = "excitement"; emotionConfidence = 0.6; }
  else if (sentiment === "negative") { emotion = "frustration"; emotionConfidence = 0.6; }

  return { sentiment, sentimentScore, emotion, emotionConfidence };
}

async function analyzeMessage(text) {
  const cached = getCached(text);
  if (cached) return cached;

  if (!API_KEY || API_KEY === "your_tenseai_key_here") {
    const result = fallbackAnalysis(text);
    setCache(text, result);
    return result;
  }

  try {
    const [sentimentRes, emotionRes] = await Promise.all([
      axios.post(`${BASE_URL}/sentiment`, { text }, {
        headers: { Authorization: `Bearer ${API_KEY}` }, timeout: 5000
      }),
      axios.post(`${BASE_URL}/emotion`, { text }, {
        headers: { Authorization: `Bearer ${API_KEY}` }, timeout: 5000
      })
    ]);

    const result = {
      sentiment: sentimentRes.data.sentiment,
      sentimentScore: sentimentRes.data.score,
      emotion: emotionRes.data.emotion,
      emotionConfidence: emotionRes.data.confidence
    };

    setCache(text, result);
    return result;
  } catch (err) {
    console.warn("TenseAI API failed, using fallback:", err.message);
    const result = fallbackAnalysis(text);
    setCache(text, result);
    return result;
  }
}

async function analyzeBatch(messages) {
  const results = await Promise.all(messages.map(msg => analyzeMessage(msg.text)));
  return messages.map((msg, i) => ({ messageId: msg.id, ...results[i] }));
}

module.exports = { analyzeMessage, analyzeBatch };