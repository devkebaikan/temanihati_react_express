import {
  Image as ImageIcon,
  PencilSimple,
  Plus,
  Trash,
  X,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { uploadImageApi } from '../../lib/api';
import {
  createAdminCourseApi,
  createAdminLessonApi,
  deleteAdminCourseApi,
  deleteAdminLessonApi,
  fetchAdminCourses,
  updateAdminCourseApi,
  type AdminCourseItem,
} from './adminApi';

export function AdminCoursesPage() {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AdminCourseItem | null>(null);
  const [expandedCourseId, setExpandedCourseId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [priceIdr, setPriceIdr] = useState(0);
  const [priceStars, setPriceStars] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Add lesson states
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonContent, setLessonContent] = useState('');
  const [lessonDuration, setLessonDuration] = useState(20);
  const [lessonFree, setLessonFree] = useState(false);

  const queryClient = useQueryClient();

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ['admin', 'courses'],
    queryFn: fetchAdminCourses,
  });

  const saveCourseMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        thumbnailUrl: thumbnailUrl.trim() || null,
        priceIdr: Number(priceIdr) || 0,
        priceStars: priceStars ? Number(priceStars) : null,
        isPublished,
      };
      if (editing) {
        return updateAdminCourseApi(editing.id, payload);
      }
      return createAdminCourseApi(payload);
    },
    onSuccess: () => {
      setShowModal(false);
      setEditing(null);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
      void queryClient.invalidateQueries({ queryKey: ['courses'] });
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: (id: string) => deleteAdminCourseApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
    },
  });

  const addLessonMutation = useMutation({
    mutationFn: (course: AdminCourseItem) =>
      createAdminLessonApi(course.id, {
        title: lessonTitle.trim(),
        content: lessonContent.trim(),
        durationMinutes: Number(lessonDuration) || 15,
        sortOrder: course.lessons.length + 1,
        isFreePreview: lessonFree,
      }),
    onSuccess: () => {
      setLessonTitle('');
      setLessonContent('');
      setLessonFree(false);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: (lessonId: string) => deleteAdminLessonApi(lessonId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
    },
  });

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setThumbnailUrl('');
    setPriceIdr(0);
    setPriceStars('');
    setIsPublished(true);
    setShowModal(true);
  };

  const openEdit = (c: AdminCourseItem) => {
    setEditing(c);
    setTitle(c.title);
    setDescription(c.description);
    setThumbnailUrl(c.thumbnailUrl ?? '');
    setPriceIdr(c.priceIdr);
    setPriceStars(c.priceStars ? String(c.priceStars) : '');
    setIsPublished(c.isPublished);
    setShowModal(true);
  };

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-label !mb-1">Manajemen Program</span>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
              Kelas &amp; Materi
            </h1>
            <p className="mt-1 text-sm text-[#6c5260]">
              Kelola daftar kelas, harga Rupiah/Bintang, serta silabus materi.
            </p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="btn-primary text-xs px-5 py-2.5"
          >
            <Plus size={16} />
            <span>Tambah Kelas</span>
          </button>
        </div>
      </section>

      {isLoading ? (
        <div className="card text-sm text-[#6c5260]">Memuat kelas...</div>
      ) : (
        <div className="space-y-4">
          {courses.map((course) => {
            const isExpanded = expandedCourseId === course.id;
            return (
              <div key={course.id} className="card space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex gap-4 items-start">
                    {course.thumbnailUrl && (
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="w-24 h-16 rounded-xl object-cover border border-[#ebd9e0] shrink-0"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="tag text-[11px]">
                          {course.isPublished ? 'Published' : 'Draft'}
                        </span>
                        <span className="text-xs font-semibold text-[#be416a]">
                          {course.priceIdr === 0
                            ? 'Gratis'
                            : `Rp ${course.priceIdr.toLocaleString('id-ID')}`}
                          {course.priceStars
                            ? ` / ${course.priceStars} Bintang`
                            : ''}
                        </span>
                      </div>
                      <h2 className="mt-1 font-display text-lg font-semibold text-[#2b1722]">
                        {course.title}
                      </h2>
                      <p className="text-xs text-[#6c5260] mt-0.5">
                        {course.lessons.length} materi ·{' '}
                        {course._count.enrollments} peserta ·{' '}
                        {course._count.certificates} sertifikat
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCourseId(isExpanded ? null : course.id)
                      }
                      className="btn-outline text-xs px-3.5 py-1.5"
                    >
                      {isExpanded ? 'Tutup Silabus' : 'Kelola Materi'}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEdit(course)}
                      className="rounded-full p-2 text-[#be416a] hover:bg-[#f6ede9]"
                      aria-label="Edit kelas"
                    >
                      <PencilSimple size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCourseMutation.mutate(course.id)}
                      className="rounded-full p-2 text-[#982d50] hover:bg-[#f6ede9]"
                      aria-label="Hapus kelas"
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="pt-4 border-t border-[#ebd9e0]/60 space-y-4">
                    <div className="space-y-2">
                      {course.lessons.map((l) => (
                        <div
                          key={l.id}
                          className="flex items-center justify-between gap-2 rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] px-4 py-2.5 text-sm"
                        >
                          <div>
                            <span className="font-semibold text-[#2b1722]">
                              {l.sortOrder}. {l.title}
                            </span>
                            <span className="ml-2 text-xs text-[#6c5260]">
                              ({l.durationMinutes} mnt
                              {l.isFreePreview ? ' · Free Preview' : ''})
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deleteLessonMutation.mutate(l.id)}
                            className="text-[#982d50] hover:underline text-xs"
                          >
                            Hapus
                          </button>
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        addLessonMutation.mutate(course);
                      }}
                      className="rounded-2xl border border-[#ebd9e0] bg-white p-4 space-y-3"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#be416a]">
                        Tambah Materi Baru
                      </p>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          required
                          value={lessonTitle}
                          onChange={(e) => setLessonTitle(e.target.value)}
                          placeholder="Judul materi..."
                          className="input-field sm:col-span-2"
                        />
                        <input
                          type="number"
                          min={1}
                          value={lessonDuration}
                          onChange={(e) =>
                            setLessonDuration(Number(e.target.value))
                          }
                          placeholder="Durasi (menit)"
                          className="input-field"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={lessonContent}
                        onChange={(e) => setLessonContent(e.target.value)}
                        placeholder="Isi materi teks..."
                        className="input-field"
                      />
                      <div className="flex items-center justify-between">
                        <label className="inline-flex items-center gap-2 text-xs text-[#2b1722]">
                          <input
                            type="checkbox"
                            checked={lessonFree}
                            onChange={(e) => setLessonFree(e.target.checked)}
                            className="accent-[#be416a]"
                          />
                          <span>Gratis Pratinjau (tanpa login)</span>
                        </label>
                        <button type="submit" className="btn-primary text-xs px-4 py-1.5">
                          Simpan Materi
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Course Modal */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b1722]/50 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#ebd9e0] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-[#2b1722]">
                {editing ? 'Edit Kelas' : 'Tambah Kelas Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-full p-1.5 text-[#6c5260] hover:bg-[#f6ede9]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveCourseMutation.mutate();
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Judul Kelas *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Deskripsi *</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Thumbnail Kelas
                </label>
                <div className="flex flex-wrap gap-2">
                  <label className="btn-outline text-xs px-4 py-2 cursor-pointer">
                    <ImageIcon size={15} />
                    <span>{uploading ? 'Mengunggah...' : 'Upload Gambar'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploading(true);
                        try {
                          setThumbnailUrl(await uploadImageApi(f));
                        } finally {
                          setUploading(false);
                        }
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="/image/... atau https://..."
                    className="input-field flex-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Harga (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={priceIdr}
                    onChange={(e) => setPriceIdr(Number(e.target.value))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Tukar Bintang (Opsional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={priceStars}
                    onChange={(e) => setPriceStars(e.target.value)}
                    placeholder="Misal: 15"
                    className="input-field"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-[#2b1722]">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="accent-[#be416a]"
                />
                <span>Publikasikan ke Katalog</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-outline text-xs px-4 py-2"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveCourseMutation.isPending}
                  className="btn-primary text-xs px-5 py-2"
                >
                  Simpan Kelas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
