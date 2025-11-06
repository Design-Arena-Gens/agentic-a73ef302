"use client";

import books from '@/data/books.json';
import { useState } from 'react';

export default function GlobalChat() {
  const [selectedBook, setSelectedBook] = useState<string>(books[0]?.id || '');

  return (
    <main>
      <h1 className="mb-2 text-2xl font-semibold">Chat with Books (Beta)</h1>
      <p className="mb-4 text-gray-600">For best answers, open a specific book and use its chat. This page is a basic cross-book entry point.</p>
      <label className="mb-1 block text-sm text-gray-600">Choose a book</label>
      <select className="mb-4 w-full max-w-md rounded border p-2" value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)}>
        {books.map((b) => (
          <option value={b.id} key={b.id}>{b.title} ? {b.author}</option>
        ))}
      </select>
      <div>
        <a href={`/book/${selectedBook}`} className="inline-block rounded border bg-blue-600 px-4 py-2 text-white">Go to book</a>
      </div>
    </main>
  );
}
