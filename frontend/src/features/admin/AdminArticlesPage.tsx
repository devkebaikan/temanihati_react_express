import {
  CheckCircle,
  Eye,
  Image as ImageIcon,
  Plus,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { uploadImageApi } from '../../lib/api';
import { PRESET_ARTICLE_TAGS, type ArticleStatus } from '../articles/articlesApi';
import {
  createOfficialArticleApi,
  fetchAdminArticles,
  reviewArticleAdminApi,
  type AdminArticleItem,
} from './adminApi';

type StatusFilter = 'IN_REVIEW' | 'ALL' | ArticleStatus;

export function AdminArticlesPage() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('IN_REVIEW');
  const [reviewTarget, setReviewTarget] = useState<AdminArticleItem | null>(
    null,
  );
  const [reviewerNote, setReviewerNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Official article creator
  const [showOfficialModal, setShowOfficialModal] = useState(false);
  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [uploadingCover, setUploadingCover] = useState(false);

  const queryClient = useQueryClient();

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['admin', 'articles', statusFilter],
    queryFn: () => fetchAdminArticles(statusFilter),
  });

  const reviewMutation = useMutation({
    mutationFn: (payload: {
      id: string;
      decision: 'PUBLISHED' | 'NEEDS_REVISION';
    }) =>
      reviewArticleAdminApi(payload.id, {
        decision: payload.decision,
        reviewerNote:
          payload.decision === 'NEEDS_REVISION' ? reviewerNote.trim() : null,
      }),
    onSuccess: (res) => {
      setReviewTarget(null);
      setReviewerNote('');
      setFeedback(
        res.data.article.status === 'PUBLISHED'
          ? `Artikel diterbitkan! ${res.data.starAwarded ? '(+10 Bintang diberikan ke penulis)' : ''}`
          : 'Permintaan revisi dikirim ke penulis.',
      );
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });

  const createOfficialMutation = useMutation({
    mutationFn: () =>
      createOfficialArticleApi({
        title: title.trim(),
        excerpt: excerpt.trim(),
        content: content.trim(),
        coverUrl: coverUrl.trim() || null,
        tags,
      }),
    onSuccess: () => {
      setShowOfficialModal(false);
      setTitle('');
      setExcerpt('');
      setContent('');
      setCoverUrl('');
      setTags([]);
      setFeedback('Artikel Official berhasil diterbitkan!');
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 6
          ? [...prev, tag]
          : prev,
    );
  };

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Moderasi Konten</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              Moderasi Artikel &amp; Konten Official
            </h1>
            <p className="mt-1 text-sm text-[#6c5260]">
              Tinjau tulisan member (menyetujui otomatis memberi +10 Bintang)
              atau terbitkan artikel Official Temani Hati.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOfficialModal(true)}
            className="btn-primary text-xs px-5 py-2.5"
          >
            <Plus size={16} />
            <span>Buat Artikel Official</span>
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {[
            { id: 'IN_REVIEW', label: 'Dalam Tinjauan' },
            { id: 'PUBLISHED', label: 'Diterbitkan' },
            { id: 'NEEDS_REVISION', label: 'Butuh Revisi' },
            { id: 'DRAFT', label: 'Draft' },
            { id: 'ALL', label: 'Semua' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id as StatusFilter)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab.id
                  ? 'border-[#be416a] bg-[#be416a] text-white'
                  : 'border-[#ebd9e0] bg-white text-[#6c5260]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {feedback && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          {feedback}
        </div>
      )}

      {isLoading ? (
        <div className="card text-sm text-[#6c5260]">Memuat artikel...</div>
      ) : articles.length === 0 ? (
        <div className="card text-center text-sm text-[#6c5260]">
          Tidak ada artikel dengan status ini.
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((art) => (
            <article key={art.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 max-w-2xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tag text-[11px]">{art.status}</span>
                    {art.isOfficial && (
                      <span className="rounded-full bg-[#be416a] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        Official
                      </span>
                    )}
                    <span className="text-xs text-[#6c5260]">
                      Oleh {art.author.profile?.fullName ?? art.author.email}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                    {art.title}
                  </h2>
                  <p className="text-sm text-[#6c5260]">{art.excerpt}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setReviewTarget(art);
                    setReviewerNote(art.reviewerNote ?? '');
                  }}
                  className="btn-outline text-xs px-4 py-2"
                >
                  <Eye size={15} />
                  <span>Tinjau</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#ebd9e0] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="tag text-[11px]">{reviewTarget.status}</span>
                <h2 className="mt-2 font-display text-2xl font-semibold text-[#2b1722]">
                  {reviewTarget.title}
                </h2>
                <p className="text-xs text-[#6c5260] mt-1">
                  Penulis:{' '}
                  {reviewTarget.author.profile?.fullName ??
                    reviewTarget.author.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded-full p-1.5 text-[#6c5260] hover:bg-[#f6ede9]"
              >
                <X size={18} />
              </button>
            </div>

            {reviewTarget.coverUrl && (
              <img
                src={reviewTarget.coverUrl}
                alt={reviewTarget.title}
                className="w-full rounded-2xl aspect-video object-cover"
              />
            )}

            <div className="rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-4 text-sm leading-relaxed text-[#2b1722] whitespace-pre-line">
              {reviewTarget.content}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6c5260] mb-1">
                Catatan Revisi (wajib jika meminta revisi)
              </label>
              <textarea
                rows={2}
                value={reviewerNote}
                onChange={(e) => setReviewerNote(e.target.value)}
                placeholder="Tulis masukan untuk penulis..."
                className="input-field"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-[#ebd9e0]/60">
              <button
                type="button"
                disabled={reviewMutation.isPending}
                onClick={() =>
                  reviewMutation.mutate({
                    id: reviewTarget.id,
                    decision: 'NEEDS_REVISION',
                  })
                }
                className="btn-outline text-xs px-4 py-2"
              >
                <WarningCircle size={15} />
                <span>Minta Revisi</span>
              </button>
              <button
                type="button"
                disabled={reviewMutation.isPending}
                onClick={() =>
                  reviewMutation.mutate({
                    id: reviewTarget.id,
                    decision: 'PUBLISHED',
                  })
                }
                className="btn-primary text-xs px-5 py-2"
              >
                <CheckCircle size={15} weight="fill" />
                <span>Setujui &amp; Terbitkan (+10 Bintang)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Official Article Modal */}
      {showOfficialModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#ebd9e0] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                Terbitkan Artikel Official
              </h2>
              <button
                type="button"
                onClick={() => setShowOfficialModal(false)}
                className="rounded-full p-1.5 text-[#6c5260] hover:bg-[#f6ede9]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createOfficialMutation.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Judul *</label>
                <input
                  type="text"
                  required
                  minLength={5}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Ringkasan * (0/300)
                </label>
                <textarea
                  rows={2}
                  required
                  minLength={10}
                  maxLength={300}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Cover Gambar (Opsional)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="btn-outline text-xs px-4 py-2 cursor-pointer">
                    <ImageIcon size={15} />
                    <span>
                      {uploadingCover ? 'Mengunggah...' : 'Upload Gambar'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingCover}
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploadingCover(true);
                        try {
                          const url = await uploadImageApi(f);
                          setCoverUrl(url);
                        } finally {
                          setUploadingCover(false);
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="/image/... atau https://..."
                    className="input-field flex-1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Tag</label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_ARTICLE_TAGS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTag(t)}
                      className={`rounded-full border px-3 py-1 text-xs ${
                        tags.includes(t)
                          ? 'border-[#be416a] bg-[#be416a] text-white'
                          : 'border-[#ebd9e0] text-[#6c5260]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Konten Artikel * (Min. 50 karakter)
                </label>
                <textarea
                  rows={6}
                  required
                  minLength={50}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="input-field"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOfficialModal(false)}
                  className="btn-outline text-xs px-4 py-2"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createOfficialMutation.isPending}
                  className="btn-primary text-xs px-5 py-2"
                >
                  {createOfficialMutation.isPending
                    ? 'Menerbitkan...'
                    : 'Terbitkan Official'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
