import {
  Eye,
  Image as ImageIcon,
  PaperPlaneTilt,
  PencilSimple,
  Plus,
  Trash,
  X,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { uploadImageApi } from '../../lib/api';
import {
  PRESET_ARTICLE_TAGS,
  createArticleApi,
  deleteArticleApi,
  fetchMyArticles,
  updateArticleApi,
  type ArticleStatus,
  type MyArticle,
} from './articlesApi';

const STATUS_LABEL: Record<ArticleStatus, string> = {
  DRAFT: 'Draft',
  IN_REVIEW: 'Dalam Tinjauan',
  PUBLISHED: 'Diterbitkan',
  NEEDS_REVISION: 'Butuh Revisi',
};

export function MyArticlesPage() {
  const [showEditor, setShowEditor] = useState(false);
  const [editing, setEditing] = useState<MyArticle | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['articles', 'mine'],
    queryFn: fetchMyArticles,
  });

  const saveMutation = useMutation({
    mutationFn: async (status: 'DRAFT' | 'IN_REVIEW') => {
      const payload = {
        title: title.trim(),
        slug: slug.trim() || undefined,
        excerpt: excerpt.trim(),
        content: content.trim(),
        coverUrl: coverUrl.trim() || null,
        tags,
        status,
      };
      if (editing) {
        return updateArticleApi(editing.id, payload);
      }
      return createArticleApi(payload);
    },
    onSuccess: () => {
      setShowEditor(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteArticleApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['articles'] });
    },
  });

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setSlug('');
    setExcerpt('');
    setContent('');
    setCoverUrl('');
    setTags([]);
    setPreviewMode(false);
    setErrorMsg(null);
    setShowEditor(true);
  };

  const openEdit = (article: MyArticle) => {
    setEditing(article);
    setTitle(article.title);
    setSlug(article.slug);
    setExcerpt(article.excerpt);
    setContent(article.content);
    setCoverUrl(article.coverUrl ?? '');
    setTags(article.tags);
    setPreviewMode(false);
    setErrorMsg(null);
    setShowEditor(true);
  };

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag)
        ? prev.filter((t) => t !== tag)
        : prev.length < 6
          ? [...prev, tag]
          : prev,
    );
  };

  const counts = data?.counts ?? {
    DRAFT: 0,
    IN_REVIEW: 0,
    PUBLISHED: 0,
    NEEDS_REVISION: 0,
  };
  const articles = data?.articles ?? [];

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Kontribusi Penulis</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              Artikel Saya
            </h1>
            <p className="mt-1 text-sm text-[#6c5260]">
              Setiap artikel komunitas yang disetujui dan terbit meraih +10
              Bintang.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="btn-primary text-xs px-5 py-2.5"
          >
            <Plus size={16} />
            <span>Tulis Artikel Baru</span>
          </button>
        </div>

        {/* Status Summary Cards (Full labels, no truncation) */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ['DRAFT', 'Draft'],
              ['IN_REVIEW', 'Dalam Tinjauan'],
              ['PUBLISHED', 'Diterbitkan'],
              ['NEEDS_REVISION', 'Butuh Revisi'],
            ] as Array<[ArticleStatus, string]>
          ).map(([key, label]) => (
            <div
              key={key}
              className="rounded-2xl border border-[#ebd9e0] bg-white px-4 py-3"
            >
              <p className="text-xs font-medium text-[#6c5260]">{label}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#2b1722]">
                {counts[key]}
              </p>
            </div>
          ))}
        </div>
      </section>

      {showEditor && (
        <section className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#2b1722]">
              {editing ? 'Edit Artikel' : 'Buat Artikel Baru'}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode((v) => !v)}
                className="btn-outline text-xs px-3.5 py-1.5"
              >
                <Eye size={14} />
                <span>{previewMode ? 'Kembali Edit' : 'Pratinjau'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-full p-1.5 text-[#6c5260] hover:bg-[#f6ede9]"
                aria-label="Tutup editor"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-[#ebd9e0] bg-[#fdf4f7] px-4 py-2.5 text-xs text-[#982d50]">
              {errorMsg}
            </div>
          )}

          {previewMode ? (
            <div className="rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-6 space-y-3">
              <h3 className="font-display text-2xl font-semibold text-[#2b1722]">
                {title || 'Judul Artikel'}
              </h3>
              <p className="text-sm italic text-[#6c5260]">{excerpt}</p>
              <div className="pt-3 border-t border-[#ebd9e0] whitespace-pre-line text-sm leading-relaxed text-[#2b1722]">
                {content}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Judul Artikel *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Judul tulisan..."
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Custom Slug (Opsional)
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    placeholder="judul-tulisan-anda"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-sm font-medium">Ringkasan *</label>
                  <span className="text-xs text-[#6c5260]">
                    {excerpt.length}/300
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Ringkasan singkat artikel..."
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Gambar Cover Artikel (Opsional · Maks. 2MB)
                </label>
                <div className="flex flex-wrap items-center gap-3">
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
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setErrorMsg(null);
                        setUploadingCover(true);
                        try {
                          const url = await uploadImageApi(file);
                          setCoverUrl(url);
                        } catch (err) {
                          setErrorMsg(
                            err instanceof Error
                              ? err.message
                              : 'Gagal mengunggah cover',
                          );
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
                    placeholder="Atau tempel URL / path gambar..."
                    className="input-field flex-1 min-w-[200px]"
                  />
                </div>
                {coverUrl && (
                  <img
                    src={coverUrl}
                    alt="Pratinjau cover"
                    className="mt-2.5 h-32 w-auto rounded-xl object-cover border border-[#ebd9e0]"
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Pilih Tag (Maks. 6)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_ARTICLE_TAGS.map((tag) => {
                    const active = tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${
                          active
                            ? 'border-[#be416a] bg-[#be416a] text-white'
                            : 'border-[#ebd9e0] bg-white text-[#6c5260]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Konten Artikel * (Min. 50 karakter)
                </label>
                <textarea
                  rows={8}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Tulis artikelmu di sini..."
                  className="input-field"
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate('DRAFT')}
              className="btn-outline text-xs px-4 py-2"
            >
              Simpan Draf
            </button>
            <button
              type="button"
              disabled={saveMutation.isPending}
              onClick={() => saveMutation.mutate('IN_REVIEW')}
              className="btn-primary text-xs px-5 py-2"
            >
              <PaperPlaneTilt size={15} />
              <span>Kirim untuk Publikasi</span>
            </button>
          </div>
        </section>
      )}

      {isLoading ? (
        <div className="card text-sm text-[#6c5260]">Memuat artikelmu...</div>
      ) : articles.length === 0 ? (
        <div className="card text-center text-sm text-[#6c5260]">
          Kamu belum memiliki artikel. Klik &ldquo;Tulis Artikel Baru&rdquo; untuk
          mulai menulis.
        </div>
      ) : (
        <div className="space-y-4">
          {articles.map((article) => (
            <article key={article.id} className="card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="tag text-[11px]">
                      {STATUS_LABEL[article.status]}
                    </span>
                    {article.tags.map((t) => (
                      <span
                        key={t}
                        className="text-xs text-[#6c5260] bg-[#faf6f4] px-2 py-0.5 rounded-full"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                    {article.status === 'PUBLISHED' ? (
                      <Link
                        to={`/articles/${article.slug}`}
                        className="hover:text-[#be416a]"
                      >
                        {article.title}
                      </Link>
                    ) : (
                      article.title
                    )}
                  </h2>
                  <p className="text-sm text-[#6c5260]">{article.excerpt}</p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(article)}
                    className="rounded-full p-2 text-[#be416a] hover:bg-[#f6ede9]"
                    aria-label="Edit artikel"
                  >
                    <PencilSimple size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(article.id)}
                    className="rounded-full p-2 text-[#982d50] hover:bg-[#f6ede9]"
                    aria-label="Hapus artikel"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>

              {article.reviewerNote && (
                <div className="mt-3 rounded-xl border border-rose-200 bg-[#fdf4f7] p-3 text-xs text-[#982d50]">
                  <strong>Catatan Reviewer:</strong> {article.reviewerNote}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
