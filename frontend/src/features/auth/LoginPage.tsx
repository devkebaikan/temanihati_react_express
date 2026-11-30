import { zodResolver } from '@hookform/resolvers/zod';
import { Heart, SignIn } from '@phosphor-icons/react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { ApiError, apiFetch } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import type { ApiResponse, AuthSessionData } from '../../types/auth';

const loginSchema = z.object({
  email: z.string().trim().email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const [serverError, setServerError] = useState<string | null>(null);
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
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-4xl border border-rose-100 bg-white p-7 shadow-soft sm:p-8">
        <div className="flex flex-col items-center text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cta-gradient text-white shadow-soft">
            <Heart size={24} weight="fill" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-semibold text-[#2b1722]">
            Selamat Datang Kembali
          </h1>
          <p className="mt-1 text-sm text-[#6c5260]">
            Masuk untuk melanjutkan Light Journey dan catatan tadabburmu.
          </p>
        </div>

        {serverError && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-[#2b1722]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              {...register('email')}
              className="mt-1.5 w-full rounded-2xl border border-rose-200 bg-blush-50/40 px-4 py-2.5 text-sm text-[#2b1722] placeholder:text-[#6c5260]/60 focus:border-rose-500 focus:bg-white focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-[#2b1722]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('password')}
              className="mt-1.5 w-full rounded-2xl border border-rose-200 bg-blush-50/40 px-4 py-2.5 text-sm text-[#2b1722] placeholder:text-[#6c5260]/60 focus:border-rose-500 focus:bg-white focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cta-gradient px-5 py-3 text-sm font-semibold text-white shadow-soft hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            <SignIn size={18} />
            <span>{isSubmitting ? 'Memproses...' : 'Masuk'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6c5260]">
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="font-semibold text-rose-600 hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
