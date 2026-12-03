import {
  ArrowLeft,
  CheckCircle,
  Compass,
  Info,
  MapPin,
  NavigationArrow,
} from '@phosphor-icons/react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSavedShalatLocation } from '../shalat/shalatApi';
import {
  INDONESIA_CITIES,
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  findCityByShalatLocation,
  getCardinalDirectionId,
} from './kiblatUtils';

interface DeviceOrientationEventWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}

interface DeviceOrientationEventConstructorWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

export function KiblatPage() {
  const initialCity = useMemo(
    () => findCityByShalatLocation(getSavedShalatLocation().kabkota),
    [],
  );

  const [selectedCityName, setSelectedCityName] = useState(initialCity.name);
  const [coords, setCoords] = useState<{
    lat: number;
    lng: number;
    label: string;
  }>({
    lat: initialCity.lat,
    lng: initialCity.lng,
    label: `${initialCity.name}, ${initialCity.province}`,
  });

  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  const [compassActive, setCompassActive] = useState(false);
  const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
  const [compassMessage, setCompassMessage] = useState<string | null>(null);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.lat, coords.lng),
    [coords.lat, coords.lng],
  );

  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(coords.lat, coords.lng),
    [coords.lat, coords.lng],
  );

  const cardinalDir = useMemo(
    () => getCardinalDirectionId(qiblaBearing),
    [qiblaBearing],
  );

  useEffect(() => {
    if (!compassActive) return;

    let receivedReading = false;
    const timeoutId = window.setTimeout(() => {
      if (!receivedReading) {
        setCompassMessage(
          'Sensor kompas tidak terdeteksi di perangkat ini. Gunakan sudut arah di atas sebagai acuan dari arah Utara.',
        );
      }
    }, 2000);

    const handleOrientation = (event: Event) => {
      const e = event as DeviceOrientationEventWithWebkit;
      let heading: number | null = null;

      if (typeof e.webkitCompassHeading === 'number') {
        heading = e.webkitCompassHeading;
      } else if (typeof e.alpha === 'number') {
        heading = (360 - e.alpha) % 360;
      }

      if (heading !== null && !Number.isNaN(heading)) {
        receivedReading = true;
        setCompassMessage(null);
        setDeviceHeading(Math.round(heading));
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener(
        'deviceorientationabsolute',
        handleOrientation,
        true,
      );
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [compassActive]);

  const handleEnableCompass = async () => {
    if (compassActive) {
      setCompassActive(false);
      setDeviceHeading(null);
      setCompassMessage(null);
      return;
    }

    setCompassMessage(null);

    const DeviceOrient =
      window.DeviceOrientationEvent as unknown as DeviceOrientationEventConstructorWithPermission;

    if (DeviceOrient && typeof DeviceOrient.requestPermission === 'function') {
      try {
        const res = await DeviceOrient.requestPermission();
        if (res !== 'granted') {
          setCompassMessage(
            'Izin sensor kompas ditolak. Anda tetap dapat menggunakan sudut arah kiblat di atas.',
          );
          return;
        }
      } catch {
        setCompassMessage(
          'Gagal meminta izin sensor kompas pada perangkat ini.',
        );
        return;
      }
    }

    setCompassActive(true);
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGeoError('Browser Anda belum mendukung fitur lokasi GPS.');
      return;
    }

    setGeoLoading(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setSelectedCityName('');
        setCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `Lokasi GPS (${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)})`,
        });
      },
      (err) => {
        setGeoLoading(false);
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? 'Izin lokasi ditolak. Silakan pilih kota secara manual.'
            : 'Tidak dapat mengambil lokasi GPS saat ini.',
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleCityChange = (cityName: string) => {
    const city = INDONESIA_CITIES.find((c) => c.name === cityName);
    if (!city) return;
    setSelectedCityName(city.name);
    setGeoError(null);
    setCoords({
      lat: city.lat,
      lng: city.lng,
      label: `${city.name}, ${city.province}`,
    });
  };

  // Angle calculations for SVG dial
  const dialRotation =
    compassActive && deviceHeading !== null ? -deviceHeading : 0;
  const needleRotation =
    compassActive && deviceHeading !== null
      ? (qiblaBearing - deviceHeading + 360) % 360
      : qiblaBearing;

  // Check if user is facing Qibla within +/- 5 degrees
  const angleDiff =
    compassActive && deviceHeading !== null
      ? Math.min(
          Math.abs(qiblaBearing - deviceHeading),
          360 - Math.abs(qiblaBearing - deviceHeading),
        )
      : null;
  const isAligned = angleDiff !== null && angleDiff <= 5;

  return (
    <div className="container-xl max-w-4xl py-6 sm:py-10 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          to="/teman-langkah"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 hover:underline"
        >
          <ArrowLeft size={16} />
          <span>Kembali ke Teman Langkah</span>
        </Link>
      </div>

      {/* Header */}
      <section className="card-soft">
        <span className="section-label">Utilitas Ibadah</span>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-surface-700">
          Penentu Arah Kiblat
        </h1>
        <p className="mt-1.5 text-sm text-surface-600 max-w-2xl">
          Arahkan kiblat dengan akurat berdasarkan koordinat GPS atau kota
          tempat tinggalmu. Aktifkan kompas langsung saat membuka dari ponsel.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left: Compass Dial */}
        <section className="lg:col-span-7 card flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {isAligned ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-300 bg-sage-50 px-3.5 py-1 text-xs font-semibold text-sage-700">
                <CheckCircle size={15} weight="fill" />
                <span>Tepat Menghadap Kiblat</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50 px-3.5 py-1 text-xs font-semibold text-primary-700 tabular-nums">
                <Compass size={15} weight="fill" />
                <span>
                  {qiblaBearing}° {cardinalDir}
                </span>
              </span>
            )}
          </div>

          {/* SVG Compass */}
          <div className="relative my-6 w-64 h-64 sm:w-72 sm:h-72">
            <svg
              viewBox="0 0 260 260"
              className="w-full h-full overflow-visible"
              role="img"
              aria-label={`Kompas arah kiblat ${qiblaBearing} derajat ${cardinalDir}`}
            >
              {/* Outer Ring */}
              <circle
                cx="130"
                cy="130"
                r="118"
                fill="#faf6f4"
                stroke="#ebd9e0"
                strokeWidth="2"
              />
              <circle
                cx="130"
                cy="130"
                r="92"
                fill="#ffffff"
                stroke="#ebd9e0"
                strokeWidth="1"
              />

              {/* Rotating Cardinal Dial (rotates with deviceHeading) */}
              <g
                style={{
                  transform: `rotate(${dialRotation}deg)`,
                  transformOrigin: '130px 130px',
                  transition: 'transform 180ms ease-out',
                }}
              >
                {Array.from({ length: 24 }).map((_, i) => {
                  const angle = i * 15;
                  const isMajor = i % 6 === 0;
                  return (
                    <line
                      key={angle}
                      x1="130"
                      y1={isMajor ? 16 : 20}
                      x2="130"
                      y2="26"
                      stroke={isMajor ? '#be416a' : '#d8bcc7'}
                      strokeWidth={isMajor ? 2 : 1.2}
                      transform={`rotate(${angle} 130 130)`}
                    />
                  );
                })}

                <text
                  x="130"
                  y="44"
                  textAnchor="middle"
                  className="fill-primary-600 text-[13px] font-bold"
                >
                  U
                </text>
                <text
                  x="218"
                  y="134"
                  textAnchor="middle"
                  className="fill-surface-600 text-[12px] font-semibold"
                >
                  T
                </text>
                <text
                  x="130"
                  y="224"
                  textAnchor="middle"
                  className="fill-surface-600 text-[12px] font-semibold"
                >
                  S
                </text>
                <text
                  x="42"
                  y="134"
                  textAnchor="middle"
                  className="fill-surface-600 text-[12px] font-semibold"
                >
                  B
                </text>
              </g>

              {/* Qibla Needle */}
              <g
                style={{
                  transform: `rotate(${needleRotation}deg)`,
                  transformOrigin: '130px 130px',
                  transition: 'transform 180ms ease-out',
                }}
              >
                {/* Needle shaft pointing to Kaaba */}
                <polygon
                  points="130,32 138,130 122,130"
                  fill={isAligned ? '#5c8262' : '#be416a'}
                />
                {/* Tail */}
                <polygon
                  points="130,194 136,130 124,130"
                  fill="#ebd9e0"
                />
                {/* Kaaba Icon Box near tip */}
                <rect
                  x="121"
                  y="44"
                  width="18"
                  height="18"
                  rx="4"
                  fill="#2b1722"
                  stroke="#f0cc76"
                  strokeWidth="1.5"
                />
                <line
                  x1="122"
                  y1="50"
                  x2="138"
                  y2="50"
                  stroke="#e9b44c"
                  strokeWidth="2"
                />
              </g>

              {/* Center Pivot */}
              <circle
                cx="130"
                cy="130"
                r="8"
                fill="#ffffff"
                stroke="#be416a"
                strokeWidth="3"
              />
            </svg>
          </div>

          <div className="space-y-2 w-full max-w-xs">
            <button
              type="button"
              onClick={() => void handleEnableCompass()}
              className={
                compassActive ? 'btn-outline w-full text-xs' : 'btn-primary w-full text-xs'
              }
            >
              <Compass size={16} weight="fill" />
              <span>
                {compassActive
                  ? 'Matikan Kompas Langsung'
                  : 'Aktifkan Kompas Langsung'}
              </span>
            </button>

            {compassActive && deviceHeading !== null && (
              <p className="text-xs text-surface-600 tabular-nums">
                Arah ponsel saat ini: <strong>{deviceHeading}°</strong> · Target Kiblat:{' '}
                <strong>{qiblaBearing}°</strong>
              </p>
            )}

            {compassMessage && (
              <p className="rounded-xl border border-accent-200 bg-accent-50 px-3 py-2 text-xs text-surface-700">
                {compassMessage}
              </p>
            )}
          </div>
        </section>

        {/* Right: Location Controls & Tips */}
        <div className="lg:col-span-5 space-y-4">
          <section className="card space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary-500">
                Lokasi Saat Ini
              </p>
              <div className="mt-1.5 flex items-start gap-2">
                <MapPin
                  size={17}
                  weight="fill"
                  className="text-primary-500 shrink-0 mt-0.5"
                />
                <div>
                  <p className="text-sm font-semibold text-surface-700">
                    {coords.label}
                  </p>
                  <p className="text-xs text-surface-600 tabular-nums">
                    Jarak ke Ka&apos;bah: ~{distanceKm.toLocaleString('id-ID')} km
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={geoLoading}
              onClick={handleUseGps}
              className="btn-outline w-full text-xs"
            >
              <NavigationArrow size={15} weight="fill" />
              <span>
                {geoLoading ? 'Mendeteksi GPS...' : 'Gunakan Lokasi GPS Perangkat'}
              </span>
            </button>

            {geoError && (
              <p className="text-xs font-medium text-primary-700">{geoError}</p>
            )}

            <div>
              <label
                htmlFor="city-select"
                className="block text-xs font-semibold text-surface-600 mb-1.5"
              >
                Atau Pilih Kota di Indonesia
              </label>
              <select
                id="city-select"
                value={selectedCityName}
                onChange={(e) => handleCityChange(e.target.value)}
                className="input-field text-sm"
              >
                <option value="" disabled>
                  -- Pilih Kota --
                </option>
                {INDONESIA_CITIES.map((city) => (
                  <option key={city.name} value={city.name}>
                    {city.name} ({city.province})
                  </option>
                ))}
              </select>
            </div>
          </section>

          <section className="card-soft !p-4 sm:!p-5 space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-surface-700">
              <Info size={16} weight="fill" className="text-primary-500" />
              <span>Tips Akurasi Kompas HP</span>
            </div>
            <ul className="space-y-1.5 text-xs text-surface-600 list-disc pl-4">
              <li>Pegang ponsel mendatar sejajar lantai saat mengaktifkan kompas.</li>
              <li>Jauhkan dari benda logam atau casing bermagnet.</li>
              <li>
                Jika arah kurang stabil, gerakkan ponsel membentuk pola angka 8
                untuk kalibrasi sensor.
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
