import {
  Bell,
  BellRinging,
  Clock,
  Compass,
  MapPin,
  NavigationArrow,
  X,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getLocalDateString } from '../../lib/date';
import {
  fetchShalatKabkota,
  fetchShalatProvinces,
  fetchShalatSchedule,
  getSavedShalatLocation,
  matchLocationFromCoordinates,
  saveShalatLocation,
  type ShalatDayItem,
  type ShalatLocation,
} from './shalatApi';

const REMINDER_STORAGE_KEY = 'temanihati_shalat_reminder';

interface ReminderConfig {
  enabled: boolean;
  minutesBefore: 0 | 5 | 10;
}

function getSavedReminder(): ReminderConfig {
  try {
    const raw = localStorage.getItem(REMINDER_STORAGE_KEY);
    if (!raw) return { enabled: false, minutesBefore: 5 };
    const parsed = JSON.parse(raw) as Partial<ReminderConfig>;
    return {
      enabled: Boolean(parsed.enabled),
      minutesBefore:
        parsed.minutesBefore === 0 ||
        parsed.minutesBefore === 5 ||
        parsed.minutesBefore === 10
          ? parsed.minutesBefore
          : 5,
    };
  } catch {
    return { enabled: false, minutesBefore: 5 };
  }
}

function saveReminder(cfg: ReminderConfig) {
  try {
    localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage error
  }
}

const MAIN_PRAYERS: Array<{
  key: keyof Pick<
    ShalatDayItem,
    'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya'
  >;
  label: string;
}> = [
  { key: 'subuh', label: 'Subuh' },
  { key: 'dzuhur', label: 'Dzuhur' },
  { key: 'ashar', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isya', label: 'Isya' },
];

function parseTimeToSeconds(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 3600 + (m || 0) * 60;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

function playSoftChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  } catch {
    // Ignore audio errors
  }
}

export function ShalatWidget() {
  const [location, setLocation] = useState<ShalatLocation>(() =>
    getSavedShalatLocation(),
  );
  const [selectedProvinsi, setSelectedProvinsi] = useState(location.provinsi);
  const [showLocationPanel, setShowLocationPanel] = useState(false);
  const [showConsentBox, setShowConsentBox] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoMessage, setGeoMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [reminder, setReminder] = useState<ReminderConfig>(() =>
    getSavedReminder(),
  );
  const [activeAlert, setActiveAlert] = useState<string | null>(null);
  const firedKeysRef = useRef<Set<string>>(new Set());

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const todayStr = getLocalDateString(now);
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const { data: provinces = [] } = useQuery({
    queryKey: ['shalat', 'provinces'],
    queryFn: fetchShalatProvinces,
    staleTime: 1000 * 60 * 60 * 24,
    enabled: showLocationPanel,
  });

  const { data: kabkotaList = [], isLoading: loadingKabkota } = useQuery({
    queryKey: ['shalat', 'kabkota', selectedProvinsi],
    queryFn: () => fetchShalatKabkota(selectedProvinsi),
    enabled: showLocationPanel && Boolean(selectedProvinsi),
    staleTime: 1000 * 60 * 60 * 24,
  });

  const { data: schedule, isLoading: loadingSchedule } = useQuery({
    queryKey: [
      'shalat',
      'schedule',
      location.provinsi,
      location.kabkota,
      currentMonth,
      currentYear,
    ],
    queryFn: () =>
      fetchShalatSchedule({
        provinsi: location.provinsi,
        kabkota: location.kabkota,
        bulan: currentMonth,
        tahun: currentYear,
      }),
    staleTime: 1000 * 60 * 60 * 6,
  });

  useEffect(() => {
    if (
      kabkotaList.length > 0 &&
      selectedProvinsi !== location.provinsi &&
      !kabkotaList.includes(location.kabkota)
    ) {
      const nextLoc = {
        provinsi: selectedProvinsi,
        kabkota: kabkotaList[0],
      };
      setLocation(nextLoc);
      saveShalatLocation(nextLoc);
    }
  }, [kabkotaList, selectedProvinsi, location.provinsi, location.kabkota]);

  const todaySchedule = useMemo(() => {
    if (!schedule?.jadwal) return null;
    return (
      schedule.jadwal.find((d) => d.tanggal_lengkap === todayStr) ??
      schedule.jadwal[now.getDate() - 1] ??
      null
    );
  }, [schedule, todayStr, now]);

  const nextPrayer = useMemo(() => {
    if (!todaySchedule) return null;
    const nowSeconds =
      now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    for (const slot of MAIN_PRAYERS) {
      const targetSec = parseTimeToSeconds(todaySchedule[slot.key]);
      if (targetSec > nowSeconds) {
        return {
          key: slot.key,
          label: slot.label,
          time: todaySchedule[slot.key],
          remainingSeconds: targetSec - nowSeconds,
        };
      }
    }

    const subuhSec = parseTimeToSeconds(todaySchedule.subuh) + 86400;
    return {
      key: 'subuh' as const,
      label: 'Subuh (Besok)',
      time: todaySchedule.subuh,
      remainingSeconds: subuhSec - nowSeconds,
    };
  }, [todaySchedule, now]);

  // Prayer reminder checker
  useEffect(() => {
    if (!reminder.enabled || !todaySchedule) return;

    const nowSeconds =
      now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const leadSec = reminder.minutesBefore * 60;

    for (const slot of MAIN_PRAYERS) {
      const prayerSec = parseTimeToSeconds(todaySchedule[slot.key]);
      const triggerSec = prayerSec - leadSec;
      const fireKey = `${todayStr}_${slot.key}_${reminder.minutesBefore}`;

      if (
        nowSeconds >= triggerSec &&
        nowSeconds < triggerSec + 59 &&
        !firedKeysRef.current.has(fireKey)
      ) {
        firedKeysRef.current.add(fireKey);
        const msg =
          reminder.minutesBefore === 0
            ? `Waktu sholat ${slot.label} (${todaySchedule[slot.key]}) telah tiba untuk wilayah ${location.kabkota}.`
            : `${reminder.minutesBefore} menit lagi menuju waktu ${slot.label} (${todaySchedule[slot.key]}).`;

        setActiveAlert(msg);
        playSoftChime();

        if (
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          new Notification(`Pengingat Sholat · ${slot.label}`, {
            body: msg,
            icon: '/image/th2.png',
          });
        }
      }
    }
  }, [now, reminder, todaySchedule, todayStr, location.kabkota]);

  const handleToggleReminder = async () => {
    const nextEnabled = !reminder.enabled;
    if (
      nextEnabled &&
      typeof Notification !== 'undefined' &&
      Notification.permission === 'default'
    ) {
      try {
        await Notification.requestPermission();
      } catch {
        // Fallback to in-app banner & chime
      }
    }
    const next = { ...reminder, enabled: nextEnabled };
    setReminder(next);
    saveReminder(next);
  };

  const handleChangeLeadMinutes = (minutesBefore: 0 | 5 | 10) => {
    const next = { ...reminder, minutesBefore };
    setReminder(next);
    saveReminder(next);
  };

  const handleKabkotaChange = (nextKabkota: string) => {
    const nextLoc = { provinsi: selectedProvinsi, kabkota: nextKabkota };
    setLocation(nextLoc);
    saveShalatLocation(nextLoc);
    setGeoMessage(null);
  };

  const handleRequestGeolocation = () => {
    if (!navigator.geolocation) {
      setShowConsentBox(false);
      setGeoMessage({
        type: 'error',
        text: 'Browser ini belum mendukung fitur lokasi perangkat.',
      });
      return;
    }

    setGeoLoading(true);
    setGeoMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const provList =
            provinces.length > 0 ? provinces : await fetchShalatProvinces();
          const detected = await matchLocationFromCoordinates(
            pos.coords.latitude,
            pos.coords.longitude,
            provList,
          );
          setSelectedProvinsi(detected.provinsi);
          setLocation(detected);
          saveShalatLocation(detected);
          setShowConsentBox(false);
          setGeoMessage({
            type: 'success',
            text: `Lokasi terdeteksi: ${detected.kabkota}, ${detected.provinsi}.`,
          });
        } catch (err) {
          setGeoMessage({
            type: 'error',
            text:
              err instanceof Error
                ? err.message
                : 'Gagal mencocokkan lokasi perangkat.',
          });
        } finally {
          setGeoLoading(false);
        }
      },
      (err) => {
        setGeoLoading(false);
        setShowConsentBox(false);
        setGeoMessage({
          type: 'error',
          text:
            err.code === err.PERMISSION_DENIED
              ? 'Izin lokasi ditolak. Silakan pilih Provinsi & Kota secara manual.'
              : 'Tidak dapat mengambil lokasi perangkat saat ini.',
        });
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  };

  return (
    <section className="rounded-3xl border border-[#ebd9e0] bg-white p-5 sm:p-6 shadow-card space-y-4">
      {activeAlert && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#be416a]/30 bg-[#fdf4f7] px-4 py-3 text-xs sm:text-sm font-medium text-[#982d50]">
          <div className="flex items-center gap-2">
            <BellRinging size={18} weight="fill" className="text-[#be416a] shrink-0" />
            <span>{activeAlert}</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveAlert(null)}
            className="text-[#982d50] hover:text-[#2b1722]"
            aria-label="Tutup pengingat"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#be416a]">
              <Clock size={14} weight="fill" />
              <span>Jadwal Sholat</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#faf6f4] border border-[#ebd9e0] px-2.5 py-0.5 text-[11px] font-medium text-[#6c5260]">
              <MapPin size={12} weight="fill" className="text-[#be416a]" />
              {location.kabkota}
            </span>
          </div>
          {nextPrayer && (
            <p className="mt-1 text-sm text-[#2b1722]">
              Menuju <strong className="text-[#be416a]">{nextPrayer.label}</strong>{' '}
              ({nextPrayer.time}) ·{' '}
              <span className="font-semibold tabular-nums text-[#be416a]">
                {formatCountdown(nextPrayer.remainingSeconds)}
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowLocationPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ebd9e0] bg-[#faf6f4] px-3 py-1.5 text-xs font-semibold text-[#6c5260] hover:border-[#be416a] hover:text-[#be416a]"
          >
            <MapPin size={14} />
            <span>Ubah Lokasi</span>
          </button>

          <button
            type="button"
            onClick={() => void handleToggleReminder()}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              reminder.enabled
                ? 'border-[#be416a] bg-[#be416a] text-white'
                : 'border-[#ebd9e0] bg-white text-[#6c5260] hover:border-[#be416a] hover:text-[#be416a]'
            }`}
          >
            {reminder.enabled ? (
              <BellRinging size={14} weight="fill" />
            ) : (
              <Bell size={14} />
            )}
            <span>{reminder.enabled ? 'Pengingat Aktif' : 'Aktifkan Pengingat'}</span>
          </button>

          {reminder.enabled && (
            <select
              aria-label="Waktu pengingat sebelum adzan"
              value={reminder.minutesBefore}
              onChange={(e) =>
                handleChangeLeadMinutes(Number(e.target.value) as 0 | 5 | 10)
              }
              className="rounded-full border border-[#ebd9e0] bg-[#faf6f4] px-2.5 py-1.5 text-[11px] font-semibold text-[#2b1722]"
            >
              <option value={0}>Tepat waktu</option>
              <option value={5}>5 mnt sebelum</option>
              <option value={10}>10 mnt sebelum</option>
            </select>
          )}
        </div>
      </div>

      {/* Collapsible Location Selector */}
      {showLocationPanel && (
        <div className="rounded-2xl border border-[#ebd9e0] bg-[#faf6f4] p-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-[#6c5260] mb-1">
                Provinsi
              </label>
              <select
                value={selectedProvinsi}
                onChange={(e) => {
                  setSelectedProvinsi(e.target.value);
                  setGeoMessage(null);
                }}
                className="input-field !py-2 text-xs"
              >
                {provinces.length === 0 ? (
                  <option value={selectedProvinsi}>{selectedProvinsi}</option>
                ) : (
                  provinces.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[11px] font-semibold text-[#6c5260] mb-1">
                Kabupaten / Kota
              </label>
              <select
                value={location.kabkota}
                disabled={loadingKabkota}
                onChange={(e) => handleKabkotaChange(e.target.value)}
                className="input-field !py-2 text-xs"
              >
                {kabkotaList.length === 0 ? (
                  <option value={location.kabkota}>{location.kabkota}</option>
                ) : (
                  kabkotaList.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="sm:col-span-4">
              <button
                type="button"
                onClick={() => setShowConsentBox((v) => !v)}
                className="btn-outline w-full justify-center text-xs py-2"
              >
                <NavigationArrow size={14} weight="fill" />
                <span>Lokasi Perangkat</span>
              </button>
            </div>
          </div>

          {showConsentBox && (
            <div className="rounded-xl border border-[#ebd9e0] bg-white p-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2 text-[11px] text-[#6c5260]">
                <Compass
                  size={16}
                  weight="fill"
                  className="text-[#be416a] shrink-0 mt-0.5"
                />
                <p>
                  Izinkan browser mengakses lokasi perangkat untuk mencocokkan
                  kota jadwal sholat secara otomatis?
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowConsentBox(false)}
                  className="btn-outline text-[11px] px-3 py-1.5"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={geoLoading}
                  onClick={handleRequestGeolocation}
                  className="btn-primary text-[11px] px-3.5 py-1.5"
                >
                  {geoLoading ? 'Mendeteksi...' : 'Izinkan'}
                </button>
              </div>
            </div>
          )}

          {geoMessage && (
            <p
              className={`text-xs font-medium ${
                geoMessage.type === 'success'
                  ? 'text-emerald-700'
                  : 'text-[#982d50]'
              }`}
            >
              {geoMessage.text}
            </p>
          )}
        </div>
      )}

      {/* 5 Main Prayer Times Strip */}
      {loadingSchedule || !todaySchedule ? (
        <div className="grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl bg-[#faf6f4]"
            />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {MAIN_PRAYERS.map((slot) => {
              const isNext = nextPrayer?.key === slot.key;
              return (
                <div
                  key={slot.key}
                  className={`rounded-2xl border px-3 py-2.5 text-center transition-colors ${
                    isNext
                      ? 'border-[#be416a] bg-[#be416a] text-white shadow-sm'
                      : 'border-[#ebd9e0] bg-[#faf6f4] text-[#2b1722]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-medium ${
                      isNext ? 'text-white/90' : 'text-[#6c5260]'
                    }`}
                  >
                    {slot.label}
                  </p>
                  <p className="mt-0.5 font-display text-lg font-semibold tabular-nums">
                    {todaySchedule[slot.key]}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6c5260] pt-1">
            <span>
              Imsak <strong className="text-[#2b1722]">{todaySchedule.imsak}</strong> ·
              Terbit <strong className="text-[#2b1722]">{todaySchedule.terbit}</strong> ·
              Dhuha <strong className="text-[#2b1722]">{todaySchedule.dhuha}</strong>
            </span>
            <span>{schedule?.kabkota}, {schedule?.provinsi}</span>
          </div>
        </>
      )}
    </section>
  );
}
