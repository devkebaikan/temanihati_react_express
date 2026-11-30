import { Sparkle } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-4xl border border-rose-100 bg-white p-8 text-center shadow-card">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-50 text-rose-600">
          <Sparkle size={24} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-[#2b1722]">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#6c5260]">{description}</p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center rounded-full border border-rose-200 px-5 py-2 text-sm font-medium text-rose-800 hover:bg-rose-50"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
