import { NextRequest, NextResponse } from 'next/server';

async function callOpenAI(question: string, language: string, context: string) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are a helpful assistant that answers questions strictly based on the provided book excerpts. If the answer is not in the excerpts, say you do not know. Answer in the requested language.' },
          { role: 'user', content: `Language: ${language}. Question: ${question}.\n\nExcerpts from the book (use only these):\n${context}` }
        ],
        temperature: 0.2,
        max_tokens: 600
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const answer = data.choices?.[0]?.message?.content?.trim();
    return answer || null;
  } catch {
    return null;
  }
}

function extractiveAnswer(question: string, language: string, context: string) {
  // Simple fallback: pick 3 most relevant paragraphs by keyword overlap
  const q = question.toLowerCase();
  const parts = context.split(/\n\n+/).filter(Boolean);
  const scored = parts.map((p) => {
    const s = p.toLowerCase();
    let score = 0;
    q.split(/\s+/).forEach((t) => { if (t && s.includes(t)) score += 1; });
    return { p, score };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
  const joined = scored.map((x) => x.p).join('\n\n');
  const preface = language.startsWith('en') ? 'Based on the most relevant excerpts:' : '';
  return `${preface}\n\n${joined}`.trim();
}

export async function POST(req: NextRequest) {
  const { question, language, contextChunks, meta } = await req.json();
  const context = (contextChunks as { text: string; page?: number }[])
    .map((c, i) => `Excerpt ${i + 1}${c.page ? ` (Page ${c.page})` : ''}:\n${c.text}`)
    .join('\n\n');

  const ai = await callOpenAI(question, language, context);
  const answer = ai ?? extractiveAnswer(question, language, context);
  return NextResponse.json({ answer, meta });
}
