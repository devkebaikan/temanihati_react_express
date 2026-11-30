export interface SurahSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  audioFull: Record<string, string>;
}

export interface AyahItem {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audio: Record<string, string>;
}

export interface SurahDetail extends SurahSummary {
  ayat: AyahItem[];
  suratSelanjutnya: { nomor: number; namaLatin: string } | false;
  suratSebelumnya: { nomor: number; namaLatin: string } | false;
}

export interface LastReadBookmark {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  updatedAt: string;
}

export const QARI_OPTIONS: Array<{ id: string; name: string }> = [
  { id: '05', name: 'Misyari Rasyid Al-Afasy' },
  { id: '01', name: 'Abdullah Al-Juhany' },
  { id: '02', name: 'Abdul Muhsin Al-Qasim' },
  { id: '03', name: 'Abdurrahman As-Sudais' },
  { id: '04', name: 'Ibrahim Al-Dossari' },
];
