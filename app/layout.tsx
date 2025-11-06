import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Agentic Books Library',
  description: 'Browse, read, and chat with books with a multilingual voice agent.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <header className="mb-6 flex items-center justify-between">
            <a href="/" className="text-2xl font-bold">Agentic Books</a>
            <nav className="flex gap-4">
              <a href="/" className="hover:underline">Library</a>
              <a href="/chat" className="hover:underline">Chat</a>
            </nav>
          </header>
          {children}
          <footer className="mt-12 text-center text-sm text-gray-500">
            ? {new Date().getFullYear()} Agentic Books
          </footer>
        </div>
      </body>
    </html>
  );
}
