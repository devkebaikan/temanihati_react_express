import { ArrowLeft, CheckCircle, UploadSimple, XCircle } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { uploadImageApi } from '../../lib/api';
import { validateStrictImageFile } from '../../lib/mediaUrl';
import {
  createOfficialArticleApi,
  fetchAdminArticleById,
  reviewArticleAdminApi,
  updateOfficialArticleApi,
} from './adminApi';

export function AdminArticleFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [reviewerNote, setReviewerNote] = useState('');
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: article, isLoading } = useQuery({
    queryKey: ['admin', 'article', id],
    queryFn: () => fetchAdminArticleById(id!),
    enabled: isEdit,
  });

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setExcerpt(article.excerpt);
      setContent(article.content);
      setCoverUrl(article.coverUrl ?? '');
      setTagsText(article.tags.join(', '));
      setReviewerNote(article.reviewerNote ?? '');
    }
  }, [article]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const tags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        title,
        excerpt,
        content,
        coverUrl: coverUrl.trim() || null,
        tags,
      };
      if (isEdit) {
        return updateOfficialArticleApi(id!, payload);
      }
      return createOfficialArticleApi(payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'articles'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      if (!isEdit) {
        navigate('/temanimin/articles');
      } else {
        setFeedback('Perubahan artikel berhasil disimpan.');
        setErrorMsg(null);
      }
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const reviewMutation = useMutation({
    mutationFn: (decision: 'PUBLISHED' | 'NEEDS_REVISION') =>
      reviewArticleAdminApi(id!, {
        decision,
        reviewerNote: reviewerNote.trim() || null,
      }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'articles'] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'article', id] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'stats'] });
      setFeedback('Keputusan moderasi artikel berhasil disimpan.');
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateStrictImageFile(file);
    if (err) {
      setErrorMsg(err);
      e.target.value = '';
      return;
    }
    setUploading(true);
    setErrorMsg(null);
    try {
      const url = await uploadImageApi(file);
      setCoverUrl(url);
    } catch (uploadErr) {
      setErrorMsg(
        uploadErr instanceof Error ? uploadErr.message : 'Gagal upload cover',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  if (isEdit && isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
        Memuat artikel...
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-5">
      <Link
        to="/temanimin/articles"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft size={15} /> Kembali ke Tabel Artikel
      </Link>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveMutation.mutate();
        }}
        className="rounded-xl border border-gray-200 bg-white p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-gray-900">
            {isEdit ? 'Edit & Moderasi Artikel' : 'Buat Artikel Official Baru'}
          </h1>
          {article && (
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
              Status: {article.status}
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Judul Artikel
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Ringkasan (Excerpt)
          </label>
          <textarea
            rows={2}
            required
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Konten Artikel
          </label>
          <textarea
            rows={10}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Tag (pisahkan dengan koma)
            </label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              placeholder="refleksi, muslimah, hijrah"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Gambar Cover (Strict JPG/PNG/WEBP, maks. 2 MB)
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
                <UploadSimple size={14} />
                {uploading ? 'Mengunggah...' : 'Unggah Cover'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={handleCoverUpload}
                  disabled={uploading}
                />
              </label>
              {coverUrl && (
                <img
                  src={coverUrl}
                  alt="Cover"
                  className="h-10 w-16 rounded object-cover border border-gray-200"
                />
              )}
            </div>
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {errorMsg}
          </p>
        )}
        {feedback && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            {feedback}
          </p>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="rounded-lg bg-rose-700 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-800"
          >
            {saveMutation.isPending
              ? 'Menyimpan...'
              : isEdit
                ? 'Simpan Perubahan Artikel'
                : 'Terbitkan Artikel Official'}
          </button>
        </div>
      </form>

      {/* Moderation panel when editing community/review articles */}
      {isEdit && article && !article.isOfficial && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-900">
            Keputusan Moderasi Artikel Komunitas
          </h2>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Catatan Reviewer (wajib jika meminta revisi)
            </label>
            <textarea
              rows={2}
              value={reviewerNote}
              onChange={(e) => setReviewerNote(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={reviewMutation.isPending}
              onClick={() => reviewMutation.mutate('PUBLISHED')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <CheckCircle size={15} /> Setujui & Terbitkan
            </button>
            <button
              type="button"
              disabled={reviewMutation.isPending}
              onClick={() => reviewMutation.mutate('NEEDS_REVISION')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <XCircle size={15} /> Minta Revisi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
