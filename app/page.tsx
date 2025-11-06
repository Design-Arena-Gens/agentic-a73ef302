import books from '@/data/books.json';

export default function Page() {
  return (
    <main>
      <section className="mb-8">
        <h1 className="mb-2 text-3xl font-semibold">Library</h1>
        <p className="text-gray-600">Browse books and open any to read and chat.</p>
      </section>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {books.map((b) => (
          <li key={b.id} className="rounded-lg border bg-white p-3 shadow-sm transition hover:shadow">
            <a href={`/book/${b.id}`}>
              <div className="aspect-[3/4] w-full overflow-hidden rounded bg-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.coverUrl} alt={b.title} className="h-full w-full object-cover" />
              </div>
              <div className="mt-2">
                <h3 className="line-clamp-2 font-medium">{b.title}</h3>
                <p className="text-sm text-gray-500">{b.author}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
