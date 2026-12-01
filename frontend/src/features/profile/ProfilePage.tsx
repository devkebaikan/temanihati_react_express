import {
  CheckCircle,
  GearSix,
  Key,
  LinkSimple,
  PenNib,
  Trash,
  User,
} from '@phosphor-icons/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import {
  changePasswordApi,
  deleteAccountApi,
  fetchProfileData,
  updateProfileApi,
  updateSettingsApi,
} from './profileApi';

type MainTab = 'info' | 'author' | 'social' | 'settings';

export function ProfilePage() {
  const [activeTab, setActiveTab] = useState<MainTab>('info');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { user, accessToken, setSession, clearSession } = useAuthStore();

  const { data, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: fetchProfileData,
  });

  // Profile fields
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [gender, setGender] = useState<'FEMALE' | 'MALE' | ''>('');
  const [birthDate, setBirthDate] = useState('');
  const [originCity, setOriginCity] = useState('');
  const [currentCity, setCurrentCity] = useState('');
  const [bio, setBio] = useState('');

  // Author fields
  const [isPublicAuthor, setIsPublicAuthor] = useState(false);
  const [authorSlug, setAuthorSlug] = useState('');

  // Social fields
  const [instagram, setInstagram] = useState('');
  const [twitter, setTwitter] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [website, setWebsite] = useState('');

  // Settings fields
  const [pwaStartPage, setPwaStartPage] = useState<
    'LAST_OPENED' | 'DASHBOARD' | 'LIGHT_JOURNEY'
  >('DASHBOARD');
  const [emailPrefs, setEmailPrefs] = useState({
    emailCourseUpdates: true,
    emailNewMaterials: true,
    emailTransactions: true,
    emailWeeklySummary: true,
    emailPromos: false,
  });

  // Password & Delete
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState('');

  useEffect(() => {
    if (!data?.profile) return;
    const p = data.profile;
    setFullName(p.fullName ?? '');
    setUsername(p.username ?? '');
    setWhatsapp(p.whatsapp ?? '');
    setGender(p.gender ?? '');
    setBirthDate(p.birthDate ? p.birthDate.slice(0, 10) : '');
    setOriginCity(p.originCity ?? '');
    setCurrentCity(p.currentCity ?? '');
    setBio(p.bio ?? '');
    setIsPublicAuthor(p.isPublicAuthor ?? false);
    setAuthorSlug(p.authorSlug ?? '');
    setInstagram(p.socialLinks?.instagram ?? '');
    setTwitter(p.socialLinks?.twitter ?? '');
    setLinkedin(p.socialLinks?.linkedin ?? '');
    setWebsite(p.socialLinks?.website ?? '');
    setPwaStartPage(p.pwaStartPage ?? 'DASHBOARD');

    if (data.settings) {
      setEmailPrefs({
        emailCourseUpdates: data.settings.emailCourseUpdates,
        emailNewMaterials: data.settings.emailNewMaterials,
        emailTransactions: data.settings.emailTransactions,
        emailWeeklySummary: data.settings.emailWeeklySummary,
        emailPromos: data.settings.emailPromos,
      });
    }
  }, [data]);

  const showMsg = (type: 'success' | 'error', text: string) => {
    setFeedback({ type, text });
    setTimeout(() => setFeedback(null), 4000);
  };

  const saveProfileMutation = useMutation({
    mutationFn: () =>
      updateProfileApi({
        fullName: fullName.trim(),
        username: username.trim() || null,
        whatsapp: whatsapp.trim() || null,
        gender: gender || null,
        birthDate: birthDate || null,
        originCity: originCity.trim() || null,
        currentCity: currentCity.trim() || null,
        bio: bio.trim() || null,
        isPublicAuthor,
        authorSlug: authorSlug.trim() || null,
        socialLinks: { instagram, twitter, linkedin, website },
        pwaStartPage,
      }),
    onSuccess: (res) => {
      if (user && accessToken && res.data.profile) {
        setSession(
          {
            ...user,
            profile: {
              fullName: res.data.profile.fullName,
              username: res.data.profile.username,
              gender: res.data.profile.gender,
              avatarUrl: res.data.profile.avatarUrl,
              pwaStartPage: res.data.profile.pwaStartPage,
            },
          },
          accessToken,
        );
      }
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      showMsg('success', 'Profil berhasil diperbarui.');
    },
    onError: (err: Error) => showMsg('error', err.message),
  });

  const saveSettingsMutation = useMutation({
    mutationFn: () => updateSettingsApi(emailPrefs),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['profile'] });
      showMsg('success', 'Preferensi notifikasi berhasil disimpan.');
    },
    onError: (err: Error) => showMsg('error', err.message),
  });

  const changePasswordMutation = useMutation({
    mutationFn: () =>
      changePasswordApi({ currentPassword, newPassword }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      showMsg('success', 'Password berhasil diubah.');
    },
    onError: (err: Error) => showMsg('error', err.message),
  });

  const deleteAccountMutation = useMutation({
    mutationFn: () => deleteAccountApi(deleteConfirm),
    onSuccess: () => {
      clearSession();
      navigate('/', { replace: true });
    },
    onError: (err: Error) => showMsg('error', err.message),
  });

  if (isLoading || !data) {
    return (
      <div className="card text-sm text-[#6c5260]">
        Memuat profil dan pengaturan...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="card bg-petal-soft">
        <span className="section-label !mb-1">Akun &amp; Preferensi</span>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b1722]">
          Profil &amp; Pengaturan
        </h1>
        <p className="mt-1 text-sm text-[#6c5260]">
          Kelola biodata, profil penulis publik, tautan sosial, dan preferensi
          aplikasi.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {[
            { id: 'info', label: 'Informasi Profil', icon: User },
            { id: 'author', label: 'Profil Penulis', icon: PenNib },
            { id: 'social', label: 'Tautan Sosial', icon: LinkSimple },
            { id: 'settings', label: 'Pengaturan', icon: GearSix },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as MainTab)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#be416a] text-white'
                    : 'bg-white text-[#6c5260] border border-[#ebd9e0] hover:text-[#be416a]'
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-[#ebd9e0] bg-[#fdf4f7] text-[#982d50]'
          }`}
        >
          {feedback.type === 'success' && <CheckCircle size={18} weight="fill" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Sub-tab 1: Informasi Profil */}
      {activeTab === 'info' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveProfileMutation.mutate();
          }}
          className="card space-y-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="rani_lightseeker"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Alamat Email
              </label>
              <input
                type="email"
                disabled
                value={data.email}
                className="input-field bg-[#faf6f4] text-[#6c5260] cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Nomor WhatsApp
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="0812xxxxxxxx"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Jenis Kelamin
              </label>
              <select
                value={gender}
                onChange={(e) =>
                  setGender(e.target.value as 'FEMALE' | 'MALE' | '')
                }
                className="input-field"
              >
                <option value="">Belum dipilih</option>
                <option value="FEMALE">Perempuan</option>
                <option value="MALE">Laki-laki</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Tanggal Lahir
              </label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Daerah Asal
              </label>
              <input
                type="text"
                value={originCity}
                onChange={(e) => setOriginCity(e.target.value)}
                placeholder="Bandung"
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2b1722] mb-1">
                Domisili Saat Ini
              </label>
              <input
                type="text"
                value={currentCity}
                onChange={(e) => setCurrentCity(e.target.value)}
                placeholder="Depok"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-sm font-medium text-[#2b1722]">Bio</label>
              <span className="text-xs text-[#6c5260]">{bio.length}/500</span>
            </div>
            <textarea
              rows={3}
              maxLength={500}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan sedikit tentang perjalananmu..."
              className="input-field"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saveProfileMutation.isPending}
              className="btn-primary"
            >
              {saveProfileMutation.isPending ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </div>
        </form>
      )}

      {/* Sub-tab 2: Profil Penulis Publik */}
      {activeTab === 'author' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveProfileMutation.mutate();
          }}
          className="card space-y-5"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                Profil Penulis Publik
              </h2>
              <p className="text-xs text-[#6c5260]">
                Izinkan pembaca melihat halaman penulis &amp; daftar artikelmu.
              </p>
            </div>
            <input
              type="checkbox"
              checked={isPublicAuthor}
              onChange={(e) => setIsPublicAuthor(e.target.checked)}
              className="h-5 w-5 accent-[#be416a]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#2b1722] mb-1">
              URL Penulis (Slug)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-[#6c5260]">temanihati.com/penulis/</span>
              <input
                type="text"
                value={authorSlug}
                onChange={(e) => setAuthorSlug(e.target.value.toLowerCase())}
                placeholder="rani"
                className="input-field flex-1"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#be416a] mb-2">
              Pratinjau Kartu Penulis
            </p>
            <p className="font-display text-base font-semibold text-[#2b1722]">
              {fullName || 'Nama Penulis'}
            </p>
            <p className="text-xs text-[#6c5260] mt-1">
              {bio || 'Belum ada bio singkat.'}
            </p>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saveProfileMutation.isPending}
              className="btn-primary"
            >
              Simpan Profil Penulis
            </button>
          </div>
        </form>
      )}

      {/* Sub-tab 3: Tautan Sosial */}
      {activeTab === 'social' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveProfileMutation.mutate();
          }}
          className="card space-y-4"
        >
          <h2 className="font-display text-lg font-semibold text-[#2b1722]">
            Tautan Media Sosial
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">Instagram</label>
              <input
                type="text"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/username"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Twitter / X</label>
              <input
                type="text"
                value={twitter}
                onChange={(e) => setTwitter(e.target.value)}
                placeholder="https://x.com/username"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">LinkedIn</label>
              <input
                type="text"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Website</label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://websitekamu.com"
                className="input-field"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={saveProfileMutation.isPending}
              className="btn-primary"
            >
              Simpan Tautan Sosial
            </button>
          </div>
        </form>
      )}

      {/* Sub-tab 4: Pengaturan */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* PWA Start Page */}
          <div className="card space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#2b1722]">
              Halaman Awal Aplikasi (PWA)
            </h2>
            <p className="text-xs text-[#6c5260]">
              Pilih halaman pertama yang dibuka saat mengakses ruang member.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { id: 'DASHBOARD', label: 'Dashboard' },
                { id: 'LIGHT_JOURNEY', label: 'Light Journey' },
                { id: 'LAST_OPENED', label: 'Terakhir Dibuka' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setPwaStartPage(
                      opt.id as 'DASHBOARD' | 'LIGHT_JOURNEY' | 'LAST_OPENED',
                    );
                  }}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${
                    pwaStartPage === opt.id
                      ? 'border-[#be416a] bg-[#be416a] text-white'
                      : 'border-[#ebd9e0] bg-white text-[#6c5260]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => saveProfileMutation.mutate()}
                className="btn-outline text-xs px-4 py-2"
              >
                Simpan Halaman Awal
              </button>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="card space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#2b1722]">
              Preferensi Notifikasi Email
            </h2>
            <div className="space-y-3">
              {[
                { key: 'emailCourseUpdates', label: 'Pembaruan Kelas' },
                { key: 'emailNewMaterials', label: 'Materi & Konten Baru' },
                { key: 'emailTransactions', label: 'Konfirmasi Transaksi & Tiket' },
                { key: 'emailWeeklySummary', label: 'Rangkuman Belajar Mingguan' },
                { key: 'emailPromos', label: 'Email Promosi & Penawaran' },
              ].map((item) => {
                const k = item.key as keyof typeof emailPrefs;
                return (
                  <label
                    key={item.key}
                    className="flex items-center justify-between text-sm text-[#2b1722]"
                  >
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={emailPrefs[k]}
                      onChange={(e) =>
                        setEmailPrefs((prev) => ({
                          ...prev,
                          [k]: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#be416a]"
                    />
                  </label>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => saveSettingsMutation.mutate()}
              className="btn-primary text-xs px-5 py-2"
            >
              Simpan Preferensi Notifikasi
            </button>
          </div>

          {/* Change Password */}
          {data.hasPassword && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                changePasswordMutation.mutate();
              }}
              className="card space-y-4"
            >
              <div className="flex items-center gap-2">
                <Key size={18} className="text-[#be416a]" />
                <h2 className="font-display text-lg font-semibold text-[#2b1722]">
                  Ubah Password
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Password saat ini"
                  className="input-field"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Password baru (min. 6 karakter)"
                  className="input-field"
                />
              </div>
              <button
                type="submit"
                disabled={changePasswordMutation.isPending}
                className="btn-outline text-xs px-5 py-2"
              >
                Perbarui Password
              </button>
            </form>
          )}

          {/* Delete Account */}
          <div className="card !border-rose-200 !bg-rose-50/40 space-y-3">
            <div className="flex items-center gap-2 text-[#982d50]">
              <Trash size={18} />
              <h2 className="font-display text-lg font-semibold">Hapus Akun</h2>
            </div>
            <p className="text-xs text-[#6c5260]">
              Tindakan ini permanen dan menghapus seluruh data Light Journey,
              Tadabbur, dan saldo Bintangmu. Ketik <strong>HAPUS AKUN</strong>{' '}
              untuk melanjutkan.
            </p>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={deleteConfirm}
                onChange={(e) => setDeleteConfirm(e.target.value)}
                placeholder="Ketik HAPUS AKUN"
                className="input-field max-w-xs"
              />
              <button
                type="button"
                disabled={deleteConfirm !== 'HAPUS AKUN'}
                onClick={() => deleteAccountMutation.mutate()}
                className="rounded-full bg-[#982d50] px-5 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
