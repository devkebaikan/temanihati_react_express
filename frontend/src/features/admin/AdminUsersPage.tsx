import { PencilSimple, Plus, X } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  createAdminUserApi,
  fetchAdminUsers,
  updateAdminUserApi,
  type AdminUserItem,
} from './adminApi';

export function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal state (Add / Edit Member)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentCity, setCurrentCity] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [gender, setGender] = useState<'' | 'FEMALE' | 'MALE'>('');
  const [formError, setFormError] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin', 'users', search],
    queryFn: () => fetchAdminUsers(search.trim() || undefined),
  });

  useEffect(() => {
    if (!modalOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setModalOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  function openCreateModal() {
    setEditingUser(null);
    setFullName('');
    setEmail('');
    setPassword('');
    setCurrentCity('');
    setWhatsapp('');
    setGender('');
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(u: AdminUserItem) {
    setEditingUser(u);
    setFullName(u.profile?.fullName ?? '');
    setEmail(u.email);
    setPassword('');
    setCurrentCity(u.profile?.currentCity ?? '');
    setWhatsapp(u.profile?.whatsapp ?? '');
    setGender(u.profile?.gender ?? '');
    setFormError(null);
    setModalOpen(true);
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const base = {
        fullName: fullName.trim(),
        email: email.trim(),
        currentCity: currentCity.trim() || null,
        whatsapp: whatsapp.trim() || null,
        gender: gender || null,
      };
      if (editingUser) {
        return updateAdminUserApi(editingUser.id, {
          ...base,
          ...(password.trim() ? { password } : {}),
        });
      }
      return createAdminUserApi({
        ...base,
        password,
      });
    },
    onSuccess: () => {
      setFeedback(
        editingUser
          ? 'Data member berhasil diperbarui.'
          : 'Member baru berhasil ditambahkan.',
      );
      setModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err: Error) => setFormError(err.message),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-6 py-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Manajemen Member</h1>
          <p className="text-xs text-gray-500">
            Kelola akun member, tambah member baru, dan perbarui data profil.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, domisili..."
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs focus:border-rose-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-800"
          >
            <Plus size={14} weight="bold" />
            Tambah Member
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 uppercase border-b border-gray-200">
              <tr>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Kontak &amp; Domisili</th>
                <th className="px-4 py-3">Aktivitas</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Memuat daftar member...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                    Tidak ada member yang cocok.
                  </td>
                </tr>
              ) : (
                users.map((u) => {
                  const displayName = u.profile?.fullName ?? 'Tanpa Nama';
                  return (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-50 text-xs font-semibold text-rose-700 border border-rose-200">
                            {(u.profile?.fullName ?? u.email)
                              .charAt(0)
                              .toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                              {displayName}
                            </p>
                            <p className="text-[11px] text-gray-400 truncate">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        <p>{u.profile?.currentCity || '-'}</p>
                        <p className="text-[11px] text-gray-400">
                          {u.profile?.whatsapp || '-'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-gray-600">
                        {u._count.articles} artikel · {u._count.tadabburEntries}{' '}
                        tadabbur · {u._count.enrollments} kelas
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            u.role === 'ADMIN'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => openEditModal(u)}
                          className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:bg-gray-100"
                        >
                          <PencilSimple size={13} /> Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Member */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingUser ? 'Edit Member' : 'Tambah Member Baru'}
          onClick={() => setModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingUser ? 'Edit Member' : 'Tambah Member Baru'}
                </h2>
                <p className="text-xs text-gray-500">
                  {editingUser
                    ? 'Perbarui data akun dan profil member.'
                    : 'Akun baru otomatis memiliki role Member.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFormError(null);
                saveMutation.mutate();
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
                  placeholder="Nama lengkap member"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
                  placeholder="nama@email.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Password{' '}
                  {editingUser && (
                    <span className="font-normal text-gray-400">
                      (kosongkan jika tidak diubah)
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={editingUser ? undefined : 6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
                  placeholder={
                    editingUser ? 'Minimal 6 karakter' : 'Minimal 6 karakter'
                  }
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Domisili / Kota
                  </label>
                  <input
                    type="text"
                    value={currentCity}
                    onChange={(e) => setCurrentCity(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
                    placeholder="Jakarta"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    No. WhatsApp
                  </label>
                  <input
                    type="text"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
                    placeholder="0812..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Jenis Kelamin
                </label>
                <select
                  value={gender}
                  onChange={(e) =>
                    setGender(e.target.value as '' | 'FEMALE' | 'MALE')
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-xs focus:border-rose-500 focus:outline-none"
                >
                  <option value="">Belum dipilih</option>
                  <option value="FEMALE">Muslimah (Perempuan)</option>
                  <option value="MALE">Muslim (Laki-laki)</option>
                </select>
              </div>

              {formError && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saveMutation.isPending}
                  className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800"
                >
                  {saveMutation.isPending ? 'Menyimpan...' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
