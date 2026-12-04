import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeSlash } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { SeoHead } from '../../components/seo/SeoHead';
import { ApiError, apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import type { ApiResponse, AuthSessionData } from '../../types/auth';
import { AuthShell } from './AuthShell';

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Nama lengkap minimal 2 karakter'),
    email: z.string().trim().email('Format email tidak valid'),
    password: z.string().min(6, 'Password minimal 6 karakter'),
    confirmPassword: z.string().min(6, 'Konfirmasi password minimal 6 karakter'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    try {
      const res = await apiFetch<ApiResponse<AuthSessionData>>(
        '/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({
            fullName: values.fullName,
            email: values.email,
            password: values.password,
          }),
        },
      );
      setSession(res.data.user, res.data.accessToken);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(
        err instanceof ApiError
          ? err.message
          : 'Gagal mendaftar, silakan coba lagi.',
      );
    }
  };

  return (
    <AuthShell
      mode="register"
      title="Mulai Perjalananmu"
      subtitle="Buat akun Temani Hati untuk mencatat ibadah, hafalan, dan tadabbur."
    >
      <SeoHead
        title="Daftar Akun"
        description="Buat akun Temani Hati untuk mencatat ibadah harian, mengikuti kelas, dan bergabung dengan komunitas muslimah."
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
            htmlFor="fullName"
            className="block text-xs font-semibold text-[#2b1722] mb-1.5"
          >
            Nama Lengkap
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            placeholder="Nama lengkapmu"
            {...register('fullName')}
            className="input-field"
          />
          {errors.fullName && (
            <p className="mt-1.5 text-xs text-[#be416a]">
              {errors.fullName.message}
            </p>
          )}
        </div>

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
              autoComplete="new-password"
              placeholder="Minimal 6 karakter"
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

        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-xs font-semibold text-[#2b1722] mb-1.5"
          >
            Konfirmasi Password
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Ulangi password"
              {...register('confirmPassword')}
              className="input-field pr-11"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? 'Sembunyikan konfirmasi password'
                  : 'Lihat konfirmasi password'
              }
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#6c5260] hover:bg-[#f6ede9] hover:text-[#2b1722] transition-colors"
            >
              {showConfirmPassword ? (
                <EyeSlash size={17} aria-hidden="true" />
              ) : (
                <Eye size={17} aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1.5 text-xs text-[#be416a]">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary w-full py-3 mt-2"
        >
          <span>{isSubmitting ? 'Mendaftarkan...' : 'Daftar Sekarang'}</span>
        </button>
      </form>

      <div className="mt-6 border-t border-[#ebd9e0]/70 pt-5 text-center">
        <p className="text-sm text-[#6c5260]">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#be416a] hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
