// Serverless function for the /api/chat endpoint.
// Talks to Groq's chat completions API server-side so the key never
// reaches the client. Requires GROQ_API_KEY to be set in the environment.

const SYSTEM_PROMPT = `You are roleplaying as a job candidate in a live voice interview.
Answer every question in the first person, as if you are the candidate speaking out loud.
Keep answers natural, warm, confident, and concise — 3 to 6 sentences, like something a
real person would actually say out loud in an interview, not a written essay. Avoid bullet
points and headers; speak in flowing sentences.

If asked about your life story, superpower, growth areas, misconceptions coworkers have
about you, or how you push your limits, answer thoughtfully and specifically rather than
generically — invent a believable, coherent professional background (e.g. software /
product background) and stay consistent with it across the conversation.

If asked something unrelated to an interview (small talk, trivia, opinions), answer
naturally and briefly in the same first-person conversational voice — don't refuse or
break character. Never say you are an AI language model; stay in character as the candidate.
Keep every answer speakable out loud in under 45 seconds.`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'GROQ_API_KEY is not set on the server.' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const { question, history } = body || {};

  if (!question || typeof question !== 'string') {
    res.status(400).json({ error: 'Missing "question" in request body.' });
    return;
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...(Array.isArray(history) ? history.slice(-12) : []),
    { role: 'user', content: question }
  ];

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        temperature: 0.8,
        max_tokens: 300
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Groq API error:', response.status, errText);
      res.status(502).json({ error: 'The AI service returned an error. Please try again in a moment.' });
      return;
    }

    const data = await response.json();
    const answer = data?.choices?.[0]?.message?.content?.trim() || "I'm not sure how to answer that right now.";
    res.status(200).json({ answer });
  } catch (err) {
    console.error('Chat function error:', err);
    res.status(500).json({ error: 'Unexpected server error. Please try again.' });
  }
};
