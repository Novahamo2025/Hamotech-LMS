import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  GraduationCap,
  Building2,
  TrendingUp,
  Award,
  Clock,
  Star,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Play,
  Briefcase,
  Phone,
  Users,
  Code2,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { publicService, HomePageData } from '../../services/publicService';
import { CourseFlipCard } from '../../components/common/CourseFlipCard';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageCode } from '../../types';

// Default images mapping in case of missing paths
const COURSE_IMAGE_FALLBACKS: Record<string, string> = {
  'python-programming': '/assets/courses/python.jpg',
  'full-stack-development': '/assets/courses/fullstack.jpg',
  'java-programming': '/assets/courses/java.jpg',
  'software-testing': '/assets/courses/testing.jpg',
};

const HOME_I18N: Record<LanguageCode, {
  heroBadge: string;
  heroTitleMain: string;
  heroTitleGradient: string;
  heroSubtitle: string;
  checkLive: string;
  checkPlacement: string;
  checkFaculty: string;
  checkStudents: string;
  exploreCourses: string;
  bookDemo: string;
  story: string;
  placedTopTech: string;
  studentsTrained: string;
  yearsLegacy: string;
  hiringPartners: string;
  highestPackage: string;
  allCourses: string;
  fullStack: string;
  pythonJava: string;
  testingQA: string;
  coursesTitle: string;
  pillarsTitle: string;
  pillarsSubtitle: string;
  pillars: { num: number; title: string; desc: string }[];
  hiringTitle: string;
  viewPlacements: string;
}> = {
  en: {
    heroBadge: "Est. 2015 • India's Trusted Software Training & Placement Institute",
    heroTitleMain: 'Learn Job-Ready Tech.',
    heroTitleGradient: 'Get Hired in Top MNCs.',
    heroSubtitle: 'Industry-crafted training for Fresh Graduates, Working Professionals, and Non-Tech Students switching to IT. Master full-stack development, automation testing, and cloud tech with real-time mentors and 100% placement support.',
    checkLive: 'Classroom & Online Interactive Live Batches',
    checkPlacement: '100% Placement Assistance & 50+ Hiring Partners',
    checkFaculty: 'Real-Time Industry Faculty (10+ Yrs Exp)',
    checkStudents: 'Over 1,000+ Students Successfully Placed',
    exploreCourses: 'Explore Courses',
    bookDemo: 'Book Free Demo',
    story: 'Our 2015 Story',
    placedTopTech: 'Placed in Top Tech',
    studentsTrained: 'Students Trained',
    yearsLegacy: 'Years of Legacy',
    hiringPartners: 'Hiring Partners',
    highestPackage: 'Highest Package',
    allCourses: 'All Courses',
    fullStack: 'Full Stack',
    pythonJava: 'Python & Java',
    testingQA: 'Testing QA',
    coursesTitle: 'Trending Software Programs',
    pillarsTitle: 'Why Choose Hamotech for Your Tech Career',
    pillarsSubtitle: 'Proven training methodology trusted by college graduates and working IT professionals since 2015.',
    pillars: [
      { num: 1, title: 'Real-Time Industry Faculty', desc: 'Every trainer is an active software lead with 10+ years of building enterprise production applications.' },
      { num: 2, title: '100% Placement Cell', desc: 'Dedicated placement coordinators coordinate resume building, interview calls, and recruitment drives.' },
      { num: 3, title: 'Interactive Coding Lab & LMS', desc: 'Write code directly in our built-in web IDE with instant test case verification and syntax challenges.' },
      { num: 4, title: 'Live Enterprise Projects', desc: 'Build and deploy 4+ capstone projects from scratch that stand out on your GitHub profile and resume.' },
      { num: 5, title: 'Daily Video Backups', desc: 'Revisit any class anytime. HD session recordings, notes, and code repositories available 24/7.' },
      { num: 6, title: 'Dedicated Doubt Clearance', desc: 'Never get stuck on an error. Join our morning & evening mentor desks for 1-on-1 code debugging.' },
    ],
    hiringTitle: '50+ Top IT Companies Hire Our Alumni',
    viewPlacements: 'Explore Verified Placements & Alum Profiles →',
  },
  te: {
    heroBadge: 'ప్రారంభం 2015 • విశ్వసనీయ సాఫ్ట్‌వేర్ ట్రైనింగ్ & ప్లేస్‌మెంట్ ఇన్‌స్టిట్యూట్',
    heroTitleMain: 'ఉద్యోగానికి సిద్ధమయ్యే టెక్ నేర్చుకోండి.',
    heroTitleGradient: 'టాప్ MNCలలో స్థిరపడండి.',
    heroSubtitle: 'తాజా గ్రాడ్యుయేట్లు, వర్కింగ్ ప్రొఫెషనల్స్ మరియు నాన్-ఐటీ విద్యార్థుల కోసం ప్రత్యేక శిక్షణ. రియల్-టైమ్ మెంటార్లతో ఫుల్ స్టాక్, టెస్టింగ్ మరియు క్లౌడ్ నేర్చుకోండి.',
    checkLive: 'క్లాస్‌రూమ్ & ఆన్‌లైన్ ఇంటరాక్టివ్ లైవ్ బ్యాచ్‌లు',
    checkPlacement: '100% ప్లేస్‌మెంట్ సహాయం & 50+ రిక్రూటింగ్ కంపెనీలు',
    checkFaculty: '10+ ఏళ్ల అనుభవజ్ఞులైన రియల్-టైమ్ ఫ్యాకల్టీ',
    checkStudents: '1,000+ విజయవంతంగా ప్లేస్ అయిన విద్యార్థులు',
    exploreCourses: 'కోర్సులను అన్వేషించండి',
    bookDemo: 'ఉచిత డెమో బుక్ చేయండి',
    story: 'మా 2015 ప్రయాణం',
    placedTopTech: 'టాప్ MNCలలో ప్లేస్ అయ్యారు',
    studentsTrained: 'శిక్షణ పొందిన విద్యార్థులు',
    yearsLegacy: 'సంవత్సరాల అనుభవం',
    hiringPartners: 'హైరింగ్ భాగస్వాములు',
    highestPackage: 'అత్యధిక ప్యాకేజీ',
    allCourses: 'అన్ని కోర్సులు',
    fullStack: 'ఫుల్ స్టాక్',
    pythonJava: 'పైథాన్ & జావా',
    testingQA: 'టెస్టింగ్ QA',
    coursesTitle: 'ట్రెండింగ్ సాఫ్ట్‌వేర్ ప్రోగ్రామ్‌లు',
    pillarsTitle: 'మీ ఐటీ కెరీర్ కోసం హమోటెక్‌ను ఎందుకు ఎంచుకోవాలి?',
    pillarsSubtitle: '2015 నుండి నిరంతర నాణ్యతతో కూడిన నిరూపితమైన శిక్షణా విధానం.',
    pillars: [
      { num: 1, title: 'రియల్-టైమ్ ఇండస్ట్రీ ఫ్యాకల్టీ', desc: 'ప్రతి ట్రైనర్ 10+ ఏళ్ల అనుభవం ఉన్న యాక్టివ్ సాఫ్ట్‌వేర్ టెక్ లీడ్.' },
      { num: 2, title: '100% ప్లేస్‌మెంట్ సెల్', desc: 'రెజ్యూమ్ తయారీ, మాక్ ఇంటర్వ్యూలు మరియు రిక్రూట్‌మెంట్ డ్రైవ్‌ల సమన్వయం.' },
      { num: 3, title: 'ఇంటరాక్టివ్ కోడింగ్ ల్యాబ్ & LMS', desc: 'లైవ్ టెస్ట్ కేస్‌లతో బిల్ట్-ఇన్ వెబ్ ఐడీఈలో నేరుగా కోడ్ రాయండి.' },
      { num: 4, title: 'ప్రత్యక్ష ఎంటర్‌ప్రైజ్ ప్రాజెక్ట్‌లు', desc: 'మీ రెజ్యూమ్‌ను ప్రత్యేకంగా నిలిపే 4+ క్యాప్‌స్టోన్ ప్రాజెక్ట్‌ల నిర్మాణం.' },
      { num: 5, title: 'రోజువారీ వీడియో బ్యాకప్‌లు', desc: 'ఏ క్లాస్‌ను అయినా ఎప్పుడైనా రివైజ్ చేసుకోండి. 24/7 రికార్డింగ్‌లు అందుబాటులో ఉంటాయి.' },
      { num: 6, title: 'డౌట్ క్లియరింగ్ సపోర్ట్', desc: '1-ఆన్-1 కోడ్ డీబగ్గింగ్ కోసం మార్నింగ్ & ఈవెనింగ్ మెంటార్ డెస్క్.' },
    ],
    hiringTitle: 'మా విద్యార్థులను రిక్రూట్ చేసుకునే 50+ ప్రముఖ కంపెనీలు',
    viewPlacements: 'ధృవీకరించబడిన ప్లేస్‌మెంట్ వివరాలు చూడండి →',
  },
  ta: {
    heroBadge: 'துவக்கம் 2015 • முன்னணி மென்பொருள் பயிற்சி & வேலைவாய்ப்பு நிறுவனம்',
    heroTitleMain: 'வேலைவாய்ப்புக்கு தயாராகும் தொழில்நுட்பம்.',
    heroTitleGradient: 'முன்னணி MNC நிறுவனங்களில் வேலை பெறுங்கள்.',
    heroSubtitle: 'பட்டதாரிகள், பணிபுரிவோர் மற்றும் IT துறைக்கு மாற விரும்புவோருக்கான தொழில்முறை பயிற்சி. 100% வேலைவாய்ப்பு வழிகாட்டுதலுடன் முழு அடுக்கு மற்றும் ஆட்டோமேஷன் கற்கலாம்.',
    checkLive: 'வகுப்பறை & நேரடி இணையவழி வகுப்புகள்',
    checkPlacement: '100% வேலைவாய்ப்பு ஆதரவு & 50+ நிறுவனங்கள்',
    checkFaculty: '10+ ஆண்டுகள் அனுபவம் வாய்ந்த பயிற்றுநர்கள்',
    checkStudents: '1,000+ பணியமர்த்தப்பட்ட மாணவர்கள்',
    exploreCourses: 'படிப்புகளைப் பாருங்கள்',
    bookDemo: 'இலவச டெமோ பதிவு',
    story: 'எங்கள் 2015 கதை',
    placedTopTech: 'முன்னணி நிறுவனங்களில் பணியமர்த்தல்',
    studentsTrained: 'பயிற்சி பெற்ற மாணவர்கள்',
    yearsLegacy: 'ஆண்டுகள் அனுபவம்',
    hiringPartners: 'பணியமர்த்தும் நிறுவனங்கள்',
    highestPackage: 'அதிகபட்ச ஊதியம்',
    allCourses: 'அனைத்து படிப்புகள்',
    fullStack: 'முழு அடுக்கு',
    pythonJava: 'பைதான் & ஜாவா',
    testingQA: 'சோதனை (QA)',
    coursesTitle: 'பிரபலமான மென்பொருள் பயிற்சிகள்',
    pillarsTitle: 'உங்கள் IT வாழ்க்கைக்கு ஹமோடெக் நிறுவனத்தை ஏன் தேர்வு செய்ய வேண்டும்?',
    pillarsSubtitle: '2015 முதல் நிரூபிக்கப்பட்ட வெற்றிகரமான கற்பித்தல் முறைகள்.',
    pillars: [
      { num: 1, title: 'நேரடி தொழில்முறை பயிற்றுநர்கள்', desc: '10+ ஆண்டுகள் அனுபவம் கொண்ட மென்பொருள் தலைவர்களால் பயிற்சி அளிக்கப்படுகிறது.' },
      { num: 2, title: '100% வேலைவாய்ப்பு மையம்', desc: 'சுயவிவரம் தயாரித்தல், நேர்காணல் அழைப்புகள் மற்றும் நிறுவன வேலைவாய்ப்பு இயக்கங்கள்.' },
      { num: 3, title: 'நேரடி குறியீட்டு ஆய்வகம் & LMS', desc: 'உடனடி சோதனை முடிவுகளுடன் இணையதளத்தில் நேரடியாக குறியீட்டை எழுதி இயக்கலாம்.' },
      { num: 4, title: 'நேரடி நிறுவன திட்டங்கள்', desc: 'உங்கள் திறமையை வெளிப்படுத்தும் 4+ திட்டங்களை உருவாக்கி இணையத்தில் நிறுவவும்.' },
      { num: 5, title: 'தினசரி காணொளி பதிவுகள்', desc: 'எப்போது வேண்டுமானாலும் பாடங்களை மீண்டும் பார்க்கலாம். 24/7 காணொளிகள் கிடைக்கின்றன.' },
      { num: 6, title: 'சந்தேக நிவர்த்தி மையம்', desc: 'பிழைகளைத் தீர்க்க தினசரி காலை மற்றும் மாலை நேரடி வழிகாட்டல்.' },
    ],
    hiringTitle: '50+ முன்னணி IT நிறுவனங்கள் எங்கள் மாணவர்களை பணியமர்த்துகின்றன',
    viewPlacements: 'பணியமர்த்தப்பட்ட மாணவர்கள் விவரங்களைக் காண்க →',
  },
  ms: {
    heroBadge: 'Ditubuhkan 2015 • Institut Latihan Perisian & Penempatan Kerja Dipercayai',
    heroTitleMain: 'Kuasai Teknologi Sedia Kerja.',
    heroTitleGradient: 'Dapatkan Kerjaya di MNC Terkemuka.',
    heroSubtitle: 'Latihan industri untuk Graduan Baru, Profesional Bekerja, dan Pelajar Bukan IT yang ingin beralih ke bidang IT. Kuasai pembangunan full-stack, automasi QA, dan teknologi awan dengan bimbingan mentor berpengalaman serta sokongan penempatan 100%.',
    checkLive: 'Kumpulan Bilik Darjah & Pembelajaran Langsung Dalam Talian',
    checkPlacement: '100% Bantuan Penempatan & 50+ Rakan Pengambilan',
    checkFaculty: 'Tenaga Pengajar Industri Sebenar (10+ Tahun Pengalaman)',
    checkStudents: 'Lebih 1,000+ Pelajar Berjaya Ditempatkan',
    exploreCourses: 'Terokai Kursus',
    bookDemo: 'Tempah Demo Percuma',
    story: 'Kisah 2015 Kami',
    placedTopTech: 'Ditempatkan di MNC Global',
    studentsTrained: 'Pelajar Dilatih',
    yearsLegacy: 'Tahun Pengalaman',
    hiringPartners: 'Rakan Pengambilan',
    highestPackage: 'Pakej Tertinggi',
    allCourses: 'Semua Kursus',
    fullStack: 'Full Stack',
    pythonJava: 'Python & Java',
    testingQA: 'Ujian QA',
    coursesTitle: 'Program Perisian Popular & Terkini',
    pillarsTitle: 'Mengapa Memilih Hamotech untuk Kerjaya Teknologi Anda',
    pillarsSubtitle: 'Metodologi latihan terbukti yang dipercayai oleh graduan kolej dan profesional IT sejak 2015.',
    pillars: [
      { num: 1, title: 'Tenaga Pengajar Industri Sebenar', desc: 'Setiap pengajar adalah peneraju perisian aktif dengan 10+ tahun pengalaman membina aplikasi pengeluaran enterprise.' },
      { num: 2, title: 'Unit Penempatan 100%', desc: 'Penyelaras penempatan berdedikasi membimbing pembinaan resume, temuduga olok-olok, dan sesi pengambilan kerja.' },
      { num: 3, title: 'Makmal Pengekodan Interaktif & LMS', desc: 'Tulis kod secara langsung dalam IDE web kami dengan pengesahan kes ujian serta-merta.' },
      { num: 4, title: 'Projek Perusahaan Langsung', desc: 'Bina dan terbitkan 4+ projek capstone dari awal yang menyerlahkan profil GitHub dan resume anda.' },
      { num: 5, title: 'Sandaran Video Harian', desc: 'Ulang kaji kelas pada bila-bila masa. Rakaman sesi HD, nota dan repositori kod tersedia 24/7.' },
      { num: 6, title: 'Pembersihan Keraguan Khusus', desc: 'Jangan terperangkap dengan ralat kod. Sertai meja mentor pagi & petang untuk nyahpepijat kod secara 1-lawan-1.' },
    ],
    hiringTitle: '50+ Syarikat IT Terkemuka Mengambil Graduan Kami',
    viewPlacements: 'Terokai Penempatan Terverifikasi & Profil Alumni →',
  },
};

/**
 * Lightweight scroll-triggered number count-up for trust metrics.
 */
const AnimatedStatValue: React.FC<{
  target: number;
  prefix?: string;
  suffix?: string;
  formatLocale?: boolean;
}> = ({ target, prefix = '', suffix = '', formatLocale = false }) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const durationMs = 1100;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / durationMs, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, target]);

  const formatted = formatLocale ? display.toLocaleString('en-IN') : String(display);
  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const HomePage: React.FC = () => {
  const { currentLanguage } = useLanguage();
  const t = HOME_I18N[currentLanguage] || HOME_I18N.en;
  const [data, setData] = useState<HomePageData | null>(null);
  const [, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  useEffect(() => {
    publicService.getHomePage()
      .then((res) => setData(res))
      .catch((err) => console.error("Failed to load home page data", err))
      .finally(() => setLoading(false));
  }, []);

  // Filter courses based on active category
  const filteredCourses = (data?.popular_courses || []).filter((course) => {
    if (activeCategory === 'all') return true;
    if (activeCategory === 'fullstack') return course.slug.includes('stack') || course.slug.includes('python') || course.slug.includes('java');
    if (activeCategory === 'testing') return course.slug.includes('test');
    if (activeCategory === 'programming') return course.slug.includes('python') || course.slug.includes('java');
    return true;
  });

  const pillars = t.pillars;

  return (
    <div className="space-y-16 py-8 pb-20">
      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-br from-white via-white to-red-50/40 rounded-3xl p-6 sm:p-10 lg:p-12 border border-[#E5E7EB] shadow-sm relative overflow-hidden">
          {/* Subtle glow background */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-100/50 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-rose-100/30 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
            {/* Left Column: Headlines & Pillars (Span 7) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF1F1] border border-[#FEE2E2] text-[#E52320] text-xs font-bold tracking-wide uppercase">
                <span className="w-2 h-2 rounded-full bg-[#E52320] animate-pulse" />
                <span>{currentLanguage === 'en' && data?.hero?.badge ? data.hero.badge : t.heroBadge}</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#111827] tracking-tight leading-[1.12]">
                {currentLanguage === 'en' && data?.hero?.title ? (
                  <span className="bg-gradient-to-r from-[#111827] via-[#111827] to-[#E52320] bg-clip-text text-transparent">
                    {data.hero.title}
                  </span>
                ) : (
                  <>
                    {t.heroTitleMain}<br />
                    <span className="bg-gradient-to-r from-[#E52320] to-[#FF4B47] bg-clip-text text-transparent">
                      {t.heroTitleGradient}
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-xl">
                {currentLanguage === 'en' && data?.hero?.subtitle ? data.hero.subtitle : t.heroSubtitle}
              </p>

              {/* Highlights Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-gray-700 font-semibold pt-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.checkLive}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.checkPlacement}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.checkFaculty}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t.checkStudents}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#courses"
                  className="px-6 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white text-sm font-bold rounded-xl shadow-md shadow-red-500/20 hover:shadow-lg transition flex items-center gap-2 group"
                >
                  <span>{t.exploreCourses}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </a>
                <Link
                  to="/contact"
                  className="px-6 py-3.5 bg-red-50 hover:bg-red-100 text-[#E52320] border border-red-200 text-sm font-bold rounded-xl transition shadow-xs flex items-center gap-2"
                >
                  <Play className="w-4 h-4 text-[#E52320] fill-[#E52320]/20" />
                  <span>{t.bookDemo}</span>
                </Link>
                <Link
                  to="/about"
                  className="px-5 py-3.5 bg-white border border-[#D1D5DB] text-[#374151] hover:border-[#9CA3AF] hover:bg-gray-50 text-sm font-semibold rounded-xl transition shadow-xs flex items-center gap-2"
                >
                  <span>{t.story}</span>
                </Link>
              </div>

              {/* Social Proof Strip */}
              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-[#6B7280] border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80"
                      alt="Student"
                      className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=80&q=80"
                      alt="Student"
                      className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80"
                      alt="Student"
                      className="w-7 h-7 rounded-full border-2 border-white object-cover"
                    />
                    <div className="w-7 h-7 rounded-full bg-[#E52320] text-white font-bold text-[10px] flex items-center justify-center border-2 border-white">
                      1000+
                    </div>
                  </div>
                  <span className="font-semibold text-gray-700">{t.placedTopTech}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="font-bold text-gray-800">4.9 / 5 Rating</span>
                </div>

                <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Highest CTC ₹12 LPA</span>
                </div>
              </div>
            </motion.div>

            {/* Right Column: Attractive Boy & Girl EdTech Hero Photo with Floating Badges */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 relative flex justify-center"
            >
              <div className="relative w-full max-w-lg">
                {/* Outer Glow frame */}
                <div className="relative rounded-3xl p-2.5 bg-gradient-to-tr from-[#FEE2E2] via-white to-[#FEE2E2] shadow-2xl shadow-red-500/15">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] sm:aspect-[5/4] bg-gray-100">
                    <img
                      src="/assets/hero-students.jpg"
                      alt="Hamotech Students Learning - Boy and Girl with Laptop"
                      className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        if (!target.src.includes('collab')) {
                          target.src = '/assets/hero-students-collab.jpg';
                        } else {
                          target.src = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80';
                        }
                      }}
                    />
                    {/* Subtle gradient vignette at bottom */}
                    <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-5">
                      <div className="space-y-0.5">
                        <p className="text-white text-xs font-bold drop-shadow-sm flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>Industry-Ready Classroom &amp; Live Online Mentorship</span>
                        </p>
                        <p className="text-gray-300 text-[11px]">
                          1,000+ Students Transformed into Software Engineers
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Badge 1: 100% Placement Assistance (Top Right) */}
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-3.5 -right-3.5 sm:-right-5 bg-white/95 backdrop-blur-md border border-[#FEE2E2] shadow-xl rounded-2xl p-3 sm:p-3.5 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FFF1F1] text-[#E52320] flex items-center justify-center shrink-0 border border-red-100">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-900 leading-tight">100% Placement</p>
                    <p className="text-[10px] text-gray-500 font-semibold">Assistance Guaranteed</p>
                  </div>
                </motion.div>

                {/* Floating Badge 2: CTC & Hiring Partners (Bottom Left) */}
                <motion.div
                  animate={{ y: [0, 6, 0] }}
                  transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                  className="absolute -bottom-4 -left-3.5 sm:-left-5 bg-white/95 backdrop-blur-md border border-gray-100 shadow-xl rounded-2xl p-3 sm:p-3.5 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-100">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-black text-gray-900 leading-tight">Highest ₹12 LPA</p>
                    <p className="text-[10px] text-emerald-600 font-bold">50+ Hiring Partners</p>
                  </div>
                </motion.div>

                {/* Floating Badge 3: 4.9 Star Rating (Top Left) */}
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                  className="hidden sm:flex absolute top-6 -left-4 bg-white/95 backdrop-blur-md border border-gray-100 shadow-lg rounded-2xl px-3 py-2 items-center gap-2"
                >
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] font-bold text-gray-800">4.9 / 5.0</span>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Trust Statistics Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="bg-white rounded-2xl p-6 md:p-8 border border-[#E5E7EB] shadow-xs"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center border border-red-100 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">{t.studentsTrained}</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">
                  {data?.trust_stats?.students_trained ? (
                    data.trust_stats.students_trained
                  ) : (
                    <AnimatedStatValue target={1000} suffix="+" formatLocale />
                  )}
                </span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">{t.yearsLegacy}</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">
                  {data?.trust_stats?.years_experience ? (
                    `${data.trust_stats.years_experience} Yrs`
                  ) : (
                    <>Since <AnimatedStatValue target={2015} /></>
                  )}
                </span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">{t.hiringPartners}</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">
                  {data?.trust_stats?.hiring_partners ? (
                    `${data.trust_stats.hiring_partners} MNCs`
                  ) : (
                    <AnimatedStatValue target={50} suffix="+ MNCs" />
                  )}
                </span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="flex items-center gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs text-gray-500 font-medium block leading-none mb-1.5">{t.highestPackage}</span>
                <span className="text-2xl md:text-3xl font-black text-gray-900">
                  {data?.placements?.highest_package ? (
                    data.placements.highest_package
                  ) : (
                    <AnimatedStatValue target={12} prefix="₹" suffix=" LPA" />
                  )}
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* 3. Who We Train - 3 Key Transformation Cohorts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto space-y-2"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            Empowering Every Aspirant
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            Who Can Join Hamotech LMS?
          </h2>
          <p className="text-sm text-gray-600">
            Since 2015, our specialized training has transformed over 1,000+ candidates across three core backgrounds.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Track 1: Fresh Graduates */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0 }}
            className="bg-white rounded-3xl p-8 border border-gray-200 shadow-xs hover:border-red-200 hover:shadow-lg transition-all space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Fresh Graduates</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              For B.Tech, BCA, MCA, and B.Sc passouts who want to bypass campus placement limits and crack
              direct software engineer jobs at top tech corporations.
            </p>
            <ul className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Industry-ready full-stack portfolio</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Aptitude, coding &amp; mock HR interviews</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Direct interview referrals across 50+ MNCs</span>
              </li>
            </ul>
          </motion.div>

          {/* Track 2: Working Professionals */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-3xl p-8 border border-gray-200 shadow-xs hover:border-red-200 hover:shadow-lg transition-all space-y-4"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Working Professionals</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              For professionals stuck in legacy technologies, support, or manual QA roles looking to jump
              into high-demand Full-Stack, Cloud &amp; DevOps with 50% to 150% salary hikes.
            </p>
            <ul className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Flexible morning, evening &amp; weekend live batches</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Modern microservices &amp; cloud architectures</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Resume rebranding for senior tech lead roles</span>
              </li>
            </ul>
          </motion.div>

          {/* Track 3: Non-Tech Students Switching to IT */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-3xl p-8 border-2 border-red-200 shadow-md hover:shadow-xl transition-all space-y-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 bg-[#E52320] text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl">
              Zero to Hero Track
            </div>
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-[#E52320] flex items-center justify-center">
              <Code2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Non-Tech Students to IT</h3>
            <p className="text-xs text-gray-600 leading-relaxed">
              From Mechanical, Civil, Commerce, B.Sc, or career breaks. Absolutely zero prior programming
              experience needed. We guide you step-by-step with patient 1-on-1 mentors.
            </p>
            <ul className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Zero-jargon programming logic &amp; foundations</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Daily interactive doubt clearance labs</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Over 350+ non-tech alumni successfully placed</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </section>

      {/* 4. Featured Courses Grid with Category Tabs & Scroll 3D Flip Animation */}
      <section id="courses" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#E52320] block mb-1">
              Job-Oriented Curriculum
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
              {t.coursesTitle}
            </h2>
          </div>

          {/* Category Tabs with animated active pill */}
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            {[
              { id: 'all', label: t.allCourses },
              { id: 'fullstack', label: t.fullStack },
              { id: 'programming', label: t.pythonJava },
              { id: 'testing', label: t.testingQA },
            ].map((tab) => {
              const isActive = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`relative px-3.5 py-2 rounded-xl transition cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeCourseCategoryPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#E52320] rounded-xl shadow-xs -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Course Cards Grid with 3D Scroll Flip Reveal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredCourses.map((course, idx) => (
            <CourseFlipCard
              key={`${activeCategory}-${course.id}`}
              course={course}
              index={idx}
              fallbackImage={COURSE_IMAGE_FALLBACKS[course.slug] || '/assets/courses/python.jpg'}
            />
          ))}
        </div>
      </section>

      {/* 5. Why Choose Hamotech - 6 Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto space-y-2"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[#E52320]">
            The Hamotech Methodology
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-gray-900">
            {t.pillarsTitle}
          </h2>
          <p className="text-sm text-gray-600">
            {t.pillarsSubtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((pillar, idx) => (
            <motion.div
              key={pillar.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="bg-white p-6 rounded-2xl border border-gray-200 shadow-xs hover:border-red-200 hover:shadow-md transition-all space-y-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-red-50 text-[#E52320] flex items-center justify-center font-bold group-hover:scale-110 group-hover:bg-[#E52320] group-hover:text-white transition-all duration-300">
                {pillar.num}
              </div>
              <h4 className="font-bold text-base text-gray-900">{pillar.title}</h4>
              <p className="text-xs text-gray-600 leading-relaxed">{pillar.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 7. Hiring Partners Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-xl mx-auto"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Our Placements Network
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 mt-1">
            {t.hiringTitle}
          </h2>
        </motion.div>

        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 items-center justify-items-center">
            {['TCS', 'Infosys', 'Wipro', 'Cognizant', 'Accenture', 'Capgemini', 'HCL Tech', 'Tech Mahindra'].map((company, idx) => (
              <motion.div
                key={company}
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -3, scale: 1.03 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="w-full py-4 px-3 bg-gray-50 rounded-xl border border-gray-100 text-center font-extrabold text-sm text-gray-700 hover:text-[#E52320] hover:bg-red-50 hover:border-red-100 transition cursor-default"
              >
                {company}
              </motion.div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link
              to="/placements"
              className="text-xs font-bold text-[#E52320] hover:underline inline-flex items-center gap-1"
            >
              <span>{t.viewPlacements}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 8. Call To Action Footer Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden"
        >
          <div className="space-y-3 text-center md:text-left relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider bg-red-600/30 text-red-400 border border-red-500/30 px-3 py-1 rounded-full">
              Speak With Senior Counselor
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Launch Your Software Career with Hamotech Today
            </h3>
            <p className="text-xs sm:text-sm text-gray-400 max-w-xl">
              Classes available in Classroom (Guduvanchery, Chennai) and Online Interactive Live mode.
              Call our counseling helpline at <strong>+91 9884166198</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 relative z-10">
            <a
              href="tel:+919884166198"
              className="px-6 py-3.5 bg-[#E52320] hover:bg-[#C51D1A] text-white font-bold text-sm rounded-xl shadow-md transition flex items-center gap-2"
            >
              <Phone className="w-4 h-4" />
              <span>Call +91 9884166198</span>
            </a>
            <Link
              to="/contact"
              className="px-6 py-3.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-semibold text-sm rounded-xl transition"
            >
              Book Free Demo
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
