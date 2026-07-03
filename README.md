# AI Voice Interview Bot

A voice-based bot that answers interview questions out loud, in character as a candidate.
Anyone opening the deployed link can just click "Start Listening" (or type a question) —
no API key entry, no coding needed.

## How it works
- **Frontend** (`index.html`): plain HTML/JS. Uses the browser's built-in Web Speech API
  for speech-to-text and text-to-speech — free, no key needed, works in Chrome/Edge.
  A text box is included as a fallback for browsers without voice support (e.g. Firefox, Safari).
- **Backend** (`api/chat.js`): a Vercel serverless function that calls Groq's free LLM API
  (Llama 3.3 70B). The API key is stored server-side only, so testers never see or enter it.

## One-time setup (you, the deployer)

### 1. Get a free Groq API key
Go to https://console.groq.com/keys, sign up (free), and create an API key.

### 2. Deploy to Vercel
- Push this folder to a GitHub repo, or drag-and-drop it into https://vercel.com/new
- Import the project in Vercel (no build settings needed — it's static + one serverless function)

### 3. Add your API key as an environment variable
In your Vercel project: **Settings → Environment Variables**
- Name: `GROQ_API_KEY`
- Value: (paste the key from step 1)
- Apply to: Production, Preview, and Development
- Redeploy the project after saving

That's it — the deployed URL is now fully self-contained. Anyone can open it and use it
immediately with zero setup on their end.

## Local testing (optional)
No install step needed — there are no dependencies. Just run:
```
npm run dev
```
This starts a small local server at http://localhost:3000 using only Node's built-in
modules. To test real AI responses locally, create a `.env` file in the project root:
```
GROQ_API_KEY=your_key_here
```
`.env` is already in `.gitignore`, so it stays local and separate from the `GROQ_API_KEY`
you set in the Vercel dashboard for the deployed version.

## Customizing the bot's answers
Edit the `SYSTEM_PROMPT` in `api/chat.js` to change the persona, tone, or to lock in
specific real answers for specific questions (e.g. your actual life story) instead of
letting the model improvise.
