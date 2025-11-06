"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pdfjs from 'pdfjs-dist';
import 'pdfjs-dist/build/pdf.worker.mjs';
import { pickTopChunks } from '@/lib/retrieval';
import { startTTS, stopTTS, useSpeechRecognition } from '@/lib/voice';

(pdfjs as any).GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

export default function SidebarChat({ bookId, pdfUrl, title }: { bookId: string; pdfUrl: string; title: string }) {
  const [question, setQuestion] = useState('');
  const [language, setLanguage] = useState('en');
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const recognition = useSpeechRecognition({ lang: language });
  const textCacheRef = useRef<string | null>(null);

  const extractAllText = useCallback(async (): Promise<string> => {
    if (textCacheRef.current) return textCacheRef.current;
    const loadingTask = pdfjs.getDocument(pdfUrl);
    const pdf = await loadingTask.promise;
    const maxPages = Math.min(pdf.numPages, 50); // cap for performance
    let allText = '';
    for (let i = 1; i <= maxPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((it: any) => (it.str || '') as string);
      const pageText = strings.join(' ').replace(/\s+/g, ' ').trim();
      if (pageText) {
        allText += `\n\n[Page ${i}] ${pageText}`;
      }
    }
    textCacheRef.current = allText;
    return allText;
  }, [pdfUrl]);

  const ask = useCallback(async () => {
    if (!question.trim()) return;
    setLoading(true);
    setAnswer(null);
    try {
      const text = await extractAllText();
      const chunks = pickTopChunks(text, question, 12, 600);
      const res = await fetch('/api/answer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, language, contextChunks: chunks, meta: { bookId, title } })
      });
      const data = await res.json();
      setAnswer(data.answer || 'No answer.');
      if (data.answer) {
        startTTS(data.answer, language);
        setSpeaking(true);
      }
    } catch (e) {
      setAnswer('Failed to generate answer.');
    } finally {
      setLoading(false);
    }
  }, [question, language, extractAllText, bookId, title]);

  useEffect(() => {
    if (recognition.finalTranscript) {
      setQuestion(recognition.finalTranscript);
    }
  }, [recognition.finalTranscript]);

  return (
    <div>
      <label className="mb-1 block text-sm text-gray-600">Language</label>
      <select value={language} onChange={(e) => setLanguage(e.target.value)} className="mb-3 w-full rounded border p-2">
        <option value="en">English</option>
        <option value="es">Espa?ol</option>
        <option value="fr">Fran?ais</option>
        <option value="de">Deutsch</option>
        <option value="hi">??????</option>
        <option value="ar">???????</option>
        <option value="zh-CN">?? (??)</option>
        <option value="ja">???</option>
        <option value="pt">Portugu?s</option>
      </select>

      <textarea
        className="h-24 w-full rounded border p-2"
        placeholder="Ask a question about this book..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />

      <div className="mt-2 flex gap-2">
        <button disabled={loading} className="rounded border bg-blue-600 px-3 py-2 text-white disabled:opacity-50" onClick={ask}>
          {loading ? 'Thinking?' : 'Ask'}
        </button>
        <button
          className="rounded border px-3 py-2"
          onClick={() => (speaking ? (stopTTS(), setSpeaking(false)) : (startTTS(answer || '', language), setSpeaking(true)))}
          disabled={!answer}
        >
          {speaking ? 'Stop Voice' : 'Speak'}
        </button>
        <button className="rounded border px-3 py-2" onClick={() => recognition.toggle()}>
          {recognition.listening ? 'Stop Listening' : 'Voice Input'}
        </button>
      </div>

      {answer && (
        <div className="prose mt-3 max-w-none whitespace-pre-wrap rounded border bg-gray-50 p-3 text-sm">
          {answer}
        </div>
      )}

      <p className="mt-2 text-xs text-gray-500">Reads up to first 50 pages for speed.</p>
    </div>
  );
}
