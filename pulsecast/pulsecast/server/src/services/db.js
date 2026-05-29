const supabase = require('./supabase.js');

// Generate a UUID
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// Save a message to database
const saveMessage = async (message) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .insert([
        {
          id: generateUUID(),
          event_id: message.event_id || null,
          user_id: message.user_id || null,
          username: message.author || message.username,
          content: message.text,
          created_at: new Date().toISOString(),
        },
      ])
      .select();
    
    if (error) console.error('Error saving message:', error);
    return data?.[0]?.id;
  } catch (err) {
    console.error('Save message error:', err);
  }
};

// Save sentiment analysis result
const saveSentimentLog = async (messageId, sentiment, score, confidence) => {
  try {
    const { error } = await supabase
      .from('sentiment_logs')
      .insert([
        {
          id: generateUUID(),
          message_id: null, // Don't reference messages since IDs don't match
          sentiment,
          score,
          confidence,
          created_at: new Date().toISOString(),
        },
      ]);
    
    if (error) console.error('Error saving sentiment:', error);
  } catch (err) {
    console.error('Save sentiment error:', err);
  }
};

// Save detected topics
const saveTopic = async (topicName, confidence, eventId = null) => {
  try {
    const { data, error } = await supabase
      .from('topics')
      .select('id, count')
      .eq('topic_name', topicName)
      .is('event_id', null);

    if (data && data.length > 0) {
      // Update existing topic
      await supabase
        .from('topics')
        .update({ count: data[0].count + 1 })
        .eq('id', data[0].id);
    } else {
      // Insert new topic
      await supabase
        .from('topics')
        .insert([
          {
            id: generateUUID(),
            event_id: null,
            topic_name: topicName,
            confidence,
            count: 1,
            created_at: new Date().toISOString(),
          },
        ]);
    }
    
    if (error) console.error('Error saving topic:', error);
  } catch (err) {
    console.error('Save topic error:', err);
  }
};

// Save alert
const saveAlert = async (alertData) => {
  try {
    const { error } = await supabase
      .from('alerts')
      .insert([
        {
          id: generateUUID(),
          event_id: null,
          message_id: null,
          alert_type: alertData.type || 'general',
          severity: alertData.severity || 'medium',
          description: alertData.description || '',
          status: 'open',
          created_at: new Date().toISOString(),
        },
      ]);
    
    if (error) console.error('Error saving alert:', error);
  } catch (err) {
    console.error('Save alert error:', err);
  }
};

// Save engagement score
const saveEngagementScore = async (overallScore, messageCount, uniqueUsers, eventId = null) => {
  try {
    const { error } = await supabase
      .from('engagement_scores')
      .insert([
        {
          id: generateUUID(),
          event_id: null,
          overall_score: overallScore,
          message_count: messageCount,
          unique_users: uniqueUsers,
          timestamp: new Date().toISOString(),
          created_at: new Date().toISOString(),
        },
      ]);
    
    if (error) console.error('Error saving engagement score:', error);
  } catch (err) {
    console.error('Save engagement score error:', err);
  }
};

// Fetch recent messages
const fetchRecentMessages = async (limit = 50, eventId = null) => {
  try {
    let query = supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (eventId) {
      query = query.eq('event_id', eventId);
    }
    
    const { data, error } = await query;
    if (error) console.error('Error fetching messages:', error);
    return data || [];
  } catch (err) {
    console.error('Fetch messages error:', err);
    return [];
  }
};

// Fetch sentiment stats
const fetchSentimentStats = async (eventId = null) => {
  try {
    let query = supabase
      .from('sentiment_logs')
      .select('sentiment, count');
    
    if (eventId) {
      query = query.eq('event_id', eventId);
    }
    
    const { data, error } = await query;
    if (error) console.error('Error fetching sentiment stats:', error);
    return data || [];
  } catch (err) {
    console.error('Fetch sentiment error:', err);
    return [];
  }
};

module.exports = {
  saveMessage,
  saveSentimentLog,
  saveTopic,
  saveAlert,
  saveEngagementScore,
  fetchRecentMessages,
  fetchSentimentStats,
};
