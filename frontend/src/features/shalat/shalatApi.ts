export interface ShalatLocation {
  provinsi: string;
  kabkota: string;
}

export interface ShalatDayItem {
  tanggal: number;
  tanggal_lengkap: string;
  hari: string;
  imsak: string;
  subuh: string;
  terbit: string;
  dhuha: string;
  dzuhur: string;
  ashar: string;
  maghrib: string;
  isya: string;
}

export interface ShalatScheduleData {
  provinsi: string;
  kabkota: string;
  bulan: number;
  tahun: number;
  bulan_nama: string;
  jadwal: ShalatDayItem[];
}

const EQURAN_SHALAT_BASE = 'https://equran.id/api/v2/shalat';
const LOCATION_STORAGE_KEY = 'temanihati_shalat_location';

export const DEFAULT_SHALAT_LOCATION: ShalatLocation = {
  provinsi: 'DKI Jakarta',
  kabkota: 'Kota Jakarta',
};

export function getSavedShalatLocation(): ShalatLocation {
  try {
    const raw = localStorage.getItem(LOCATION_STORAGE_KEY);
    if (!raw) return DEFAULT_SHALAT_LOCATION;
    const parsed = JSON.parse(raw) as Partial<ShalatLocation>;
    if (parsed.provinsi && parsed.kabkota) {
      return { provinsi: parsed.provinsi, kabkota: parsed.kabkota };
    }
    return DEFAULT_SHALAT_LOCATION;
  } catch {
    return DEFAULT_SHALAT_LOCATION;
  }
}

export function saveShalatLocation(loc: ShalatLocation): void {
  try {
    localStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify(loc));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchShalatProvinces(): Promise<string[]> {
  const res = await fetch(`${EQURAN_SHALAT_BASE}/provinsi`);
  if (!res.ok) {
    throw new Error('Gagal memuat daftar provinsi');
  }
  const json = (await res.json()) as { data: string[] };
  return json.data ?? [];
}

export async function fetchShalatKabkota(provinsi: string): Promise<string[]> {
  const res = await fetch(`${EQURAN_SHALAT_BASE}/kabkota`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ provinsi }),
  });
  if (!res.ok) {
    throw new Error(`Gagal memuat kabupaten/kota untuk ${provinsi}`);
  }
  const json = (await res.json()) as { data: string[] };
  return json.data ?? [];
}

export async function fetchShalatSchedule(params: {
  provinsi: string;
  kabkota: string;
  bulan: number;
  tahun: number;
}): Promise<ShalatScheduleData> {
  const res = await fetch(EQURAN_SHALAT_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    throw new Error('Gagal memuat jadwal sholat');
  }
  const json = (await res.json()) as { data: ShalatScheduleData };
  return json.data;
}

const PROVINCE_ALIASES: Record<string, string> = {
  'daerah khusus ibukota jakarta': 'DKI Jakarta',
  jakarta: 'DKI Jakarta',
  'daerah istimewa yogyakarta': 'D.I. Yogyakarta',
  yogyakarta: 'D.I. Yogyakarta',
  'west java': 'Jawa Barat',
  'central java': 'Jawa Tengah',
  'east java': 'Jawa Timur',
  'north sumatra': 'Sumatera Utara',
  'west sumatra': 'Sumatera Barat',
  'south sumatra': 'Sumatera Selatan',
  'bangka belitung islands': 'Kepulauan Bangka Belitung',
  'riau islands': 'Kepulauan Riau',
  'west kalimantan': 'Kalimantan Barat',
  'central kalimantan': 'Kalimantan Tengah',
  'south kalimantan': 'Kalimantan Selatan',
  'east kalimantan': 'Kalimantan Timur',
  'north kalimantan': 'Kalimantan Utara',
  'north sulawesi': 'Sulawesi Utara',
  'central sulawesi': 'Sulawesi Tengah',
  'south sulawesi': 'Sulawesi Selatan',
  'southeast sulawesi': 'Sulawesi Tenggara',
  'west sulawesi': 'Sulawesi Barat',
  'west nusa tenggara': 'Nusa Tenggara Barat',
  'east nusa tenggara': 'Nusa Tenggara Timur',
  'north maluku': 'Maluku Utara',
  'west papua': 'Papua Barat',
};

function normalizeRegionName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\b(kota|kabupaten|kab\.?|administrasi|provinsi)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function matchLocationFromCoordinates(
  lat: number,
  lon: number,
  provinces: string[],
): Promise<ShalatLocation> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
    lat,
  )}&lon=${encodeURIComponent(lon)}&accept-language=id`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error('Gagal menerjemahkan koordinat lokasi.');
  }

  const json = (await res.json()) as {
    address?: {
      state?: string;
      region?: string;
      city?: string;
      town?: string;
      county?: string;
      municipality?: string;
      city_district?: string;
    };
  };

  const addr = json.address;
  if (!addr) {
    throw new Error('Alamat tidak ditemukan dari koordinat perangkat.');
  }

  const rawState = (addr.state || addr.region || '').trim();
  const aliasMatch = PROVINCE_ALIASES[rawState.toLowerCase()];
  const matchedProvinsi =
    (aliasMatch && provinces.includes(aliasMatch) ? aliasMatch : undefined) ??
    provinces.find(
      (p) =>
        p.toLowerCase() === rawState.toLowerCase() ||
        rawState.toLowerCase().includes(p.toLowerCase()) ||
        p.toLowerCase().includes(rawState.toLowerCase()),
    );

  if (!matchedProvinsi) {
    throw new Error(
      `Lokasi terdeteksi di "${rawState || 'luar jangkauan'}", silakan pilih provinsi secara manual.`,
    );
  }

  const kabkotaList = await fetchKabkotaSafe(matchedProvinsi);
  if (kabkotaList.length === 0) {
    throw new Error(`Daftar kota untuk ${matchedProvinsi} tidak tersedia.`);
  }

  const candidates = [
    addr.city,
    addr.town,
    addr.county,
    addr.municipality,
    addr.city_district,
  ]
    .filter((v): v is string => Boolean(v))
    .map(normalizeRegionName);

  const matchedKabkota =
    kabkotaList.find((k) => {
      const normK = normalizeRegionName(k);
      return candidates.some(
        (c) => c === normK || c.includes(normK) || normK.includes(c),
      );
    }) ?? kabkotaList[0];

  return { provinsi: matchedProvinsi, kabkota: matchedKabkota };
}

async function fetchKabkotaSafe(provinsi: string): Promise<string[]> {
  try {
    return await fetchShalatKabkota(provinsi);
  } catch {
    return [];
  }
}
