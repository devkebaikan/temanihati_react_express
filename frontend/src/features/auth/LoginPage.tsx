import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { SeoHead } from '../../components/seo/SeoHead';
import { ApiError, apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import type { ApiResponse, AuthSessionData } from '../../types/auth';
import { AuthShell } from './AuthShell';

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const res = await apiFetch<ApiResponse<AuthSessionData>>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      setSession(res.data.user, res.data.accessToken);
      const redirectTo = searchParams.get('redirect') || '/dashboard';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : 'Gagal masuk, silakan coba lagi.',
      );
    }
  };

  return (
    <AuthShell
      mode="login"
      title="Selamat Datang"
      subtitle="Masuk untuk melanjutkan Teman Langkah dan catatan tadabburmu."
    >
      <SeoHead
        title="Masuk Akun"
        description="Masuk ke akun Temani Hati untuk mengakses Teman Langkah, catatan tadabbur, kelas, dan kegiatan."
      />

      {serverError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#ebd9e0] bg-[#fdf4f7] px-4 py-3 text-sm text-[#982d50]"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-xs font-semibold text-[#2b1722] mb-1.5"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            {...register('email')}
            className="input-field"
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-[#be416a]">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-semibold text-[#2b1722] mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan password"
              {...register('password')}
              className="input-field pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? 'Sembunyikan password' : 'Lihat password'
              }
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#6c5260] hover:bg-[#f6ede9] hover:text-[#2b1722] transition-colors"
            >
              {showPassword ? (
                <EyeSlash size={17} aria-hidden="true" />
              ) : (
                <Eye size={17} aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1.5 text-xs text-[#be416a]">
              {errors.password.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-3 mt-2"
        >
          <span>{isSubmitting ? 'Memproses...' : 'Masuk'}</span>
        </button>
      </form>

      <div className="mt-6 border-t border-[#ebd9e0]/70 pt-5 text-center">
        <p className="text-sm text-[#6c5260]">
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#be416a] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
