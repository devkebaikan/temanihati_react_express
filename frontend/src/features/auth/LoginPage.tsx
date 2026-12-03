import { zodResolver } from '@hookform/resolvers/zod';
import { SignIn } from '@phosphor-icons/react';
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
      <div className="card w-full">
        <div className="flex flex-col items-center text-center">
          <img
            src="/image/th2.png"
            alt="Temani Hati"
            className="h-10 w-auto object-contain"
          />
          <h1 className="mt-5 font-display text-2xl font-semibold text-[#2b1722]">
            Selamat Datang Kembali
          </h1>
          <p className="mt-1 text-sm text-[#6c5260]">
            Masuk untuk melanjutkan Teman Langkah dan catatan tadabburmu.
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
              htmlFor="email"
              className="block text-sm font-medium text-[#2b1722] mb-1.5"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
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
              autoComplete="current-password"
              placeholder="••••••••"
              {...register('password')}
              className="input-pill"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-[#be416a]">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3"
          >
            <SignIn size={18} />
            <span>{isSubmitting ? 'Memproses...' : 'Masuk'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6c5260]">
          Belum punya akun?{' '}
          <Link
            to="/register"
            className="font-semibold text-[#be416a] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
