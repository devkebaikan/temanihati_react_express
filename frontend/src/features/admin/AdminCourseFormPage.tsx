import {
  ArrowLeft,
  FilePdf,
  PencilSimple,
  PlayCircle,
  Plus,
  Trash,
  UploadSimple,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { uploadImageApi } from '../../lib/api';
import { validateStrictImageFile } from '../../lib/mediaUrl';
import {
  createAdminCourseApi,
  createAdminLessonApi,
  deleteAdminLessonApi,
  fetchAdminCourseById,
  fetchCourseEnrollmentsAdmin,
  updateAdminCourseApi,
  updateAdminLessonApi,
  type AdminLessonItem,
} from './adminApi';

export function AdminCourseFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [priceIdr, setPriceIdr] = useState('0');
  const [isPublished, setIsPublished] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Lesson form state
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [materialType, setMaterialType] = useState<'VIDEO' | 'PDF'>('VIDEO');
  const [materialUrl, setMaterialUrl] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('15');
  const [sortOrder, setSortOrder] = useState('1');
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);

  const { data: course, isLoading } = useQuery({
    queryKey: ['admin', 'course', id],
    queryFn: () => fetchAdminCourseById(id!),
    enabled: isEdit,
  });

  const { data: enrollments = [] } = useQuery({
    queryKey: ['admin', 'course', id, 'enrollments'],
    queryFn: () => fetchCourseEnrollmentsAdmin(id!),
    enabled: isEdit,
  });

  useEffect(() => {
    if (course) {
      setTitle(course.title);
      setDescription(course.description);
      setThumbnailUrl(course.thumbnailUrl ?? '');
      setPriceIdr(String(course.priceIdr));
      setIsPublished(course.isPublished);
      setSortOrder(String(course.lessons.length + 1));
    }
  }, [course]);

  const saveCourseMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title,
        description,
        thumbnailUrl: thumbnailUrl.trim() || null,
        priceIdr: Number(priceIdr) || 0,
        isPublished,
      };
      if (isEdit) {
        return updateAdminCourseApi(id!, payload);
      }
      return createAdminCourseApi(payload);
    },
    onSuccess: (res) => {
      setErrorMsg(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
      if (!isEdit && res && typeof res === 'object' && 'data' in res) {
        const createdId = (res as { data: { course: { id: string } } }).data
          .course.id;
        navigate(`/temanimin/courses/${createdId}/edit`, { replace: true });
      } else {
        setFeedback('Informasi kelas berhasil disimpan.');
        void queryClient.invalidateQueries({ queryKey: ['admin', 'course', id] });
      }
    },
    onError: (err: Error) => setErrorMsg(err.message),
  });

  const saveLessonMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: lessonTitle,
        content: lessonContent.trim() || null,
        materialType,
        materialUrl: materialUrl.trim(),
        durationMinutes: Number(durationMinutes) || 0,
        sortOrder: Number(sortOrder) || 1,
        isFreePreview,
      };
      if (editingLessonId) {
        return updateAdminLessonApi(editingLessonId, payload);
      }
      return createAdminLessonApi(id!, payload);
    },
    onSuccess: () => {
      setLessonError(null);
      resetLessonForm();
      void queryClient.invalidateQueries({ queryKey: ['admin', 'course', id] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
    },
    onError: (err: Error) => setLessonError(err.message),
  });

  const deleteLessonMutation = useMutation({
    mutationFn: deleteAdminLessonApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'course', id] });
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
    },
  });

  function resetLessonForm() {
    setEditingLessonId(null);
    setLessonTitle('');
    setMaterialType('VIDEO');
    setMaterialUrl('');
    setLessonContent('');
    setDurationMinutes('15');
    setSortOrder(String((course?.lessons.length ?? 0) + 1));
    setIsFreePreview(false);
  }

  function startEditLesson(lesson: AdminLessonItem) {
    setEditingLessonId(lesson.id);
    setLessonTitle(lesson.title);
    setMaterialType(lesson.materialType || 'VIDEO');
    setMaterialUrl(lesson.materialUrl || lesson.videoUrl || '');
    setLessonContent(lesson.content ?? '');
    setDurationMinutes(String(lesson.durationMinutes));
    setSortOrder(String(lesson.sortOrder));
    setIsFreePreview(lesson.isFreePreview);
  }

  async function handleThumbnailUpload(e: React.ChangeEvent<HTMLInputElement>) {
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
      setThumbnailUrl(url);
    } catch (uploadErr) {
      setErrorMsg(
        uploadErr instanceof Error ? uploadErr.message : 'Gagal upload gambar',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  if (isEdit && isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
        Memuat data kelas...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/temanimin/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft size={15} /> Kembali ke Tabel Kelas
        </Link>
      </div>

      {/* Course Info Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          saveCourseMutation.mutate();
        }}
        className="rounded-xl border border-gray-200 bg-white p-6 space-y-4"
      >
        <h1 className="text-xl font-bold text-gray-900">
          {isEdit ? 'Edit Kelas & Kelola Materi' : 'Buat Kelas Baru'}
        </h1>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Judul Kelas
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
              placeholder="Contoh: Fiqih Ibadah Muslimah Sehari-hari"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Deskripsi Kelas
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Harga (IDR) — isi 0 untuk Kelas Gratis
            </label>
            <input
              type="number"
              min={0}
              required
              value={priceIdr}
              onChange={(e) => setPriceIdr(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Thumbnail Kelas (Strict JPG/PNG/WEBP, maks. 2 MB)
            </label>
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100">
                <UploadSimple size={14} />
                {uploading ? 'Mengunggah...' : 'Unggah Gambar'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={handleThumbnailUpload}
                  disabled={uploading}
                />
              </label>
              {thumbnailUrl && (
                <img
                  src={thumbnailUrl}
                  alt="Preview"
                  className="h-9 w-14 rounded object-cover border border-gray-200"
                />
              )}
            </div>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-gray-700">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="rounded border-gray-300 text-rose-600"
          />
          Publikasikan kelas (tampil ke pengunjung)
        </label>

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
            disabled={saveCourseMutation.isPending}
            className="rounded-lg bg-rose-700 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-800"
          >
            {saveCourseMutation.isPending
              ? 'Menyimpan...'
              : isEdit
                ? 'Simpan Perubahan Kelas'
                : 'Buat Kelas & Lanjut Tambah Materi'}
          </button>
        </div>
      </form>

      {/* Lessons Management (Edit Mode) */}
      {isEdit && course && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border border-gray-200 bg-white overflow-hidden">
            <div className="border-b border-gray-200 px-5 py-3.5">
              <h2 className="text-base font-semibold text-gray-900">
                Daftar Materi ({course.lessons.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-2.5">#</th>
                    <th className="px-4 py-2.5">Judul</th>
                    <th className="px-4 py-2.5">Tipe</th>
                    <th className="px-4 py-2.5">Durasi</th>
                    <th className="px-4 py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {course.lessons.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-6 text-center text-gray-500"
                      >
                        Belum ada materi. Tambahkan lewat form di samping.
                      </td>
                    </tr>
                  ) : (
                    course.lessons.map((l) => (
                      <tr key={l.id} className="hover:bg-gray-50">
                        <td className="px-4 py-2.5 font-mono text-gray-500">
                          {l.sortOrder}
                        </td>
                        <td className="px-4 py-2.5">
                          <p className="font-semibold text-gray-900">
                            {l.title}
                          </p>
                          <p className="text-[11px] text-gray-400 truncate max-w-[200px]">
                            {l.materialUrl || l.videoUrl}
                          </p>
                        </td>
                        <td className="px-4 py-2.5">
                          <span className="inline-flex items-center gap-1 rounded bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-700">
                            {l.materialType === 'PDF' ? (
                              <FilePdf size={13} />
                            ) : (
                              <PlayCircle size={13} />
                            )}
                            {l.materialType || 'VIDEO'}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-gray-600">
                          {l.durationMinutes} mnt
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => startEditLesson(l)}
                              className="rounded border border-gray-300 p-1 text-gray-600 hover:bg-gray-100"
                            >
                              <PencilSimple size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Hapus materi "${l.title}"?`)) {
                                  deleteLessonMutation.mutate(l.id);
                                }
                              }}
                              className="rounded border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100"
                            >
                              <Trash size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveLessonMutation.mutate();
            }}
            className="lg:col-span-5 rounded-xl border border-gray-200 bg-white p-5 space-y-3 h-fit"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">
                {editingLessonId ? 'Edit Materi' : 'Tambah Materi Baru'}
              </h3>
              {editingLessonId && (
                <button
                  type="button"
                  onClick={resetLessonForm}
                  className="text-xs text-rose-700 hover:underline"
                >
                  Batal Edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Judul Materi
              </label>
              <input
                type="text"
                required
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Tipe
                </label>
                <select
                  value={materialType}
                  onChange={(e) =>
                    setMaterialType(e.target.value as 'VIDEO' | 'PDF')
                  }
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
                >
                  <option value="VIDEO">Video (YouTube)</option>
                  <option value="PDF">PDF (Google Drive)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Durasi (mnt)
                </label>
                <input
                  type="number"
                  min={0}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Urutan
                </label>
                <input
                  type="number"
                  min={1}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                {materialType === 'VIDEO'
                  ? 'URL YouTube'
                  : 'URL Google Drive (PDF)'}
              </label>
              <input
                type="url"
                required
                value={materialUrl}
                onChange={(e) => setMaterialUrl(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
                placeholder={
                  materialType === 'VIDEO'
                    ? 'https://www.youtube.com/watch?v=...'
                    : 'https://drive.google.com/file/d/.../view'
                }
              />
              {materialType === 'PDF' && (
                <p className="mt-1 text-[11px] text-amber-700">
                  Pastikan akses file di Google Drive diset ke “Anyone with the
                  link can view”.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Ringkasan / Catatan Materi (Opsional)
              </label>
              <textarea
                rows={3}
                value={lessonContent}
                onChange={(e) => setLessonContent(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-xs"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-gray-700">
              <input
                type="checkbox"
                checked={isFreePreview}
                onChange={(e) => setIsFreePreview(e.target.checked)}
                className="rounded border-gray-300 text-rose-600"
              />
              Jadikan preview gratis
            </label>

            {lessonError && (
              <p className="rounded bg-rose-50 px-2.5 py-1.5 text-xs text-rose-700">
                {lessonError}
              </p>
            )}

            <button
              type="submit"
              disabled={saveLessonMutation.isPending}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
            >
              <Plus size={14} weight="bold" />
              {saveLessonMutation.isPending
                ? 'Menyimpan...'
                : editingLessonId
                  ? 'Perbarui Materi'
                  : 'Tambah Materi'}
            </button>
          </form>
        </div>
      )}

      {/* Enrolled Participants Table */}
      {isEdit && (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <div className="border-b border-gray-200 px-5 py-3.5">
            <h2 className="text-base font-semibold text-gray-900">
              Daftar Peserta Kelas ({enrollments.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2.5">Nama</th>
                  <th className="px-4 py-2.5">Kontak</th>
                  <th className="px-4 py-2.5">Domisili & Usia</th>
                  <th className="px-4 py-2.5">Catatan</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {enrollments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      Belum ada peserta terdaftar.
                    </td>
                  </tr>
                ) : (
                  enrollments.map((en) => (
                    <tr key={en.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2.5 font-medium text-gray-900">
                        {en.participantName || en.user.email}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {en.participantWhatsapp || '-'} ·{' '}
                        {en.participantEmail || en.user.email}
                      </td>
                      <td className="px-4 py-2.5 text-gray-600">
                        {en.participantCity || '-'}
                        {en.participantAge ? ` (${en.participantAge} th)` : ''}
                      </td>
                      <td className="px-4 py-2.5 text-gray-500 max-w-[200px] truncate">
                        {en.notes || '-'}
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            en.status === 'PAID'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {en.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
