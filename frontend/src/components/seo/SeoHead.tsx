import { useEffect } from 'react';

interface SeoHeadProps {
  title: string;
  description?: string;
  image?: string | null;
  type?: 'website' | 'article';
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | null;
}

const DEFAULT_TITLE = 'Temani Hati | Komunitas muslimah untuk bertumbuh, berdaya, dan berkarya dalam nilai-nilai Islam.';
const DEFAULT_DESC =
  "Temani Hati — Ruang teduh bersama Al-Qur'an, Doa & Dzikir, Teman Langkah, Kelas Pembinaan, dan Kegiatan Muslimah.";

function upsertMeta(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string,
) {
  let el = document.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`,
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SeoHead({
  title,
  description = DEFAULT_DESC,
  image,
  type = 'website',
  noIndex = false,
  jsonLd = null,
}: SeoHeadProps) {
  useEffect(() => {
    const fullTitle = title.includes('Temani Hati')
      ? title
      : `${title} | Temani Hati`;
    document.title = fullTitle;

    const currentUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : '';

    const resolvedImage =
      image ||
      (typeof window !== 'undefined'
        ? `${window.location.origin}/logo.webp`
        : '/logo.webp');

    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      noIndex ? 'noindex, nofollow' : 'index, follow',
    );
    if (currentUrl) {
      upsertCanonical(currentUrl);
      upsertMeta('property', 'og:url', currentUrl);
    }

    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:site_name', 'Temani Hati');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', resolvedImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedImage);

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-seo-jsonld="true"]',
    );
    if (jsonLd) {
      const script = existingScript ?? document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'true');
      script.textContent = JSON.stringify(jsonLd);
      if (!existingScript) {
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }

    return () => {
      document.title = DEFAULT_TITLE;
    };
  }, [title, description, image, type, noIndex, jsonLd]);

  return null;
}
