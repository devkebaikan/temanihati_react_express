import "dotenv/config";
import bcrypt from "bcryptjs";
import {
  ArticleStatus,
  Gender,
  KabarHatiMood,
  TadabburStatus,
  TadabburVisibility,
  TicketStatus,
  UserRole,
} from "@prisma/client";
import { prisma } from "../src/config/prisma";
import { applyDefaultAmalans } from "../src/modules/light-journey/light-journey.service";

function getPastDateStr(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function parseDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

async function seedRani() {
  const email = "rani@gmail.com";
  const passwordHash = await bcrypt.hash("111111", 10);

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        isVerified: true,
        profile: {
          create: {
            fullName: "Rani",
            username: "rani_lightseeker",
            gender: Gender.FEMALE,
            currentCity: "Depok",
            bio: "Belajar istiqomah bersama Al-Qur'an setiap hari.",
          },
        },
        settings: { create: {} },
      },
    });
  } else {
    await prisma.profile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        fullName: "Rani",
        username: "rani_lightseeker",
        gender: Gender.FEMALE,
      },
      update: {
        gender: Gender.FEMALE,
        whatsapp: "081234567890",
        originCity: "Bandung",
        currentCity: "Depok",
        bio: "Belajar istiqomah bersama Al-Qur'an setiap hari dan berbagi refleksi kebaikan.",
        isPublicAuthor: true,
        authorSlug: "rani",
        socialLinks: {
          instagram: "https://instagram.com/rani.lightseeker",
          twitter: "",
          linkedin: "",
          website: "",
        },
      },
    });
  }

  // 1. Light Journey Sample Data
  const amalans = await applyDefaultAmalans(user.id);
  const completedPastDays = [4, 3, 2, 1];

  for (const daysAgo of completedPastDays) {
    const dateStr = getPastDateStr(daysAgo);
    const dateObj = parseDateOnly(dateStr);

    for (const amalan of amalans) {
      await prisma.dailyAmalanLog.upsert({
        where: {
          userId_userAmalanId_dateGregorian: {
            userId: user.id,
            userAmalanId: amalan.id,
            dateGregorian: dateObj,
          },
        },
        create: {
          userId: user.id,
          userAmalanId: amalan.id,
          dateGregorian: dateObj,
          dateHijri: "Jumadil Akhir 1448 H",
          isCompleted: true,
          completedAt: new Date(),
        },
        update: { isCompleted: true },
      });
    }

    await prisma.kabarHatiLog.upsert({
      where: {
        userId_dateGregorian: { userId: user.id, dateGregorian: dateObj },
      },
      create: {
        userId: user.id,
        dateGregorian: dateObj,
        mood:
          daysAgo % 3 === 0
            ? KabarHatiMood.HAPPY
            : daysAgo % 3 === 1
              ? KabarHatiMood.TIRED
              : KabarHatiMood.ANXIOUS,
      },
      update: {},
    });
  }

  // Today: mark first 3 amalans completed so Rani can test finishing today
  const todayStr = getPastDateStr(0);
  const todayObj = parseDateOnly(todayStr);
  for (const amalan of amalans.slice(0, 3)) {
    await prisma.dailyAmalanLog.upsert({
      where: {
        userId_userAmalanId_dateGregorian: {
          userId: user.id,
          userAmalanId: amalan.id,
          dateGregorian: todayObj,
        },
      },
      create: {
        userId: user.id,
        userAmalanId: amalan.id,
        dateGregorian: todayObj,
        dateHijri: "Jumadil Akhir 1448 H",
        isCompleted: true,
        completedAt: new Date(),
      },
      update: {},
    });
  }

  // Ta'akhi Group
  const group = await prisma.taakhiGroup.upsert({
    where: { inviteCode: "SUBUH01" },
    create: { name: "Circle Subuh Depok", inviteCode: "SUBUH01" },
    update: {},
  });
  await prisma.taakhiMember.upsert({
    where: { groupId_userId: { groupId: group.id, userId: user.id } },
    create: { groupId: group.id, userId: user.id },
    update: {},
  });

  // 2. Ruang Tadabbur Sample Data
  const existingTadabburCount = await prisma.tadabburEntry.count({
    where: { userId: user.id },
  });

  if (existingTadabburCount === 0) {
    await prisma.tadabburEntry.createMany({
      data: [
        {
          userId: user.id,
          ayahRefs: [
            { surahNumber: 18, surahName: "Al-Kahfi", startAyah: 10, endAyah: 10 },
          ],
          content:
            "Ayat ini mengingatkan bahwa ketika kita merasa buntu menghadapi ujian hidup, langkah pertama yang dilakukan para pemuda Ashabul Kahfi adalah memohon rahmat dan petunjuk langsung kepada Allah. Ketenangan datang saat kita berhenti mengandalkan kekuatan diri sendiri semata.",
          whatToCarry:
            "Membaca doa Rabbana atina min ladunka rahmah setiap selesai shalat fardhu.",
          visibility: TadabburVisibility.PUBLIC,
          status: TadabburStatus.PUBLISHED,
        },
        {
          userId: user.id,
          ayahRefs: [
            { surahNumber: 94, surahName: "Al-Insyirah", startAyah: 5, endAyah: 6 },
          ],
          content:
            "Allah mengulang janji-Nya dua kali bahwa bersama kesulitan ada kemudahan. Bukan setelah kesulitan berakhir, melainkan di dalam kesulitan itu sendiri Allah sudah menyisipkan jalan keluar dan kelapangan hati bagi hamba-Nya yang bersabar.",
          whatToCarry:
            "Menuliskan 3 nikmat kecil setiap malam sebelum tidur meski hari terasa berat.",
          visibility: TadabburVisibility.PUBLIC,
          status: TadabburStatus.PUBLISHED,
        },
        {
          userId: user.id,
          ayahRefs: [
            { surahNumber: 2, surahName: "Al-Baqarah", startAyah: 286, endAyah: 286 },
          ],
          content:
            "Catatan pribadi untuk menguatkan diri di pekan yang padat: Allah tidak membebani seseorang melainkan sesuai kesanggupannya.",
          whatToCarry: null,
          visibility: TadabburVisibility.PRIVATE,
          status: TadabburStatus.DRAFT,
        },
      ],
    });
  }

  // 3. Articles Sample Data
  await prisma.article.upsert({
    where: { slug: "menemukan-ketenangan-di-tengah-riuhnya-pekerjaan" },
    create: {
      authorId: user.id,
      title: "Menemukan Ketenangan di Tengah Riuhnya Pekerjaan",
      slug: "menemukan-ketenangan-di-tengah-riuhnya-pekerjaan",
      excerpt:
        "Bagaimana jeda lima menit untuk dzikir dan merapikan niat mengubah cara kita memaknai kesibukan harian.",
      content:
        "Sering kali kita merasa lelah bukan semata karena banyaknya tugas, melainkan karena hati yang berlari terlalu cepat tanpa jeda untuk mengingat Allah.\n\nKetika pekerjaan menumpuk, mengambil jeda lima menit setelah shalat Dzuhur untuk membaca dzikir dan meluruskan niat adalah cara sederhana mengembalikan ketenangan. Pekerjaan yang diniatkan sebagai ibadah tidak hanya bernilai profesional, tetapi juga menenangkan jiwa.\n\nMulailah dari hal kecil: satu halaman Al-Qur'an di pagi hari, satu kalimat syukur di siang hari, dan doa ketenangan sebelum menutup hari.",
      tags: ["#RefleksiHati", "#MentalHealth"],
      coverUrl: "/image/article/ayatayat.jpeg",
      isOfficial: false,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 86400000 * 2),
    },
    update: { coverUrl: "/image/article/ayatayat.jpeg" },
  });

  await prisma.article.upsert({
    where: { slug: "catatan-tadabbur-al-kahfi-tentang-sabar" },
    create: {
      authorId: user.id,
      title: "Catatan Tadabbur Surah Al-Kahfi: Tentang Sabar dan Waktu",
      slug: "catatan-tadabbur-al-kahfi-tentang-sabar",
      excerpt:
        "Pelajaran dari kisah Nabi Musa dan Khidir tentang menerima ketetapan Allah meski hikmahnya belum terlihat.",
      content:
        "Dalam Surah Al-Kahfi, kita diajak melihat bagaimana keterbatasan ilmu manusia sering membuat kita terburu-buru menilai sebuah kejadian. Padahal di balik setiap peristiwa yang tampak sulit, Allah sedang menyusun kebaikan jangka panjang bagi hamba-Nya.",
      tags: ["#TadabburJumat", "#Kajian"],
      isOfficial: false,
      status: ArticleStatus.IN_REVIEW,
    },
    update: {},
  });

  await prisma.article.upsert({
    where: { slug: "belajar-konsisten-menjaga-dzikir-pagi" },
    create: {
      authorId: user.id,
      title: "Belajar Konsisten Menjaga Dzikir Pagi",
      slug: "belajar-konsisten-menjaga-dzikir-pagi",
      excerpt:
        "Tips praktis membangun kebiasaan dzikir pagi selama 7 menit sebelum memulai aktivitas harian.",
      content:
        "Draf catatan pengalaman pribadi membangun rutinitas dzikir pagi bersama teman-teman di grup Ta'akhi.",
      tags: ["#PengalamanBaik"],
      isOfficial: false,
      status: ArticleStatus.DRAFT,
    },
    update: {},
  });

  await prisma.article.upsert({
    where: { slug: "merawat-hati-di-ruang-teduh-temani-hati" },
    create: {
      authorId: user.id,
      title: "Merawat Hati di Ruang Teduh Bersama Ukhuwah yang Sehat",
      slug: "merawat-hati-di-ruang-teduh-temani-hati",
      excerpt:
        "Mengapa lingkungan yang suportif tanpa penghakiman sangat penting dalam perjalanan kesehatan mental muslimah.",
      content:
        "Setiap muslimah membutuhkan ruang aman untuk bertumbuh. Di Temani Hati, kita belajar bahwa menjadi kuat tidak berarti memendam semuanya sendirian. Dengan ukhuwah yang berlandaskan syariat, kita saling menguatkan dan mengingatkan dalam kebaikan.",
      tags: ["#Sisterhood", "#MentalHealth"],
      coverUrl: "/image/hero2.jpeg",
      isOfficial: true,
      status: ArticleStatus.PUBLISHED,
      publishedAt: new Date(Date.now() - 86400000),
    },
    update: { coverUrl: "/image/hero2.jpeg" },
  });

  // 4. Courses, Enrollments & Certificates Sample Data
  const course1 = await prisma.course.upsert({
    where: { slug: "starter-pack-mengenal-alquran-dan-tadabbur" },
    create: {
      title: "Starter Pack: Mengenal Al-Qur'an & Tadabbur",
      slug: "starter-pack-mengenal-alquran-dan-tadabbur",
      description:
        "Panduan hangat bagi pemula untuk membangun kedekatan dengan Al-Qur'an, memahami adab tilawah, dan memulai tadabbur harian.",
      thumbnailUrl: "/image/feature/kelas.png",
      priceIdr: 0,
      isPublished: true,
      lessons: {
        create: [
          {
            title: "Pekan 1: Meluruskan Niat Bersama Al-Qur'an",
            content:
              "Setiap perjalanan bersama Al-Qur'an dimulai dari niat yang tulus. Tidak perlu menunggu lancar atau sempurna untuk mulai membaca dan merenungi maknanya.",
            durationMinutes: 15,
            sortOrder: 1,
            isFreePreview: true,
          },
          {
            title: "Pekan 2: Menemukan Waktu Tenang untuk Tilawah",
            content:
              "Pilih satu waktu tetap setiap hari—misalnya 10 menit setelah Subuh atau sebelum tidur—agar hati terbiasa menanti perjumpaan dengan ayat-ayat-Nya.",
            durationMinutes: 20,
            sortOrder: 2,
            isFreePreview: false,
          },
          {
            title: "Pekan 3: Teknik Sederhana Menulis Tadabbur",
            content:
              "Gunakan tiga pertanyaan kunci saat membaca terjemahan: Apa pesan Allah di ayat ini? Apa yang menyentuh hatiku? Apa langkah kecil yang bisa aku bawa hari ini?",
            durationMinutes: 25,
            sortOrder: 3,
            isFreePreview: false,
          },
        ],
      },
    },
    update: { thumbnailUrl: "/image/feature/kelas.png" },
    include: { lessons: { orderBy: { sortOrder: "asc" } } },
  });

  await prisma.course.upsert({
    where: { slug: "study-series-surah-al-kahfi" },
    create: {
      title: "Study Series: Menyelami Hikmah Surah Al-Kahfi",
      slug: "study-series-surah-al-kahfi",
      description:
        "Kelas rekaman mendalam mengupas empat kisah utama dalam Surah Al-Kahfi sebagai pelindung dari fitnah zaman modern.",
      thumbnailUrl: "/image/feature/jurnal-harian.png",
      priceIdr: 20000,
      isPublished: true,
      lessons: {
        create: [
          {
            title: "Sesi 1: Pemuda Ashabul Kahfi & Teguhnya Iman",
            content:
              "Materi pratinjau gratis: Mengapa Allah memuji keteguhan para pemuda yang menjaga keimanan di tengah lingkungan yang asing.",
            durationMinutes: 45,
            sortOrder: 1,
            isFreePreview: true,
          },
          {
            title: "Sesi 2: Kisah Pemilik Dua Kebun & Fitnah Harta",
            content:
              "Refleksi tentang syukur, kerendahan hati, dan bagaimana menjaga hati agar tidak terikat pada dunia.",
            durationMinutes: 50,
            sortOrder: 2,
            isFreePreview: false,
          },
          {
            title: "Sesi 3: Nabi Musa & Khidir — Adab Menuntut Ilmu",
            content:
              "Belajar bersabar menghadapi takdir Allah yang belum kita pahami hikmahnya.",
            durationMinutes: 55,
            sortOrder: 3,
            isFreePreview: false,
          },
        ],
      },
    },
    update: { thumbnailUrl: "/image/feature/jurnal-harian.png" },
  });

  const course3 = await prisma.course.upsert({
    where: { slug: "merawat-kesehatan-jiwa-muslimah" },
    create: {
      title: "Merawat Kesehatan Jiwa Muslimah",
      slug: "merawat-kesehatan-jiwa-muslimah",
      description:
        "Kelas ringkas memadukan pendekatan psikologi modern dan ketenangan syariat untuk mengelola cemas dan lelah batin.",
      thumbnailUrl: "/image/feature/mood.png",
      priceIdr: 0,
      isPublished: true,
      lessons: {
        create: [
          {
            title: "Bagian 1: Mengenali Lelah Batin Tanpa Menghakimi Diri",
            content:
              "Mengakui bahwa kita sedang lelah adalah langkah awal menuju pemulihan. Islam mengajarkan keseimbangan antara ikhtiar dan tawakal.",
            durationMinutes: 20,
            sortOrder: 1,
            isFreePreview: true,
          },
          {
            title: "Bagian 2: Dzikir & Napas Tenang saat Cemas Datang",
            content:
              "Praktik dzikir harian dan teknik menenangkan diri saat menghadapi tekanan hidup.",
            durationMinutes: 20,
            sortOrder: 2,
            isFreePreview: false,
          },
        ],
      },
    },
    update: { thumbnailUrl: "/image/feature/mood.png" },
    include: { lessons: { orderBy: { sortOrder: "asc" } } },
  });

  // Enroll Rani in course1 (2/3 completed) and course3 (100% completed + Certificate)
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: user.id, courseId: course1.id } },
    create: { userId: user.id, courseId: course1.id },
    update: {},
  });

  for (const lesson of course1.lessons.slice(0, 2)) {
    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      create: {
        userId: user.id,
        lessonId: lesson.id,
        isCompleted: true,
        completedAt: new Date(Date.now() - 86400000),
      },
      update: {},
    });
  }

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: user.id, courseId: course3.id } },
    create: { userId: user.id, courseId: course3.id },
    update: {},
  });

  for (const lesson of course3.lessons) {
    await prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
      create: {
        userId: user.id,
        lessonId: lesson.id,
        isCompleted: true,
        completedAt: new Date(Date.now() - 86400000 * 2),
      },
      update: {},
    });
  }

  await prisma.certificate.upsert({
    where: { userId_courseId: { userId: user.id, courseId: course3.id } },
    create: {
      userId: user.id,
      courseId: course3.id,
      certificateCode: "TH-CERT-2026-RANI01",
    },
    update: {},
  });

  // 5. Events & Tickets Sample Data
  const event1 = await prisma.event.upsert({
    where: { slug: "quranic-trekking-bukit-pangradinan" },
    create: {
      title: "Qur'anic Trekking & Tadabbur Alam • Pangradinan",
      slug: "quranic-trekking-bukit-pangradinan",
      description:
        "Perjalanan mendaki ringan disertai tadabbur ayat-ayat kauniyah, dzikir pagi di alam terbuka, dan ukhuwah hangat bersama sahabat muslimah.",
      bannerUrl: "/image/article/ezrun.jpeg",
      isOnline: false,
      location: "Bukit Pangradinan, Bandung",
      startDate: new Date(Date.now() + 86400000 * 7),
      endDate: new Date(Date.now() + 86400000 * 8),
      isPublished: true,
      quotas: {
        create: [
          {
            meetingPointName: "Mepo BaseCamp Pangradinan",
            maxQuota: 15,
            priceIdr: 85000,
          },
          {
            meetingPointName: "Mepo UKI Cawang (PP)",
            maxQuota: 35,
            priceIdr: 175000,
          },
        ],
      },
    },
    update: { bannerUrl: "/image/article/ezrun.jpeg" },
    include: { quotas: true },
  });

  const event2 = await prisma.event.upsert({
    where: { slug: "delightful-time-with-quran-depok" },
    create: {
      title: "Delightful Time with Qur'an • Chapter Depok",
      slug: "delightful-time-with-quran-depok",
      description:
        "Gathering offline hangat untuk membaca, berdiskusi tafsir ringan, dan berbagi cerita dalam lingkaran ukhuwah yang aman.",
      bannerUrl: "/image/teman_main2.webp",
      isOnline: false,
      location: "Taman Literasi, Depok",
      startDate: new Date(Date.now() + 86400000 * 4),
      endDate: new Date(Date.now() + 86400000 * 4 + 10800000),
      isPublished: true,
      quotas: {
        create: [
          {
            meetingPointName: "Peserta Umum (Gratis)",
            maxQuota: 40,
            priceIdr: 0,
          },
        ],
      },
    },
    update: { bannerUrl: "/image/teman_main2.webp" },
    include: { quotas: true },
  });

  await prisma.event.upsert({
    where: { slug: "webinar-merawat-hati-menjelang-ramadhan" },
    create: {
      title: "Webinar: Merawat Kesehatan Jiwa & Hati dengan Al-Qur'an",
      slug: "webinar-merawat-hati-menjelang-ramadhan",
      description:
        "Sesi online interaktif membahas cara menata emosi, mengelola cemas, dan membangun rutinitas ibadah yang menenangkan.",
      bannerUrl: "/image/feature/event.png",
      isOnline: true,
      location: "Zoom Meeting (Link dikirim setelah daftar)",
      startDate: new Date(Date.now() + 86400000 * 10),
      endDate: new Date(Date.now() + 86400000 * 10 + 7200000),
      isPublished: true,
      quotas: {
        create: [
          {
            meetingPointName: "Tiket Online Gratis",
            maxQuota: 200,
            priceIdr: 0,
          },
        ],
      },
    },
    update: { bannerUrl: "/image/feature/event.png" },
  });

  if (event2.quotas[0]) {
    await prisma.eventTicket.upsert({
      where: { ticketCode: "TH-EVT-RANI01" },
      create: {
        eventId: event2.id,
        quotaId: event2.quotas[0].id,
        buyerId: user.id,
        ownerId: user.id,
        participantName: "Rani",
        participantWhatsapp: "081234567890",
        ticketCode: "TH-EVT-RANI01",
        status: TicketStatus.PAID,
      },
      update: {},
    });
  }

  if (event1.quotas[0]) {
    await prisma.eventTicket.upsert({
      where: { ticketCode: "TH-EVT-FRIEND1" },
      create: {
        eventId: event1.id,
        quotaId: event1.quotas[0].id,
        buyerId: user.id,
        ownerId: null,
        participantName: "Aisyah (Sahabat Rani)",
        participantWhatsapp: "081298765432",
        ticketCode: "TH-EVT-FRIEND1",
        status: TicketStatus.PAID,
      },
      update: {},
    });
  }

  // 6. Seed Default MoodQuotes if empty
  const existingMoodQuotes = await prisma.moodQuote.count();
  if (existingMoodQuotes === 0) {
    await prisma.moodQuote.createMany({
      data: [
        {
          mood: KabarHatiMood.HAPPY,
          motivationText:
            "Alhamdulillah atas rasa senang yang menghangatkan hatimu hari ini. Nikmatilah kebahagiaan ini dengan syukur dan bagikan kebaikannya kepada sekelilingmu.",
          hadithText:
            "\"Sesungguhnya jika kamu bersyukur, niscaya Aku akan menambah (nikmat) kepadamu.\"",
          hadithSource: "QS. Ibrahim: 7",
          isActive: true,
        },
        {
          mood: KabarHatiMood.SAD,
          motivationText:
            "Tidak apa-apa jika hari ini air matamu jatuh dan hatimu terasa berat. Allah mendengar setiap lirih doa yang bahkan tak sempat terucap.",
          hadithText:
            "\"Janganlah engkau bersedih, sesungguhnya Allah bersama kita.\"",
          hadithSource: "QS. At-Taubah: 40",
          isActive: true,
        },
        {
          mood: KabarHatiMood.ANXIOUS,
          motivationText:
            "Tarik napas perlahan dan lepaskan kekhawatiran yang bukan kendalimu. Masa depanmu berada di tangan Allah yang Maha Mengatur dengan penuh kasih sayang.",
          hadithText:
            "\"Ingatlah, hanya dengan mengingat Allah hati menjadi tenteram.\"",
          hadithSource: "QS. Ar-Ra'd: 28",
          isActive: true,
        },
        {
          mood: KabarHatiMood.ANGRY,
          motivationText:
            "Saat amarah menyala, jedalah sejenak dan lindungi hatimu dari penyesalan. Kekuatan sejati adalah kemampuan menahan diri dengan lembut.",
          hadithText:
            "\"Bukanlah orang kuat itu yang menang dalam bergulat, melainkan orang yang mampu mengendalikan dirinya ketika marah.\"",
          hadithSource: "HR. Bukhari no. 6114 & Muslim no. 2609",
          isActive: true,
        },
        {
          mood: KabarHatiMood.TIRED,
          motivationText:
            "Wajar jika raga dan jiwamu merasa lelah setelah berjuang. Istirahatlah sejenak tanpa rasa bersalah; Allah tidak pernah membebanimu di luar kesanggupanmu.",
          hadithText:
            "\"Allah tidak membebani seseorang melainkan sesuai dengan kesanggupannya.\"",
          hadithSource: "QS. Al-Baqarah: 286",
          isActive: true,
        },
      ],
    });
  }

  // 7. Seed Admin Account (admin@temanihati.com / 111111)
  const adminEmail = "admin@temanihati.com";
  await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      passwordHash,
      role: UserRole.ADMIN,
      isVerified: true,
      profile: {
        create: {
          fullName: "TemaniMin",
          username: "temanimin",
          isPublicAuthor: true,
          authorSlug: "temanimin",
        },
      },
      settings: { create: {} },
    },
    update: {
      role: UserRole.ADMIN,
    },
  });

  console.log(
    `Seed selesai untuk ${email} (User ID: ${user.id}) & Admin (${adminEmail})`,
  );
}

seedRani()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
