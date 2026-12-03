import {
  Bell,
  BellRinging,
  CaretDown,
  Compass,
  MapPin,
  NavigationArrow,
  X,
} from '@phosphor-icons/react';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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

function formatCountdownHuman(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  if (h > 0) return `${h} jam ${m} menit lagi`;
  if (m > 0) return `${m} menit lagi`;
  return 'Sebentar lagi';
}

type TimePeriod = 'pagi' | 'siang' | 'sore' | 'malam';

interface TimeTheme {
  period: TimePeriod;
  label: string;
  background: string;
  borderClass: string;
  isLightSky: boolean;
  textPrimary: string;
  textMuted: string;
  pillClass: string;
  activeBtnClass: string;
  dividerClass: string;
  slotBaseClass: string;
  slotMutedClass: string;
  slotActiveClass: string;
  slotActiveMutedClass: string;
  skeletonClass: string;
}

function getTimeOfDayTheme(hour: number): TimeTheme {
  if (hour >= 5 && hour < 10) {
    return {
      period: 'pagi',
      label: 'Pagi',
      background: 'linear-gradient(135deg, #FEF3C7 0%, #FBBF24 55%, #F59E0B 100%)',
      borderClass: 'border-[#F59E0B]/45',
      isLightSky: true,
      textPrimary: 'text-[#451A03]',
      textMuted: 'text-[#78350F]',
      pillClass:
        'border-[#78350F]/20 bg-white/50 text-[#451A03] hover:bg-white/75',
      activeBtnClass:
        'border-[#451A03] bg-[#451A03] text-[#FEF3C7] shadow-sm',
      dividerClass: 'border-[#78350F]/15',
      slotBaseClass: 'border-[#78350F]/15 bg-white/50 text-[#451A03]',
      slotMutedClass: 'text-[#78350F]',
      slotActiveClass: 'border-[#451A03] bg-[#451A03] text-[#FEF3C7] shadow-sm',
      slotActiveMutedClass: 'text-[#FEF3C7]/85',
      skeletonClass: 'bg-[#78350F]/15',
    };
  }

  if (hour >= 10 && hour < 15) {
    return {
      period: 'siang',
      label: 'Siang',
      background: 'linear-gradient(135deg, #E0F2FE 0%, #38BDF8 55%, #0EA5E9 100%)',
      borderClass: 'border-[#0EA5E9]/45',
      isLightSky: true,
      textPrimary: 'text-[#0C4A6E]',
      textMuted: 'text-[#075985]',
      pillClass:
        'border-[#075985]/20 bg-white/55 text-[#0C4A6E] hover:bg-white/80',
      activeBtnClass:
        'border-[#0C4A6E] bg-[#0C4A6E] text-[#E0F2FE] shadow-sm',
      dividerClass: 'border-[#075985]/15',
      slotBaseClass: 'border-[#075985]/15 bg-white/55 text-[#0C4A6E]',
      slotMutedClass: 'text-[#075985]',
      slotActiveClass: 'border-[#0C4A6E] bg-[#0C4A6E] text-[#E0F2FE] shadow-sm',
      slotActiveMutedClass: 'text-[#E0F2FE]/85',
      skeletonClass: 'bg-[#075985]/15',
    };
  }

  if (hour >= 15 && hour < 18) {
    return {
      period: 'sore',
      label: 'Sore',
      background: 'linear-gradient(135deg, #FFEDD5 0%, #FB923C 55%, #F97316 100%)',
      borderClass: 'border-[#F97316]/45',
      isLightSky: true,
      textPrimary: 'text-[#431407]',
      textMuted: 'text-[#7C2D12]',
      pillClass:
        'border-[#7C2D12]/20 bg-white/50 text-[#431407] hover:bg-white/75',
      activeBtnClass:
        'border-[#431407] bg-[#431407] text-[#FFEDD5] shadow-sm',
      dividerClass: 'border-[#7C2D12]/15',
      slotBaseClass: 'border-[#7C2D12]/15 bg-white/50 text-[#431407]',
      slotMutedClass: 'text-[#7C2D12]',
      slotActiveClass: 'border-[#431407] bg-[#431407] text-[#FFEDD5] shadow-sm',
      slotActiveMutedClass: 'text-[#FFEDD5]/85',
      skeletonClass: 'bg-[#7C2D12]/15',
    };
  }

  return {
    period: 'malam',
    label: 'Malam',
    background: 'linear-gradient(135deg, #312E81 0%, #4338CA 55%, #6366F1 100%)',
    borderClass: 'border-[#4338CA]/50',
    isLightSky: false,
    textPrimary: 'text-white',
    textMuted: 'text-[#E0E7FF]',
    pillClass:
      'border-[#E0E7FF]/25 bg-white/15 text-white hover:bg-white/25',
    activeBtnClass:
      'border-white bg-white text-[#312E81] shadow-sm',
    dividerClass: 'border-[#E0E7FF]/20',
    slotBaseClass: 'border-[#E0E7FF]/20 bg-white/15 text-white',
    slotMutedClass: 'text-[#E0E7FF]',
    slotActiveClass: 'border-white bg-white text-[#312E81] shadow-sm',
    slotActiveMutedClass: 'text-[#312E81]/80',
    skeletonClass: 'bg-white/20',
  };
}

function TimeSceneBackdrop({ period }: { period: TimePeriod }) {
  const moonMaskId = useId();

  return (
    <svg
      viewBox="0 0 400 220"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
    >
      {period === 'pagi' && (
        <>
          {/* Soft morning cloud */}
          <path
            d="M238 66 H286 A8 8 0 0 0 286 50 A11 11 0 0 0 266 44 A9 9 0 0 0 250 50 A7 7 0 0 0 238 66 Z"
            fill="#ffffff"
            fillOpacity="0.28"
          />
          {/* Rising sun with rays */}
          <circle cx="332" cy="48" r="30" fill="#ffffff" fillOpacity="0.2" />
          <circle cx="332" cy="48" r="21" fill="#FFFBEB" fillOpacity="0.35" />
          <g stroke="#FFFBEB" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8">
            <line x1="332" y1="22" x2="332" y2="27" />
            <line x1="332" y1="69" x2="332" y2="74" />
            <line x1="306" y1="48" x2="311" y2="48" />
            <line x1="353" y1="48" x2="358" y2="48" />
            <line x1="313.6" y1="29.6" x2="317.2" y2="33.2" />
            <line x1="346.8" y1="62.8" x2="350.4" y2="66.4" />
            <line x1="350.4" y1="29.6" x2="346.8" y2="33.2" />
            <line x1="317.2" y1="62.8" x2="313.6" y2="66.4" />
          </g>
          <circle cx="332" cy="48" r="13" fill="#FFFBEB" />

          <path
            d="M0 165 Q95 130 205 162 T400 150 L400 220 L0 220 Z"
            fill="#D97706"
            fillOpacity="0.32"
          />
          <path
            d="M0 185 Q140 155 270 182 T400 172 L400 220 L0 220 Z"
            fill="#B45309"
            fillOpacity="0.4"
          />
          <polygon points="48,162 55,140 62,162" fill="#B45309" fillOpacity="0.38" />
          <polygon points="72,158 77,142 82,158" fill="#B45309" fillOpacity="0.32" />
          <polygon points="340,164 348,138 356,164" fill="#B45309" fillOpacity="0.38" />
        </>
      )}

      {period === 'siang' && (
        <>
          {/* Soft daytime clouds */}
          <path
            d="M214 58 H262 A7 7 0 0 0 262 44 A10 10 0 0 0 244 38 A8 8 0 0 0 228 44 A6 6 0 0 0 214 58 Z"
            fill="#ffffff"
            fillOpacity="0.38"
          />
          <path
            d="M276 86 H314 A5.5 5.5 0 0 0 314 75 A8 8 0 0 0 299 70 A6.5 6.5 0 0 0 286 75 A5 5 0 0 0 276 86 Z"
            fill="#ffffff"
            fillOpacity="0.28"
          />
          {/* Sun + rays + subtle flare */}
          <circle cx="330" cy="44" r="32" fill="#ffffff" fillOpacity="0.24" />
          <circle cx="330" cy="44" r="22" fill="#FFFBEB" fillOpacity="0.4" />
          <g stroke="#FFFBEB" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.88">
            <line x1="330" y1="16" x2="330" y2="22" />
            <line x1="330" y1="66" x2="330" y2="72" />
            <line x1="302" y1="44" x2="308" y2="44" />
            <line x1="352" y1="44" x2="358" y2="44" />
            <line x1="310.2" y1="24.2" x2="314.5" y2="28.5" />
            <line x1="345.5" y1="59.5" x2="349.8" y2="63.8" />
            <line x1="349.8" y1="24.2" x2="345.5" y2="28.5" />
            <line x1="314.5" y1="59.5" x2="310.2" y2="63.8" />
          </g>
          <circle cx="330" cy="44" r="13.5" fill="#FFFBEB" />
          <circle cx="298" cy="76" r="12" fill="#ffffff" fillOpacity="0.14" />
          <circle cx="280" cy="96" r="7" fill="#ffffff" fillOpacity="0.12" />

          <path
            d="M0 155 L78 118 L142 152 L215 112 L292 156 L360 128 L400 148 L400 220 L0 220 Z"
            fill="#0284C7"
            fillOpacity="0.25"
          />
          <path
            d="M0 182 Q130 154 255 180 T400 170 L400 220 L0 220 Z"
            fill="#0369A1"
            fillOpacity="0.34"
          />
        </>
      )}

      {period === 'sore' && (
        <>
          {/* Soft sunset cloud */}
          <path
            d="M242 74 H296 A7.5 7.5 0 0 0 296 59 A11 11 0 0 0 276 53 A9 9 0 0 0 258 59 A6.5 6.5 0 0 0 242 74 Z"
            fill="#FFF7ED"
            fillOpacity="0.28"
          />
          {/* Setting sun with warm horizon glow */}
          <circle cx="324" cy="126" r="36" fill="#FFEDD5" fillOpacity="0.22" />
          <circle cx="324" cy="126" r="26" fill="#FFEDD5" fillOpacity="0.38" />
          <circle cx="324" cy="126" r="18" fill="#FFF7ED" fillOpacity="0.92" />

          <path
            d="M0 162 Q115 128 235 162 T400 148 L400 220 L0 220 Z"
            fill="#EA580C"
            fillOpacity="0.36"
          />
          <path
            d="M0 186 Q150 158 290 184 T400 174 L400 220 L0 220 Z"
            fill="#C2410C"
            fillOpacity="0.46"
          />
        </>
      )}

      {period === 'malam' && (
        <>
          <defs>
            <mask id={moonMaskId}>
              <rect width="400" height="220" fill="black" />
              <circle cx="334" cy="46" r="14" fill="white" />
              <circle cx="341" cy="40" r="11.5" fill="black" />
            </mask>
          </defs>

          {/* Night cloud */}
          <path
            d="M232 76 H280 A6.5 6.5 0 0 0 280 63 A9.5 9.5 0 0 0 262 58 A8 8 0 0 0 246 63 A6 6 0 0 0 232 76 Z"
            fill="#E0E7FF"
            fillOpacity="0.12"
          />

          {/* Stars & 4-point sparkles */}
          <path
            d="M294 26 L295.6 30.4 L300 32 L295.6 33.6 L294 38 L292.4 33.6 L288 32 L292.4 30.4 Z"
            fill="#E0E7FF"
            fillOpacity="0.8"
          />
          <path
            d="M214 40 L215.1 42.9 L218 44 L215.1 45.1 L214 48 L212.9 45.1 L210 44 L212.9 42.9 Z"
            fill="#E0E7FF"
            fillOpacity="0.65"
          />
          <circle cx="182" cy="28" r="1.3" fill="#E0E7FF" fillOpacity="0.6" />
          <circle cx="248" cy="24" r="1.2" fill="#E0E7FF" fillOpacity="0.55" />
          <circle cx="272" cy="54" r="1.4" fill="#E0E7FF" fillOpacity="0.65" />
          <circle cx="152" cy="58" r="1.1" fill="#E0E7FF" fillOpacity="0.45" />
          <circle cx="364" cy="70" r="1.3" fill="#E0E7FF" fillOpacity="0.55" />

          {/* Crescent moon + soft halo */}
          <circle cx="332" cy="47" r="28" fill="#E0E7FF" fillOpacity="0.09" />
          <circle cx="332" cy="47" r="20" fill="#E0E7FF" fillOpacity="0.15" />
          <circle
            cx="334"
            cy="46"
            r="14"
            fill="#FEF9C3"
            mask={`url(#${moonMaskId})`}
          />

          <path
            d="M0 164 Q105 130 220 160 T400 148 L400 220 L0 220 Z"
            fill="#1E1B4B"
            fillOpacity="0.45"
          />
          <path
            d="M0 186 Q145 156 280 184 T400 172 L400 220 L0 220 Z"
            fill="#1E1B4B"
            fillOpacity="0.7"
          />
        </>
      )}
    </svg>
  );
}

interface ShalatWidgetProps {
  gregorianDate?: string;
  hijriDate?: string;
  isAyyamulBidh?: boolean;
  ayyamulBidhDay?: number;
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

export function ShalatWidget({
  gregorianDate,
  hijriDate,
  isAyyamulBidh,
  ayyamulBidhDay,
}: ShalatWidgetProps = {}) {
  const [location, setLocation] = useState<ShalatLocation>(() =>
    getSavedShalatLocation(),
  );
  const [selectedProvinsi, setSelectedProvinsi] = useState(location.provinsi);
  const [isExpanded, setIsExpanded] = useState(false);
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

  const timeTheme = getTimeOfDayTheme(now.getHours());
  // const timeTheme = getTimeOfDayTheme(17);
  // const currentClock = `${String(now.getHours()).padStart(2, '0')}:${String(
  //   now.getMinutes(),
  // ).padStart(2, '0')}`;

  return (
    <section
      className={`relative h-full overflow-hidden rounded-2xl border p-4 sm:p-5 shadow-card transition-colors duration-700 ${timeTheme.borderClass}`}
      style={{ background: timeTheme.background }}
    >
      <TimeSceneBackdrop period={timeTheme.period} />

      <div className="relative z-10 flex h-full flex-col justify-between space-y-4">
        {/* Top: Date + Period */}
        <div className="flex items-start justify-between gap-3 pr-14">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              {/* <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${timeTheme.pillClass}`}
              >
                {timeTheme.label} · {currentClock}
              </span> */}
              {isAyyamulBidh && ayyamulBidhDay && (
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${timeTheme.pillClass}`}
                >
                  Ayyamul Bidh ({ayyamulBidhDay} H)
                </span>
              )}
            </div>
            {gregorianDate && (
              <p
                className={`mt-1.5 text-xs sm:text-sm font-semibold truncate ${timeTheme.textPrimary}`}
              >
                {gregorianDate}
              </p>
            )}
            {hijriDate && (
              <p className={`mt-0.5 text-[11px] sm:text-xs ${timeTheme.textMuted}`}>
                {hijriDate}
              </p>
            )}
          </div>
        </div>

        {/* Middle: Next Prayer + Bell Reminder */}
        <div>
          <p className={`text-[11px] font-medium ${timeTheme.textMuted}`}>
            Sholat berikutnya
          </p>
          {nextPrayer ? (
            <>
              <div className="mt-0.5 flex items-center gap-2.5">
                <p
                  className={`font-display text-lg sm:text-xl font-semibold tabular-nums leading-tight ${timeTheme.textPrimary}`}
                >
                  {nextPrayer.label}{' '}
                  <span className="opacity-95 text-2xl sm:text-3xl">{nextPrayer.time}</span>
                </p>

                <button
                  type="button"
                  onClick={() => void handleToggleReminder()}
                  aria-label={
                    reminder.enabled
                      ? 'Nonaktifkan pengingat adzan'
                      : 'Aktifkan pengingat adzan'
                  }
                  title={
                    reminder.enabled ? 'Pengingat aktif' : 'Aktifkan pengingat'
                  }
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                    reminder.enabled
                      ? timeTheme.activeBtnClass
                      : timeTheme.pillClass
                  }`}
                >
                  {reminder.enabled ? (
                    <BellRinging size={16} weight="fill" aria-hidden="true" />
                  ) : (
                    <Bell size={16} aria-hidden="true" />
                  )}
                </button>

                {activeAlert && (
                  <button
                    type="button"
                    onClick={() => setActiveAlert(null)}
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${timeTheme.pillClass}`}
                    aria-label="Tutup pengingat"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              {activeAlert ? (
                <p className={`mt-1 text-xs font-semibold ${timeTheme.textPrimary}`}>
                  {activeAlert}
                </p>
              ) : (
                <p className={`mt-1 text-xs tabular-nums ${timeTheme.textMuted}`}>
                  {formatCountdownHuman(nextPrayer.remainingSeconds)} ·{' '}
                  <span className={`font-semibold ${timeTheme.textPrimary}`}>
                    {formatCountdown(nextPrayer.remainingSeconds)}
                  </span>
                </p>
              )}
            </>
          ) : (
            <div
              className={`mt-1 h-8 w-40 animate-pulse rounded-lg ${timeTheme.skeletonClass}`}
            />
          )}
        </div>

        {/* Bottom Bar: Location + 5 Waktu + Kiblat */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t pt-3 ${timeTheme.dividerClass}`}
        >
          <button
            type="button"
            onClick={() => setShowLocationPanel((v) => !v)}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-1.5 py-1 text-xs font-medium transition-opacity hover:opacity-80 cursor-pointer max-w-[180px] sm:max-w-none ${timeTheme.textPrimary}`}
          >
            <MapPin size={14} weight="fill" className="shrink-0" aria-hidden="true" />
            <span className="truncate">{location.kabkota}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsExpanded((v) => !v)}
              aria-expanded={isExpanded}
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                isExpanded ? timeTheme.activeBtnClass : timeTheme.pillClass
              }`}
            >
              <span>5 Waktu</span>
              <CaretDown
                size={12}
                weight="bold"
                aria-hidden="true"
                className={`transition-transform duration-200 ${
                  isExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            <Link
              to="/kiblat"
              className={`inline-flex min-h-[34px] items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${timeTheme.pillClass}`}
            >
              <Compass size={14} aria-hidden="true" />
              <span>Kiblat</span>
            </Link>
          </div>
        </div>

        {/* Collapsible Location Selector */}
        {showLocationPanel && (
          <div className="rounded-2xl border border-[#ebd9e0] bg-white/95 p-3.5 text-[#2b1722] shadow-lg space-y-3">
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
                  <NavigationArrow size={14} weight="fill" aria-hidden="true" />
                  <span>Lokasi Perangkat</span>
                </button>
              </div>
            </div>

            {showConsentBox && (
              <div className="rounded-xl border border-[#ebd9e0] bg-[#faf6f4] p-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2 text-[11px] text-[#6c5260]">
                  <Compass
                    size={16}
                    weight="fill"
                    className="text-[#be416a] shrink-0 mt-0.5"
                    aria-hidden="true"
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

        {/* Expandable 5 Main Prayer Times Strip */}
        {isExpanded && (
          <div className={`space-y-3 pt-3 border-t ${timeTheme.dividerClass}`}>
            {reminder.enabled && (
              <div
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${timeTheme.slotBaseClass}`}
              >
                <span className={`text-[11px] font-medium ${timeTheme.textMuted}`}>
                  Pengingat sebelum adzan
                </span>
                <select
                  aria-label="Waktu pengingat sebelum adzan"
                  value={reminder.minutesBefore}
                  onChange={(e) =>
                    handleChangeLeadMinutes(Number(e.target.value) as 0 | 5 | 10)
                  }
                  className="rounded-full border border-[#ebd9e0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#2b1722]"
                >
                  <option value={0}>Tepat waktu</option>
                  <option value={5}>5 mnt sebelum</option>
                  <option value={10}>10 mnt sebelum</option>
                </select>
              </div>
            )}

            {loadingSchedule || !todaySchedule ? (
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className={`h-14 animate-pulse rounded-xl ${timeTheme.skeletonClass}`}
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {MAIN_PRAYERS.map((slot) => {
                    const isNext = nextPrayer?.key === slot.key;
                    return (
                      <div
                        key={slot.key}
                        className={`rounded-xl border px-1.5 py-2 sm:px-3 sm:py-2.5 text-center transition-colors ${
                          isNext
                            ? timeTheme.slotActiveClass
                            : timeTheme.slotBaseClass
                        }`}
                      >
                        <p
                          className={`text-[10px] sm:text-[11px] font-medium ${
                            isNext
                              ? timeTheme.slotActiveMutedClass
                              : timeTheme.slotMutedClass
                          }`}
                        >
                          {slot.label}
                        </p>
                        <p className="mt-0.5 font-display text-sm sm:text-base font-semibold tabular-nums">
                          {todaySchedule[slot.key]}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div
                  className={`flex flex-wrap items-center justify-between gap-2 text-[11px] pt-0.5 ${timeTheme.textMuted}`}
                >
                  <span>
                    Imsak{' '}
                    <strong className={timeTheme.textPrimary}>
                      {todaySchedule.imsak}
                    </strong>{' '}
                    · Terbit{' '}
                    <strong className={timeTheme.textPrimary}>
                      {todaySchedule.terbit}
                    </strong>{' '}
                    · Dhuha{' '}
                    <strong className={timeTheme.textPrimary}>
                      {todaySchedule.dhuha}
                    </strong>
                  </span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
