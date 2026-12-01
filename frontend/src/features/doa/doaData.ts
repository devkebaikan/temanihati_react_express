export type DoaCategory =
  | 'Doa Sehari-hari'
  | 'Doa Al-Qur\'an'
  | 'Doa Ketenangan & Perlindungan';

export interface DzikirItem {
  id: string;
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
  targetCount: number;
}

export interface DoaItem {
  id: string;
  title: string;
  category: DoaCategory;
  arabic: string;
  latin: string;
  translation: string;
  source: string;
}

export const DZIKIR_PAGI: DzikirItem[] = [
  {
    id: 'pagi-ayat-kursi',
    title: 'Ayat Kursi',
    arabic:
      'اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَۚ اَلْحَيُّ الْقَيُّوْمُ ەۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ',
    latin:
      'Allāhu lā ilāha illā huw, al-ḥayyul-qayyūm, lā ta\'khużuhū sinatuw wa lā naum...',
    translation:
      'Allah, tidak ada Tuhan selain Dia. Yang Mahahidup, yang terus menerus mengurus makhluk-Nya, tidak mengantuk dan tidak tidur...',
    source: 'QS. Al-Baqarah: 255',
    targetCount: 1,
  },
  {
    id: 'pagi-ikhlas',
    title: 'Surah Al-Ikhlas',
    arabic:
      'قُلْ هُوَ اللّٰهُ اَحَدٌۚ اَللّٰهُ الصَّمَدُۚ لَمْ يَلِدْ وَلَمْ يُوْلَدْۙ وَلَمْ يَكُنْ لَّهٗ كُفُوًا اَحَدٌ',
    latin:
      'Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul lahū kufuwan aḥad.',
    translation:
      'Katakanlah (Muhammad), "Dialah Allah, Yang Maha Esa. Allah tempat meminta segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan. Dan tidak ada sesuatu yang setara dengan Dia."',
    source: 'QS. Al-Ikhlas: 1-4 (Dibaca 3x)',
    targetCount: 3,
  },
  {
    id: 'pagi-falaq',
    title: 'Surah Al-Falaq',
    arabic:
      'قُلْ اَعُوْذُ بِرَبِّ الْفَلَقِۙ مِنْ شَرِّ مَا خَلَقَۙ وَمِنْ شَرِّ غَاسِقٍ اِذَا وَقَبَۙ وَمِنْ شَرِّ النَّفّٰثٰتِ فِى الْعُقَدِۙ وَمِنْ شَرِّ حَاسِدٍ اِذَا حَسَدَ',
    latin:
      'Qul a\'ūżu birabbil-falaq. Min syarri mā khalaq. Wa min syarri gāsiqin iżā waqab. Wa min syarrin-naffāṡāti fil-\'uqad. Wa min syarri ḥāsidin iżā ḥasad.',
    translation:
      'Katakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh (fajar), dari kejahatan makhluk yang Dia ciptakan..."',
    source: 'QS. Al-Falaq: 1-5 (Dibaca 3x)',
    targetCount: 3,
  },
  {
    id: 'pagi-nas',
    title: 'Surah An-Nas',
    arabic:
      'قُلْ اَعُوْذُ بِرَبِّ النَّاسِۙ مَلِكِ النَّاسِۙ اِلٰهِ النَّاسِۙ مِنْ شَرِّ الْوَسْوَاسِ ەۙ الْخَنَّاسِۖ الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِۙ مِنَ الْجِنَّةِ وَالنَّاسِ',
    latin:
      'Qul a\'ūżu birabbin-nās. Malikin-nās. Ilāhin-nās. Min syarril-waswāsil-khannās. Allażī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.',
    translation:
      'Katakanlah, "Aku berlindung kepada Tuhannya manusia, Raja manusia, Sembahan manusia, dari kejahatan bisikan setan yang bersembunyi..."',
    source: 'QS. An-Nas: 1-6 (Dibaca 3x)',
    targetCount: 3,
  },
  {
    id: 'pagi-ashbahna',
    title: 'Dzikir Memasuki Waktu Pagi',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلّٰهِ، وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ',
    latin:
      'Aṣbaḥnā wa aṣbaḥal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa \'alā kulli syai\'in qadīr.',
    translation:
      'Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada Tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya.',
    source: 'HR. Muslim',
    targetCount: 1,
  },
  {
    id: 'pagi-sayyidul-istighfar',
    title: 'Sayyidul Istighfar',
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّيْ لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوْءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوْءُ بِذَنْبِيْ فَاغْفِرْ لِيْ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana \'abduka, wa ana \'alā \'ahdika wa wa\'dika mastaṭa\'tu, a\'ūżu bika min syarri mā ṣana\'tu, abū\'u laka bini\'matika \'alayya, wa abū\'u biżambī fagfir lī fa innahū lā yagfiruż-żunūba illā anta.',
    translation:
      'Ya Allah, Engkau adalah Tuhanku, tidak ada Tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu. Aku mengakui nikmat-Mu dan dosaku, maka ampunilah aku.',
    source: 'HR. Bukhari',
    targetCount: 1,
  },
  {
    id: 'pagi-radhitu',
    title: 'Rela Allah sebagai Rabb',
    arabic:
      'رَضِيْتُ بِاللّٰهِ رَبًّا، وَبِالْإِسْلَامِ دِيْنًا، وَبِمُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    latin:
      'Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bi-Muḥammadin ṣallallāhu \'alaihi wa sallama nabiyyā.',
    translation:
      'Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Nabi Muhammad SAW sebagai nabiku.',
    source: 'HR. Abu Dawud & Tirmidzi (3x)',
    targetCount: 3,
  },
  {
    id: 'pagi-bismillah',
    title: 'Perlindungan dari Segala Bahaya',
    arabic:
      'بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ',
    latin:
      'Bismillāhillażī lā yaḍurru ma\'asmihī syai\'un fil-arḍi wa lā fis-samā\'i wa huwas-samī\'ul-\'alīm.',
    translation:
      'Dengan nama Allah yang bila disebut, segala sesuatu di bumi dan langit tidak akan berbahaya. Dialah Yang Maha Mendengar lagi Maha Mengetahui.',
    source: 'HR. Abu Dawud & Tirmidzi (3x)',
    targetCount: 3,
  },
  {
    id: 'pagi-hasbiyallah',
    title: 'Cukuplah Allah Bagiku',
    arabic:
      'حَسْبِيَ اللّٰهُ لَا إِلٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيْمِ',
    latin:
      'Ḥasbiyallāhu lā ilāha illā huwa \'alaihi tawakkaltu wa huwa rabbul-\'arsyil-\'aẓīm.',
    translation:
      'Cukuplah Allah bagiku, tidak ada Tuhan selain Dia. Hanya kepada-Nya aku bertawakal, dan Dia adalah Tuhan yang memiliki \'Arsy yang agung.',
    source: 'HR. Abu Dawud (7x)',
    targetCount: 7,
  },
  {
    id: 'pagi-subhanallah',
    title: 'Tasbih & Pujian Pagi',
    arabic: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ',
    latin: 'Subḥānallāhi wa biḥamdih.',
    translation: 'Mahasuci Allah dan segala puji bagi-Nya.',
    source: 'HR. Muslim (100x atau semampunya)',
    targetCount: 100,
  },
];

export const DZIKIR_PETANG: DzikirItem[] = [
  {
    id: 'petang-ayat-kursi',
    title: 'Ayat Kursi',
    arabic: DZIKIR_PAGI[0]!.arabic,
    latin: DZIKIR_PAGI[0]!.latin,
    translation: DZIKIR_PAGI[0]!.translation,
    source: 'QS. Al-Baqarah: 255',
    targetCount: 1,
  },
  {
    id: 'petang-ikhlas',
    title: 'Surah Al-Ikhlas',
    arabic: DZIKIR_PAGI[1]!.arabic,
    latin: DZIKIR_PAGI[1]!.latin,
    translation: DZIKIR_PAGI[1]!.translation,
    source: 'QS. Al-Ikhlas: 1-4 (3x)',
    targetCount: 3,
  },
  {
    id: 'petang-falaq',
    title: 'Surah Al-Falaq',
    arabic: DZIKIR_PAGI[2]!.arabic,
    latin: DZIKIR_PAGI[2]!.latin,
    translation: DZIKIR_PAGI[2]!.translation,
    source: 'QS. Al-Falaq: 1-5 (3x)',
    targetCount: 3,
  },
  {
    id: 'petang-nas',
    title: 'Surah An-Nas',
    arabic: DZIKIR_PAGI[3]!.arabic,
    latin: DZIKIR_PAGI[3]!.latin,
    translation: DZIKIR_PAGI[3]!.translation,
    source: 'QS. An-Nas: 1-6 (3x)',
    targetCount: 3,
  },
  {
    id: 'petang-amsaina',
    title: 'Dzikir Memasuki Waktu Petang',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلّٰهِ، وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيْرٌ',
    latin:
      'Amsainā wa amsal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa \'alā kulli syai\'in qadīr.',
    translation:
      'Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada Tuhan selain Allah semata.',
    source: 'HR. Muslim',
    targetCount: 1,
  },
  {
    id: 'petang-sayyidul-istighfar',
    title: 'Sayyidul Istighfar',
    arabic: DZIKIR_PAGI[5]!.arabic,
    latin: DZIKIR_PAGI[5]!.latin,
    translation: DZIKIR_PAGI[5]!.translation,
    source: 'HR. Bukhari',
    targetCount: 1,
  },
  {
    id: 'petang-bismillah',
    title: 'Perlindungan dari Segala Bahaya',
    arabic: DZIKIR_PAGI[7]!.arabic,
    latin: DZIKIR_PAGI[7]!.latin,
    translation: DZIKIR_PAGI[7]!.translation,
    source: 'HR. Abu Dawud & Tirmidzi (3x)',
    targetCount: 3,
  },
  {
    id: 'petang-hasbiyallah',
    title: 'Cukuplah Allah Bagiku',
    arabic: DZIKIR_PAGI[8]!.arabic,
    latin: DZIKIR_PAGI[8]!.latin,
    translation: DZIKIR_PAGI[8]!.translation,
    source: 'HR. Abu Dawud (7x)',
    targetCount: 7,
  },
];

export const DOA_HARIAN: DoaItem[] = [
  {
    id: 'doa-kelapangan-hati',
    title: 'Doa Kelapangan Hati & Kemudahan Urusan',
    category: 'Doa Al-Qur\'an',
    arabic:
      'رَبِّ اشْرَحْ لِيْ صَدْرِيْ ۙ وَيَسِّرْ لِيْٓ اَمْرِيْ ۙ وَاحْلُلْ عُقْدَةً مِّنْ لِّسَانِيْ ۙ يَفْقَهُوْا قَوْلِيْ',
    latin:
      'Rabbisyraḥ lī ṣadrī, wa yassir lī amrī, waḥlul \'uqdatam mil-lisānī, yafqahū qaulī.',
    translation:
      'Ya Tuhanku, lapangkanlah dadaku, mudahkanlah untukku urusanku, dan lepaskanlah kekakuan dari lidahku agar mereka mengerti perkataanku.',
    source: 'QS. Thaha: 25-28',
  },
  {
    id: 'doa-rahmat-kahfi',
    title: 'Doa Memohon Rahmat & Petunjuk',
    category: 'Doa Al-Qur\'an',
    arabic: 'رَبَّنَآ اٰتِنَا مِنْ لَّدُنْكَ رَحْمَةً وَّهَيِّئْ لَنَا مِنْ اَمْرِنَا رَشَدًا',
    latin: 'Rabbanā ātinā mil-ladunka raḥmataw wa hayyi\' lanā min amrinā rasyadā.',
    translation:
      'Ya Tuhan kami, berikanlah rahmat kepada kami dari sisi-Mu dan sempurnakanlah petunjuk yang lurus bagi kami dalam urusan kami.',
    source: 'QS. Al-Kahfi: 10',
  },
  {
    id: 'doa-kebaikan-dunia-akhirat',
    title: 'Doa Sapu Jagat (Kebaikan Dunia Akhirat)',
    category: 'Doa Al-Qur\'an',
    arabic: 'رَبَّنَآ اٰتِنَا فِى الدُّنْيَا حَسَنَةً وَّفِى الْاٰخِرَةِ حَسَنَةً وَّقِنَا عَذَابَ النَّارِ',
    latin:
      'Rabbanā ātinā fid-dunyā ḥasanataw wa fil-ākhirati ḥasanataw wa qinā \'ażāban-nār.',
    translation:
      'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, dan lindungilah kami dari azab neraka.',
    source: 'QS. Al-Baqarah: 201',
  },
  {
    id: 'doa-gelisah-sedih',
    title: 'Doa Saat Gelisah, Sedih & Tertekan',
    category: 'Doa Ketenangan & Perlindungan',
    arabic:
      'اَللّٰهُمَّ إِنِّيْ أَعُوْذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
    latin:
      'Allāhumma innī a\'ūżu bika minal-hammi wal-ḥazan, wal-\'ajzi wal-kasal, wal-bukhli wal-jubn, wa ḍala\'id-daini wa galabatir-rijāl.',
    translation:
      'Ya Allah, aku berlindung kepada-Mu dari rasa gelisah dan sedih, dari kelemahan dan kemalasan, dari sifat kikir dan pengecut, serta dari lilitan utang dan penindasan orang lain.',
    source: 'HR. Bukhari',
  },
  {
    id: 'doa-keteguhan-hati',
    title: 'Doa Memohon Keteguhan Hati',
    category: 'Doa Ketenangan & Perlindungan',
    arabic: 'يَا مُقَلِّبَ الْقُلُوْبِ ثَبِّتْ قَلْبِيْ عَلَى دِيْنِكَ',
    latin: 'Yā muqallibal-qulūb, ṡabbit qalbī \'alā dīnik.',
    translation:
      'Wahai Dzat yang membolak-balikkan hati, teguhkanlah hatiku di atas agama-Mu.',
    source: 'HR. Tirmidzi',
  },
  {
    id: 'doa-orang-tua',
    title: 'Doa untuk Kedua Orang Tua',
    category: 'Doa Sehari-hari',
    arabic: 'رَبِّ اغْفِرْ لِيْ وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِيْ صَغِيْرًا',
    latin: 'Rabbighfir lī wa liwālidayya warḥamhumā kamā rabbayānī ṣagīrā.',
    translation:
      'Ya Tuhanku, ampunilah dosaku dan dosa kedua orang tuaku, serta sayangilah keduanya sebagaimana mereka mendidikku di waktu kecil.',
    source: 'Doa Harian Muslim',
  },
  {
    id: 'doa-keluar-rumah',
    title: 'Doa Keluar Rumah',
    category: 'Doa Sehari-hari',
    arabic:
      'بِسْمِ اللّٰهِ تَوَكَّلْتُ عَلَى اللّٰهِ، لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ',
    latin: 'Bismillāhi tawakkaltu \'alallāh, lā ḥaula wa lā quwwata illā billāh.',
    translation:
      'Dengan nama Allah, aku bertawakal kepada Allah. Tidak ada daya dan kekuatan kecuali dengan pertolongan Allah.',
    source: 'HR. Abu Dawud & Tirmidzi',
  },
  {
    id: 'doa-ilmu-bermanfaat',
    title: 'Doa Memohon Ilmu, Rezeki & Amal',
    category: 'Doa Sehari-hari',
    arabic:
      'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    latin:
      'Allāhumma innī as\'aluka \'ilman nāfi\'ā, wa rizqan ṭayyibā, wa \'amalan mutaqabbalā.',
    translation:
      'Ya Allah, aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik (halal), serta amal yang diterima.',
    source: 'HR. Ibnu Majah',
  },
];
