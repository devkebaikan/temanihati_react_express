import { MagnifyingGlass, PenNib } from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import {
  PRESET_ARTICLE_TAGS,
  fetchPublicArticles,
} from './articlesApi';

type SourceFilter = 'all' | 'official' | 'community';

export function ArticlesPage() {
  const [source, setSource] = useState<SourceFilter>('all');
  const [selectedTag, setSelectedTag] = useState<string>('');
  const [search, setSearch] = useState('');
  const user = useAuthStore((s) => s.user);

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['articles', 'public', source, selectedTag, search],
    queryFn: () =>
      fetchPublicArticles({
        source,
        tag: selectedTag || undefined,
        q: search.trim() || undefined,
      }),
  });

  return (
    <div className="container-xl py-8 sm:py-12">
      <section className="card bg-petal-soft">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="section-label">Jurnal &amp; Refleksi</span>
            <h1 className="font-display text-3xl font-semibold text-[#2b1722] sm:text-4xl">
              Catatan Perjalanan Menjaga Hati
            </h1>
            <p className="mt-1.5 text-sm text-[#6c5260] max-w-xl">
              Tulisan official Temani Hati dan refleksi inspiratif dari para
              sahabat muslimah.
            </p>
          </div>

          <Link
            to={user ? '/my-articles' : '/login?redirect=%2Fmy-articles'}
            className="btn-primary text-xs px-5 py-2.5 self-start md:self-auto"
          >
            <PenNib size={16} />
            <span>Tulis Artikel (+10 Bintang)</span>
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6c5260]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul atau topik artikel..."
              className="input-pill pl-11"
            />
          </div>

          <div className="inline-flex rounded-full border border-[#ebd9e0] bg-white p-1">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'official', label: 'Official' },
              { id: 'community', label: 'Komunitas' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSource(tab.id as SourceFilter)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  source === tab.id
                    ? 'bg-[#be416a] text-white'
                    : 'text-[#6c5260] hover:text-[#be416a]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTag('')}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              selectedTag === ''
                ? 'border-[#be416a] bg-[#be416a] text-white'
                : 'border-[#ebd9e0] bg-white text-[#6c5260]'
            }`}
          >
            Semua Topik
          </button>
          {PRESET_ARTICLE_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(selectedTag === tag ? '' : tag)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                selectedTag === tag
                  ? 'border-[#be416a] bg-[#be416a] text-white'
                  : 'border-[#ebd9e0] bg-white text-[#6c5260] hover:border-[#be416a]/40'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </section>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl border border-[#ebd9e0] bg-white"
              />
            ))}
          </div>
        ) : articles.length === 0 ? (
          <div className="card text-center text-sm text-[#6c5260]">
            Belum ada artikel yang cocok dengan filter tersebut.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.id}
                to={`/articles/${article.slug}`}
                className="card card-hover group flex flex-col justify-between overflow-hidden !p-0 no-underline"
              >
                <div>
                  {article.coverUrl && (
                    <div className="aspect-video w-full overflow-hidden bg-[#f6ede9]">
                      <img
                        src={article.coverUrl}
                        alt={article.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="p-6 pb-0">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="tag text-[11px]">
                        {article.isOfficial ? 'Official' : 'Komunitas'}
                      </span>
                      {article.publishedAt && (
                        <time className="text-xs text-[#6c5260]">
                          {new Date(article.publishedAt).toLocaleDateString(
                            'id-ID',
                            {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            },
                          )}
                        </time>
                      )}
                    </div>

                    <h2 className="font-display text-xl font-semibold text-[#2b1722] group-hover:text-[#be416a] transition-colors leading-snug">
                      {article.title}
                    </h2>

                    <p className="mt-2.5 text-sm text-[#6c5260] line-clamp-3 leading-relaxed">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="mt-5 mx-6 mb-6 pt-3 border-t border-[#ebd9e0]/60 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#2b1722]">
                    {article.author.profile?.fullName ?? 'Tim Temani Hati'}
                  </span>
                  <div className="flex gap-1">
                    {article.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] text-[#6c5260] bg-[#faf6f4] px-2 py-0.5 rounded-full"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
