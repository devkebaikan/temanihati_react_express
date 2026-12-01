import { zodResolver } from '@hookform/resolvers/zod';
import { Sparkle } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { ApiError, apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import type { ApiResponse, AuthSessionData } from '../../types/auth';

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
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-12">
      <div className="card w-full">
        <div className="flex flex-col items-center text-center">
          <img
            src="/image/th2.png"
            alt="Temani Hati"
            className="h-10 w-auto object-contain"
          />
          <h1 className="mt-5 font-display text-2xl font-semibold text-[#2b1722]">
            Mulai Perjalananmu
          </h1>
          <p className="mt-1 text-sm text-[#6c5260]">
            Buat akun Temani Hati untuk mencatat ibadah, hafalan, dan tadabbur.
          </p>
        </div>

        {serverError && (
          <div className="mt-5 rounded-2xl border border-[#ebd9e0] bg-[#fdf4f7] px-4 py-3 text-sm text-[#982d50]">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-[#2b1722] mb-1.5"
            >
              Nama Lengkap
            </label>
            <input
              id="fullName"
              type="text"
              placeholder="Rani Rahma"
              {...register('fullName')}
              className="input-pill"
            />
            {errors.fullName && (
              <p className="mt-1 text-xs text-[#be416a]">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#2b1722] mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              placeholder="nama@email.com"
              {...register('email')}
              className="input-pill"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-[#be416a]">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#2b1722] mb-1.5"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Minimal 6 karakter"
              {...register('password')}
              className="input-pill"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#be416a]">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-[#2b1722] mb-1.5"
            >
              Konfirmasi Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Ulangi password"
              {...register('confirmPassword')}
              className="input-pill"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-[#be416a]">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3"
          >
            <Sparkle size={18} weight="fill" />
            <span>{isSubmitting ? 'Mendaftarkan...' : 'Daftar Sekarang'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6c5260]">
          Sudah punya akun?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#be416a] hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  );
}
