import { Sparkle } from '@phosphor-icons/react';
import { Link } from 'react-router-dom';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="card text-center">
        <span className="feature-icon mx-auto">
          <Sparkle size={24} />
        </span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-[#2b1722]">
          {title}
        </h1>
        <p className="mt-2 text-sm text-[#6c5260]">{description}</p>
        <div className="mt-6">
          <Link to="/" className="btn-outline text-xs px-5 py-2">
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
