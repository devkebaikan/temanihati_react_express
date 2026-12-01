import { ArrowLeft, PenNib } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { fetchArticleBySlug } from './articlesApi';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const {
    data: article,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['articles', 'detail', slug],
    queryFn: () => fetchArticleBySlug(slug || ''),
    enabled: Boolean(slug),
  });

  if (isLoading) {
    return (
      <div className="container-xl py-12">
        <div className="mx-auto max-w-3xl h-72 animate-pulse rounded-3xl border border-[#ebd9e0] bg-white" />
      </div>
    );
  }

  if (isError || !article) {
    return (
      <section className="py-20 px-4 text-center bg-white">
        <div className="mx-auto max-w-md">
          <p className="text-4xl mb-4" aria-hidden="true">
            📖
          </p>
          <h1 className="font-display text-2xl font-bold text-[#2b1722] mb-3">
            Artikel Tidak Ditemukan
          </h1>
          <p className="text-sm text-[#6c5260] mb-6">
            Maaf, artikel yang Anda cari tidak dapat ditemukan atau sedang dalam
            proses penulisan.
          </p>
          <Link to="/articles" className="btn-primary text-xs">
            Kembali ke Jurnal
          </Link>
        </div>
      </section>
    );
  }

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareLinks = [
    {
      label: 'Bagikan ke Twitter / X',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(article.title)}&url=${encodeURIComponent(shareUrl)}`,
      text: 'Twitter',
    },
    {
      label: 'Bagikan ke WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${article.title} ${shareUrl}`)}`,
      text: 'WhatsApp',
    },
    {
      label: 'Bagikan ke Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
      text: 'Facebook',
    },
  ];

  const authorName = article.author.profile?.fullName ?? 'Tim Temani Hati';
  const formattedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="bg-white">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="py-3 bg-white border-b border-[#ebd9e0]/50"
      >
        <div className="container-xl">
          <ol className="flex items-center gap-2 flex-wrap text-xs text-[#6c5260]">
            <li>
              <Link to="/" className="text-[#be416a] hover:underline">
                Beranda
              </Link>
            </li>
            <li aria-hidden="true" className="opacity-60">
              ›
            </li>
            <li>
              <Link to="/articles" className="text-[#be416a] hover:underline">
                Jurnal
              </Link>
            </li>
            <li aria-hidden="true" className="opacity-60">
              ›
            </li>
            <li
              aria-current="page"
              className="truncate max-w-[14rem] sm:max-w-md text-[#6c5260]"
            >
              {article.title}
            </li>
          </ol>
        </div>
      </nav>

      {/* Editorial Header */}
      <header
        className={`bg-petal-soft px-4 pt-12 sm:pt-14 text-center ${
          article.coverUrl ? 'pb-20 sm:pb-24' : 'pb-12 sm:pb-14'
        }`}
      >
        <div className="mx-auto max-w-3xl">
          <span className="tag mb-5">
            {article.isOfficial ? 'Official' : 'Komunitas'}
          </span>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-tight text-[#2b1722]">
            {article.title}
          </h1>

          {article.excerpt && (
            <p className="mt-4 text-base sm:text-lg text-[#6c5260] leading-relaxed max-w-2xl mx-auto">
              {article.excerpt}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-sm text-[#6c5260]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#2b1722]">
              <PenNib size={15} className="text-[#be416a]" />
              <span>{authorName}</span>
            </span>
            {formattedDate && (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={article.publishedAt ?? undefined}>
                  {formattedDate}
                </time>
              </>
            )}
          </div>

          {article.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-white/80 border border-[#ebd9e0] px-3 py-1 text-xs font-medium text-[#6c5260]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* Overlapping Hero Cover Image */}
      {article.coverUrl && (
        <div className="container-xl -mt-12 sm:-mt-14 relative z-10">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border-4 border-white bg-[#f6ede9] shadow-xl">
            <img
              src={article.coverUrl}
              alt={article.title}
              className="w-full aspect-video object-cover max-h-[460px]"
            />
          </div>
        </div>
      )}

      {/* Article Body */}
      <article className="py-12 sm:py-16 px-4">
        <div className="mx-auto max-w-3xl">
          <div className="space-y-5 text-base sm:text-[17px] leading-[1.85] text-[#2b1722] whitespace-pre-line">
            {article.content}
          </div>

          {/* Share */}
          <div className="mt-12 pt-8 border-t border-[#ebd9e0]/70 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-sm font-semibold text-[#2b1722]">
              Bagikan artikel ini
            </p>
            <div className="flex flex-wrap gap-2">
              {shareLinks.map(({ label, href, text }) => (
                <a
                  key={text}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="btn-outline text-xs px-4 py-2"
                >
                  {text}
                </a>
              ))}
            </div>
          </div>

          {/* Back link */}
          <div className="mt-10">
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#be416a] hover:underline"
            >
              <ArrowLeft size={16} />
              <span>Kembali ke Jurnal</span>
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
