import books from '@/data/books.json';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';

const Reader = dynamic(() => import('./reader'), { ssr: false });

export default function BookPage({ params }: { params: { id: string } }) {
  const book = books.find((b) => b.id === params.id);
  if (!book) return notFound();

  return (
    <main>
      <Link href="/" className="text-sm text-blue-600 hover:underline">? Back to Library</Link>
      <h1 className="mt-2 text-2xl font-semibold">{book.title}</h1>
      <p className="text-gray-600">{book.author}</p>
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <Reader pdfUrl={book.pdfUrl} />
        </div>
        <div className="md:col-span-1">
          <ChatPanel bookId={book.id} pdfUrl={book.pdfUrl} title={book.title} />
        </div>
      </div>
    </main>
  );
}

function ChatPanel({ bookId, pdfUrl, title }: { bookId: string; pdfUrl: string; title: string }) {
  return (
    <div className="sticky top-4 rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="mb-2 text-lg font-medium">Chat about this book</h2>
      {/* @ts-expect-error Async Server Component boundary */}
      <ClientChat bookId={bookId} pdfUrl={pdfUrl} title={title} />
    </div>
  );
}

const ClientChat = dynamic(() => import('./sidebar-chat'), { ssr: false });
