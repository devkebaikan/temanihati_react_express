import {
  Clock,
  GraduationCap,
  MagnifyingGlass,
  PlayCircle,
  Star,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPublicCourses } from './coursesApi';

type PriceFilter = 'all' | 'free' | 'paid';

export function CoursesPage() {
  const [filter, setFilter] = useState<PriceFilter>('all');
  const [search, setSearch] = useState('');

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['courses', 'public', filter, search],
    queryFn: () =>
      fetchPublicCourses({
        filter,
        q: search.trim() || undefined,
      }),
  });

  return (
    <div className="container-xl py-8 sm:py-12">
      <section className="card bg-petal-soft">
        <span className="section-label">Program Belajar</span>
        <h1 className="font-display text-3xl font-semibold text-[#2b1722] sm:text-4xl">
          Kelas &amp; Study Series
        </h1>
        <p className="mt-1.5 text-sm text-[#6c5260] max-w-2xl">
          Materi belajar terstruktur untuk menemani perjalanan iman dan
          kapasitas dirimu. Materi sesi pertama dapat dibaca gratis tanpa
          daftar, dan kelas berbayar bisa ditukar menggunakan Bintang.
        </p>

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
              placeholder="Cari judul kelas..."
              className="input-pill pl-11"
            />
          </div>

          <div className="inline-flex rounded-full border border-[#ebd9e0] bg-white p-1">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'free', label: 'Gratis' },
              { id: 'paid', label: 'Berbayar / Bintang' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id as PriceFilter)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  filter === tab.id
                    ? 'bg-[#be416a] text-white'
                    : 'text-[#6c5260] hover:text-[#be416a]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="mt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-60 animate-pulse rounded-2xl border border-[#ebd9e0] bg-white"
              />
            ))}
          </div>
        ) : courses.length === 0 ? (
          <div className="card text-center text-sm text-[#6c5260]">
            Kelas tidak ditemukan untuk kata kunci tersebut.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {courses.map((course) => (
              <Link
                key={course.id}
                to={`/courses/${course.slug}`}
                className="card card-hover group flex flex-col justify-between overflow-hidden !p-0 no-underline"
              >
                <div>
                  {course.thumbnailUrl ? (
                    <div className="aspect-video w-full overflow-hidden bg-[#f6ede9]">
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : null}

                  <div className="p-6 pb-0">
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <span className="feature-icon !w-10 !h-10 !rounded-xl">
                        <GraduationCap size={20} />
                      </span>
                      <span className="tag text-xs">
                        {course.priceIdr === 0
                          ? 'Gratis'
                          : `Rp ${course.priceIdr.toLocaleString('id-ID')}`}
                      </span>
                    </div>

                    <h2 className="font-display text-xl font-semibold text-[#2b1722] group-hover:text-[#be416a] transition-colors leading-snug">
                      {course.title}
                    </h2>

                    <p className="mt-2 text-sm text-[#6c5260] line-clamp-3 leading-relaxed">
                      {course.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 mx-6 mb-6 pt-4 border-t border-[#ebd9e0]/60 space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#6c5260]">
                    <span className="inline-flex items-center gap-1">
                      <PlayCircle size={15} className="text-[#be416a]" />
                      <span>{course.lessonCount} Sesi</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock size={15} className="text-[#be416a]" />
                      <span>{course.totalDurationMinutes} Menit</span>
                    </span>
                  </div>

                  {course.priceStars && (
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#784a28]">
                      <Star size={14} weight="fill" className="text-[#c4824d]" />
                      <span>Bisa ditukar {course.priceStars} Bintang</span>
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
