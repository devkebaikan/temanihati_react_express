import { MagnifyingGlass } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  fetchAdminUsers,
  updateAdminUserRoleApi,
} from './adminApi';

export function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin', 'users', search],
    queryFn: () => fetchAdminUsers(search.trim() || undefined),
  });

  const roleMutation = useMutation({
    mutationFn: (payload: { id: string; role: 'MEMBER' | 'ADMIN' }) =>
      updateAdminUserRoleApi(payload.id, payload.role),
    onSuccess: () => {
      setFeedback('Role pengguna berhasil diperbarui.');
      void queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
    },
    onError: (err: Error) => setFeedback(err.message),
  });

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <span className="section-label !mb-1">Manajemen Akun</span>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
          Manajemen Member
        </h1>
        <p className="mt-1 text-sm text-[#6c5260]">
          Cari akun member dan kelola hak akses role pengguna.
        </p>

        <div className="mt-5 relative max-w-md">
          <MagnifyingGlass
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#6c5260]"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau domisili..."
            className="input-pill pl-11"
          />
        </div>
      </section>

      {feedback && (
        <div className="rounded-2xl border border-[#ebd9e0] bg-white px-4 py-3 text-xs font-medium text-[#982d50]">
          {feedback}
        </div>
      )}

      {isLoading ? (
        <div className="card text-sm text-[#6c5260]">Memuat daftar member...</div>
      ) : users.length === 0 ? (
        <div className="card text-center text-sm text-[#6c5260]">
          Tidak ada pengguna yang cocok.
        </div>
      ) : (
        <div className="space-y-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="card !p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <span className="feature-icon !w-10 !h-10 !rounded-full text-sm font-semibold">
                  {(u.profile?.fullName ?? u.email).charAt(0).toUpperCase()}
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-base font-semibold text-[#2b1722]">
                      {u.profile?.fullName ?? 'Tanpa Nama'}
                    </p>
                    <span className="tag text-[10px]">{u.role}</span>
                  </div>
                  <p className="text-xs text-[#6c5260]">
                    {u.email} · {u.profile?.currentCity || 'Domisili belum diisi'}
                  </p>
                  <p className="text-[11px] text-[#6c5260] mt-1">
                    {u._count.articles} artikel · {u._count.tadabburEntries}{' '}
                    tadabbur · {u._count.enrollments} kelas
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <select
                  aria-label={`Role untuk ${u.email}`}
                  value={u.role}
                  onChange={(e) =>
                    roleMutation.mutate({
                      id: u.id,
                      role: e.target.value as 'MEMBER' | 'ADMIN',
                    })
                  }
                  className="rounded-full border border-[#ebd9e0] bg-white px-3 py-1.5 text-xs font-semibold text-[#2b1722]"
                >
                  <option value="MEMBER">MEMBER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
