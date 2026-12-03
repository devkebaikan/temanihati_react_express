import { UsersThree } from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  createTaakhiGroupApi,
  fetchTaakhiGroups,
  joinTaakhiGroupApi,
} from '../lightJourneyApi';

interface TaakhiGroupPanelProps {
  date: string;
}

export function TaakhiGroupPanel({ date }: TaakhiGroupPanelProps) {
  const queryClient = useQueryClient();
  const [groupName, setGroupName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['light-journey', 'taakhi', date],
    queryFn: () => fetchTaakhiGroups(date),
  });

  const createMutation = useMutation({
    mutationFn: (name: string) => createTaakhiGroupApi(name),
    onSuccess: () => {
      setGroupName('');
      setFeedback('Grup Ta\'akhi berhasil dibuat!');
      void queryClient.invalidateQueries({ queryKey: ['light-journey', 'taakhi'] });
    },
  });

  const joinMutation = useMutation({
    mutationFn: (code: string) => joinTaakhiGroupApi(code),
    onSuccess: () => {
      setInviteCode('');
      setFeedback('Berhasil bergabung ke grup Ta\'akhi!');
      void queryClient.invalidateQueries({ queryKey: ['light-journey', 'taakhi'] });
    },
    onError: (err: Error) => setFeedback(err.message),
  });

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-card">
        <div className="flex items-center gap-2">
          <UsersThree size={22} className="text-rose-600" />
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Grup Teman Perjalanan (Ta&apos;akhi)
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#6c5260]">
          Saling menyemangati dalam kebaikan. Anggota grup hanya melihat jumlah
          amalan selesai (misal 5/7), tanpa membuka detail ibadah maupun status haid.
        </p>

        {feedback && (
          <div className="mt-3 rounded-2xl bg-rose-50 px-4 py-2 text-xs font-medium text-rose-800">
            {feedback}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (groupName.trim().length >= 2) {
                createMutation.mutate(groupName.trim());
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Nama grup baru..."
              className="flex-1 rounded-2xl border border-rose-200 bg-blush-50/40 px-3.5 py-2 text-sm focus:border-rose-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-full bg-[#be416a] hover:bg-[#982d50] transition-colors px-4 py-2 text-xs font-semibold text-white shadow-soft"
            >
              Buat
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (inviteCode.trim().length >= 4) {
                joinMutation.mutate(inviteCode.trim());
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value)}
              placeholder="Kode undangan..."
              className="flex-1 rounded-2xl border border-rose-200 bg-blush-50/40 px-3.5 py-2 text-sm uppercase focus:border-rose-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={joinMutation.isPending}
              className="rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-50"
            >
              Gabung
            </button>
          </form>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-3xl border border-rose-100 bg-white p-6 text-sm text-[#6c5260]">
          Memuat grup Ta&apos;akhi...
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-3xl border border-rose-100 bg-white p-6 text-center text-sm text-[#6c5260]">
          Kamu belum tergabung dalam grup Ta&apos;akhi. Buat grup baru atau masukkan
          kode undangan dari sahabatmu.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {groups.map((group) => (
            <div
              key={group.id}
              className="rounded-3xl border border-rose-100 bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-[#2b1722]">
                  {group.name}
                </h3>
                <span className="rounded-full bg-blush-50 px-2.5 py-0.5 text-xs font-mono font-semibold text-rose-700">
                  {group.inviteCode}
                </span>
              </div>

              <div className="mt-4 space-y-2.5">
                {group.members.map((member) => {
                  const pct =
                    member.totalCount > 0
                      ? Math.round((member.completedCount / member.totalCount) * 100)
                      : 0;
                  return (
                    <div key={member.userId}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#2b1722]">
                          {member.fullName}
                        </span>
                        <span className="text-[#6c5260]">
                          {member.completedCount}/{member.totalCount}
                        </span>
                      </div>
                      <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-rose-100">
                        <div
                          className="h-full rounded-full bg-[#be416a] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
