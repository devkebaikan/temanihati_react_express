export interface CityCoord {
  name: string;
  province: string;
  lat: number;
  lng: number;
}

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/**
 * Calculate Qibla bearing (clockwise from True North, 0..360 deg)
 * using spherical trigonometry great-circle formula.
 */
export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_LAT);
  const deltaLambda = toRad(KAABA_LNG - lng);

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  return Math.round(bearing * 10) / 10;
}

/**
 * Calculate great-circle distance from given coordinates to the Kaaba in km.
 */
export function calculateDistanceToKaabaKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRad(KAABA_LAT - lat);
  const dLng = toRad(KAABA_LNG - lng);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function getCardinalDirectionId(deg: number): string {
  const dirs = [
    'Utara',
    'Timur Laut',
    'Timur',
    'Tenggara',
    'Selatan',
    'Barat Daya',
    'Barat',
    'Barat Laut',
  ];
  const idx = Math.round(((deg % 360) / 45)) % 8;
  return dirs[idx];
}

export const INDONESIA_CITIES: CityCoord[] = [
  { name: 'Kota Jakarta', province: 'DKI Jakarta', lat: -6.2088, lng: 106.8456 },
  { name: 'Kota Bandung', province: 'Jawa Barat', lat: -6.9175, lng: 107.6191 },
  { name: 'Kota Bekasi', province: 'Jawa Barat', lat: -6.2383, lng: 106.9756 },
  { name: 'Kota Bogor', province: 'Jawa Barat', lat: -6.5971, lng: 106.806 },
  { name: 'Kota Depok', province: 'Jawa Barat', lat: -6.4025, lng: 106.7942 },
  { name: 'Kota Tangerang', province: 'Banten', lat: -6.1783, lng: 106.6319 },
  { name: 'Kota Serang', province: 'Banten', lat: -6.12, lng: 106.1503 },
  { name: 'Kota Semarang', province: 'Jawa Tengah', lat: -6.9667, lng: 110.4167 },
  { name: 'Kota Surakarta', province: 'Jawa Tengah', lat: -7.5755, lng: 110.8243 },
  { name: 'Kota Yogyakarta', province: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695 },
  { name: 'Kota Surabaya', province: 'Jawa Timur', lat: -7.2575, lng: 112.7521 },
  { name: 'Kota Malang', province: 'Jawa Timur', lat: -7.9666, lng: 112.6326 },
  { name: 'Kota Banda Aceh', province: 'Aceh', lat: 5.5483, lng: 95.3238 },
  { name: 'Kota Medan', province: 'Sumatera Utara', lat: 3.5952, lng: 98.6722 },
  { name: 'Kota Padang', province: 'Sumatera Barat', lat: -0.9471, lng: 100.4172 },
  { name: 'Kota Pekanbaru', province: 'Riau', lat: 0.5071, lng: 101.4478 },
  { name: 'Kota Batam', province: 'Kepulauan Riau', lat: 1.0456, lng: 104.0305 },
  { name: 'Kota Jambi', province: 'Jambi', lat: -1.6101, lng: 103.6131 },
  { name: 'Kota Palembang', province: 'Sumatera Selatan', lat: -2.9761, lng: 104.7754 },
  { name: 'Kota Bandar Lampung', province: 'Lampung', lat: -5.3971, lng: 105.2668 },
  { name: 'Kota Denpasar', province: 'Bali', lat: -8.6705, lng: 115.2126 },
  { name: 'Kota Mataram', province: 'Nusa Tenggara Barat', lat: -8.5833, lng: 116.1167 },
  { name: 'Kota Kupang', province: 'Nusa Tenggara Timur', lat: -10.1772, lng: 123.607 },
  { name: 'Kota Pontianak', province: 'Kalimantan Barat', lat: -0.0263, lng: 109.3425 },
  { name: 'Kota Banjarmasin', province: 'Kalimantan Selatan', lat: -3.3194, lng: 114.5908 },
  { name: 'Kota Balikpapan', province: 'Kalimantan Timur', lat: -1.2379, lng: 116.8529 },
  { name: 'Kota Samarinda', province: 'Kalimantan Timur', lat: -0.5022, lng: 117.1536 },
  { name: 'Kota Makassar', province: 'Sulawesi Selatan', lat: -5.1477, lng: 119.4327 },
  { name: 'Kota Manado', province: 'Sulawesi Utara', lat: 1.4748, lng: 124.8421 },
  { name: 'Kota Palu', province: 'Sulawesi Tengah', lat: -0.8917, lng: 119.8707 },
  { name: 'Kota Kendari', province: 'Sulawesi Tenggara', lat: -3.9985, lng: 122.5129 },
  { name: 'Kota Ambon', province: 'Maluku', lat: -3.6954, lng: 128.1814 },
  { name: 'Kota Jayapura', province: 'Papua', lat: -2.5916, lng: 140.669 },
];

export function findCityByShalatLocation(kabkota: string): CityCoord {
  const normalized = kabkota.trim().toLowerCase();
  const match = INDONESIA_CITIES.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      normalized.includes(c.name.replace(/^kota\s+/i, '').toLowerCase()),
  );
  return match ?? INDONESIA_CITIES[0];
}
