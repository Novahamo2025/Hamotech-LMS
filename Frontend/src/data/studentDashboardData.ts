import { LanguageCode } from '../types';

export interface WebinarItem {
  id: string;
  topic: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  subtitle: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  speaker: string;
  speakerRole: string;
  date: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  timing: string;
  mode: string;
  badge: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  tags: string[];
  joinUrl?: string;
}

export interface WorkshopItem {
  id: string;
  topic: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  deliverable: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  duration: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  tools: string[];
  schedule: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  badge: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  seatsLeft: number;
}

export interface PlacedStudentHighlight {
  id: number;
  name: string;
  company: string;
  package: string;
  role: string;
  course: string;
  initials: string;
  image?: string;
  year: string;
}

export interface SupportContactInfo {
  phone: string;
  displayPhone: string;
  whatsapp: string;
  whatsappUrl: string;
  email: string;
  supportHours: {
    en: string;
    te: string;
    ta: string;
    ms?: string;
  };
  centers: {
    en: string[];
    te: string[];
    ta: string[];
    ms?: string[];
  };
}

// 1. DUMPABLE WEBINARS DATA
export const DASHBOARD_WEBINARS: WebinarItem[] = [
  {
    id: 'web_01',
    topic: {
      en: 'AI & Generative AI: Building Autonomous Agents with Python & LLMs',
      te: 'AI & జెనరేటివ్ AI: పైథాన్ & LLMలతో అటానమస్ ఏజెంట్ల నిర్మాణం',
      ta: 'AI & ஜெனரேடிவ் AI: பைதான் மற்றும் LLM மூலம் தானியங்கி முகவர்களை உருவாக்குதல்',
      ms: 'AI & AI Generatif: Membina Ejen Autonomi dengan Python & LLM',
    },
    subtitle: {
      en: 'Master function calling, prompt orchestration, and production API integration.',
      te: 'ఫంక్షన్ కాలింగ్, ప్రాంప్ట్ ఆర్కెస్ట్రేషన్ మరియు ప్రొడక్షన్ API ఇంటిగ్రేషన్ నేర్చుకోండి.',
      ta: 'ஃபங்ஷன் காலிங் மற்றும் ஏபிஐ ஒருங்கிணைப்பை நடைமுறையில் கற்கலாம்.',
      ms: 'Kuasai panggilan fungsi, orkestrasi prompt, dan integrasi API pengeluaran.',
    },
    speaker: 'Mr. Arun Kumar',
    speakerRole: 'Principal Cloud & AI Architect (12+ Yrs Exp)',
    date: {
      en: 'Saturday, Nov 29',
      te: 'శనివారం, నవంబర్ 29',
      ta: 'சனிக்கிழமை, நவம்பர் 29',
      ms: 'Sabtu, 29 Nov',
    },
    timing: '06:00 PM - 07:30 PM IST',
    mode: 'Interactive Live Class (Zoom/Meet)',
    badge: {
      en: 'Free for Enrolled Students',
      te: 'ఎన్‌రోల్ అయిన విద్యార్థులకు ఉచితం',
      ta: 'சேர்ந்த மாணவர்களுக்கு இலவசம்',
      ms: 'Percuma untuk Pelajar Berdaftar',
    },
    tags: ['Python', 'GenAI', 'LLM Agents', 'LangChain'],
    joinUrl: 'https://meet.google.com',
  },
  {
    id: 'web_02',
    topic: {
      en: 'Full Stack Cloud Architecture: Deploying Scalable MERN & Django to AWS',
      te: 'ఫుల్ స్టాక్ క్లౌడ్ ఆర్కిటెక్చర్: MERN & జాంగో అప్లికేషన్లను AWS లో డిప్లాయ్ చేయడం',
      ta: 'முழு அடுக்கு கிளவுட் கட்டமைப்பு: MERN மற்றும் ஜாங்கோவை AWS-ல் நிறுவுதல்',
      ms: 'Seni Bina Awan Full Stack: Menggunakan MERN & Django Boleh Skala di AWS',
    },
    subtitle: {
      en: 'CI/CD Pipelines, Docker containerization, and production PostgreSQL performance tuning.',
      te: 'CI/CD పైప్‌లైన్లు, డాకర్ కంటైనర్లు మరియు పోస్ట్‌గ్రెస్ డేటాబేస్ ట్యూనింగ్.',
      ta: 'CI/CD பைப்லைன்கள், டாக்கர் மற்றும் தயாரிப்பு தரவுத்தள உத்திகள்.',
      ms: 'Saluran Paip CI/CD, kontena Docker, dan penalaan prestasi PostgreSQL pengeluaran.',
    },
    speaker: 'Ms. Pooja Reddy',
    speakerRole: 'Senior DevOps & Cloud Specialist',
    date: {
      en: 'Sunday, Nov 30',
      te: 'ఆదివారం, నవంబర్ 30',
      ta: 'ஞாயிற்றுக்கிழமை, நவம்பர் 30',
      ms: 'Ahad, 30 Nov',
    },
    timing: '11:00 AM - 12:30 PM IST',
    mode: 'Live Studio Streaming',
    badge: {
      en: 'High-CTC Career Masterclass',
      te: 'హై-ప్యాకేజీ కెరీర్ మాస్టర్‌క్లాస్',
      ta: 'உயர் ஊதிய தொழில்முறை முதன்மை வகுப்பு',
      ms: 'Kelas Induk Kerjaya Gaji Tinggi',
    },
    tags: ['Full Stack', 'AWS', 'Docker', 'PostgreSQL'],
    joinUrl: 'https://meet.google.com',
  },
  {
    id: 'web_03',
    topic: {
      en: 'Crack Top Tier Tech Interviews: Live DSA, Problem Solving & Mock Tests',
      te: 'టాప్ టెక్ ఇంటర్వ్యూలు క్రాక్ చేయడం: లైవ్ DSA, సమస్య పరిష్కారం & మాక్ టెస్టులు',
      ta: 'முன்னணி நிறுவன நேர்காணல் வெற்றி: நேரடி DSA மற்றும் மாதிரி தேர்வுகள்',
      ms: 'Kuasai Temuduga Teknologi Terkemuka: DSA Langsung & Ujian Olok-olok',
    },
    subtitle: {
      en: 'Live walkthrough of coding round questions from Amazon, TCS Digital, and Infosys.',
      te: 'అమెజాన్, టీసీఎస్ డిజిటల్ మరియు ఇన్ఫోసిస్ కోడింగ్ రౌండ్ ప్రశ్నల ప్రత్యక్ష సాధన.',
      ta: 'அமேசான், டிசிஎஸ் மற்றும் இன்போசிஸ் நிறுவனங்களின் நேரடி குறியீட்டு பயிற்சி.',
      ms: 'Latihan langsung soalan pusingan pengaturcaraan daripada Amazon, TCS Digital, dan Infosys.',
    },
    speaker: 'Dr. Suresh Varma',
    speakerRole: 'Head of Technical Coaching & Assessments',
    date: {
      en: 'Next Wednesday, Dec 03',
      te: 'వచ్చే బుధవారం, డిసెంబర్ 03',
      ta: 'அடுத்த புதன்கிழமை, டிசம்பர் 03',
      ms: 'Rabu Depan, 03 Dis',
    },
    timing: '07:00 PM - 08:30 PM IST',
    mode: 'Interactive Live Coding Arena',
    badge: {
      en: 'Placement Gateway Series',
      te: 'ప్లేస్‌మెంట్ గేట్‌వే సిరీస్',
      ta: 'வேலைவாய்ப்பு நுழைவுத் தொடர்',
      ms: 'Siri Gerbang Penempatan Kerja',
    },
    tags: ['DSA', 'Algorithms', 'Interview Prep', 'Python/Java'],
    joinUrl: 'https://meet.google.com',
  },
];

// 2. DUMPABLE WORKSHOPS DATA
export const DASHBOARD_WORKSHOPS: WorkshopItem[] = [
  {
    id: 'ws_01',
    topic: {
      en: 'Build & Deploy a Production FinTech REST API in 3 Hours',
      te: '3 గంటల్లో ప్రొడక్షన్ ఫిన్‌టెక్ REST API నిర్మాణం మరియు డిప్లాయ్మెంట్',
      ta: '3 மணி நேரத்தில் நிதி தொழில்நுட்ப REST API உருவாக்கி நிறுவுதல்',
      ms: 'Bina & Terbitkan API REST FinTech Pengeluaran dalam 3 Jam',
    },
    deliverable: {
      en: 'Complete JWT authentication, payment gateway integration, and Swagger documentation.',
      te: 'JWT ప్రామాణీకరణ, పేమెంట్ గేట్‌వే ఇంటిగ్రేషన్ మరియు స్వాగర్ డాక్యుమెంటేషన్.',
      ta: 'JWT அங்கீகாரம், கட்டண நுழைவு மற்றும் ஏபிஐ ஆவணப்படுத்தல்.',
      ms: 'Pengesahan JWT lengkap, integrasi gerbang pembayaran, dan dokumentasi Swagger.',
    },
    duration: {
      en: '3 Hours Hands-On Sprint',
      te: '3 గంటల ప్రాక్టికల్ స్ప్రింట్',
      ta: '3 மணி நேர நேரடி பயிற்சி',
      ms: 'Pecutan Praktikal 3 Jam',
    },
    tools: ['Python', 'Django REST', 'PostgreSQL', 'Postman'],
    schedule: {
      en: 'Saturday, Dec 06 · 10:00 AM',
      te: 'శనివారం, డిసెంబర్ 06 · 10:00 AM',
      ta: 'சனிக்கிழமை, டிசம்பர் 06 · 10:00 AM',
      ms: 'Sabtu, 06 Dis · 10:00 AM',
    },
    badge: {
      en: 'Project Portfolio Verified',
      te: 'పోర్ట్‌ఫోలియో ప్రాజెక్ట్ సర్టిఫైడ్',
      ta: 'திட்ட போர்ட்ஃபோலியோ சான்றளிக்கப்பட்டது',
      ms: 'Portfolio Projek Disahkan',
    },
    seatsLeft: 14,
  },
  {
    id: 'ws_02',
    topic: {
      en: 'React 19 & TypeScript: Modern Enterprise Admin Dashboard Bootcamp',
      te: 'రియాక్ట్ 19 & టైప్‌స్క్రిప్ట్: మోడ్రన్ ఎంటర్‌ప్రైజ్ అడ్మిన్ డ్యాష్‌బోర్డ్ బూట్‌క్యాంప్',
      ta: 'ரியாக்ட் 19 & டைப்ஸ்கிரிப்ட்: நவீன நிறுவன டாஷ்போர்டு நேரடி பட்டறை',
      ms: 'React 19 & TypeScript: Bootcamp Papan Pemuka Pentadbir Moden',
    },
    deliverable: {
      en: 'Dark/Light mode UI, real-time charts, role-based auth guards, and responsive grid.',
      te: 'డార్క్/లైట్ మోడ్, రియల్-టైమ్ చార్ట్‌లు, రోల్ బేస్డ్ యాక్సెస్ మరియు రెస్పాన్సివ్ డిజైన్.',
      ta: 'டார்க் மோட், நேரடி வரைபடங்கள், பங்கு அடிப்படையிலான அணுகல் மற்றும் திரை வடிவமைப்பு.',
      ms: 'Mod gelap/cerah, carta masa nyata, sekatan akses berasaskan peranan, dan reka letak responsif.',
    },
    duration: {
      en: '4 Hours Guided Project',
      te: '4 గంటల గైడెడ్ ప్రాజెక్ట్',
      ta: '4 மணி நேர வழிகாட்டப்பட்ட திட்டம்',
      ms: 'Projek Bimbingan 4 Jam',
    },
    tools: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite'],
    schedule: {
      en: 'Sunday, Dec 07 · 02:00 PM',
      te: 'ఆదివారం, డిసెంబర్ 07 · 02:00 PM',
      ta: 'ஞாயிற்றுக்கிழமை, டிசம்பர் 07 · 02:00 PM',
      ms: 'Ahad, 07 Dis · 02:00 PM',
    },
    badge: {
      en: 'Certificate of Hands-On Completion',
      te: 'ప్రాక్టికల్ పూర్తి సర్టిఫికెట్',
      ta: 'நடைமுறை நிறைவுச் சான்றிதழ்',
      ms: 'Sijil Penyelesaian Praktikal',
    },
    seatsLeft: 8,
  },
  {
    id: 'ws_03',
    topic: {
      en: 'End-to-End Test Automation: Selenium + Cucumber BDD + GitHub Actions',
      te: 'ఎండ్-టు-ఎండ్ టెస్ట్ ఆటోమేషన్: సెలీనియం + కుకుంబర్ BDD + గిట్‌హబ్ యాక్షన్స్',
      ta: 'முழு தானியங்கி சோதனை: செலீனியம் + குக்கும்பர் BDD + கிட்ஹப் ஆக்ஷன்ஸ்',
      ms: 'Automasi Ujian Hujung-ke-Hujung: Selenium + Cucumber BDD + GitHub Actions',
    },
    deliverable: {
      en: 'Automated cross-browser test suite with HTML reports and continuous integration triggers.',
      te: 'HTML రిపోర్టులు మరియు నిరంతర ఇంటిగ్రేషన్‌తో క్రాస్-బ్రౌజర్ టెస్ట్ ఆటోమేషన్.',
      ta: 'HTML அறிக்கைகளுடன் கூடிய உலாவி தானியங்கி சோதனைத் தொகுப்பு.',
      ms: 'Suite ujian rentas pelayar automatik dengan laporan HTML dan pemicu integrasi berterusan.',
    },
    duration: {
      en: '3.5 Hours Sprint',
      te: '3.5 గంటల ప్రాక్టికల్ స్ప్రింట్',
      ta: '3.5 மணி நேர பயிற்சி',
      ms: 'Pecutan 3.5 Jam',
    },
    tools: ['Selenium', 'Java', 'Cucumber BDD', 'Jenkins/GitHub'],
    schedule: {
      en: 'Saturday, Dec 13 · 10:00 AM',
      te: 'శనివారం, డిసెంబర్ 13 · 10:00 AM',
      ta: 'சனிக்கிழமை, டிசம்பர் 13 · 10:00 AM',
      ms: 'Sabtu, 13 Dis · 10:00 AM',
    },
    badge: {
      en: 'Industry Standard QA Practice',
      te: 'ఇండస్ట్రీ స్టాండర్డ్ QA ప్రాక్టీస్',
      ta: 'தொழில்முறை தர சோதனை பயிற்சி',
      ms: 'Amalan QA Standard Industri',
    },
    seatsLeft: 19,
  },
];

// 3. DUMPABLE PLACEMENTS & RECENT HIRES DATA
export const DASHBOARD_PLACEMENTS: {
  stats: {
    highestPackage: string;
    placementRate: string;
    partnersCount: string;
    studentsPlaced: string;
  };
  recentStudents: PlacedStudentHighlight[];
  hiringPartners: string[];
} = {
  stats: {
    highestPackage: '₹12 LPA',
    placementRate: '90%+',
    partnersCount: '50+ Hiring Partners',
    studentsPlaced: '1,000+ Placed Students',
  },
  recentStudents: [
    {
      id: 1,
      name: 'Ravi Kumar',
      company: 'Infosys',
      package: '6.5 LPA',
      role: 'Python Full Stack Developer',
      course: 'Python Programming',
      initials: 'RK',
      year: '2025-2026',
    },
    {
      id: 2,
      name: 'Priya Sharma',
      company: 'TCS Digital',
      package: '7.2 LPA',
      role: 'Software Engineer',
      course: 'Python Basics & DSA',
      initials: 'PS',
      year: '2025-2026',
    },
    {
      id: 3,
      name: 'Karthik Muthu',
      company: 'Wipro Technologies',
      package: '5.8 LPA',
      role: 'Backend API Developer',
      course: 'Full Stack Development',
      initials: 'KM',
      year: '2025-2026',
    },
    {
      id: 4,
      name: 'Ananya Reddy',
      company: 'Accenture Cloud',
      package: '8.5 LPA',
      role: 'Cloud Solutions Associate',
      course: 'Java & Spring Boot',
      initials: 'AR',
      year: '2025-2026',
    },
    {
      id: 5,
      name: 'Rahul Varma',
      company: 'Capgemini',
      package: '7.0 LPA',
      role: 'Java Backend Engineer',
      course: 'Java Programming',
      initials: 'RV',
      year: '2025-2026',
    },
    {
      id: 6,
      name: 'Sneha Sundaram',
      company: 'Cognizant',
      package: '6.0 LPA',
      role: 'Automation QA Engineer',
      course: 'Software Testing QA',
      initials: 'SS',
      year: '2025-2026',
    },
  ],
  hiringPartners: [
    'TCS',
    'Infosys',
    'Wipro',
    'Cognizant',
    'Accenture',
    'Capgemini',
    'HCL Tech',
    'Tech Mahindra',
    'Amazon',
    'Oracle',
  ],
};

// 4. DUMPABLE CONTACT & STUDENT HELPLINE DATA
export const DASHBOARD_CONTACT: SupportContactInfo = {
  phone: '+919884166198',
  displayPhone: '+91 9884166198',
  whatsapp: '919884166198',
  whatsappUrl: 'https://wa.me/919884166198?text=Hello%20HAMOTECH%20LMS%20Support,%20I%20am%20a%20student%20and%20need%20assistance.',
  email: 'hamotechitsolution@gmail.com',
  supportHours: {
    en: 'Monday to Saturday: 08:00 AM - 08:30 PM IST',
    te: 'సోమవారం నుండి శనివారం: ఉదయం 08:00 నుండి రాత్రి 08:30 వరకు',
    ta: 'திங்கள் முதல் சனி வரை: காலை 08:00 முதல் இரவு 08:30 வரை',
    ms: 'Isnin hingga Sabtu: 08:00 PG - 08:30 PTG SGT/IST',
  },
  centers: {
    en: [
      'Classroom Hub: #42 Software Corridor, Guindy, Chennai',
      'Training Center: Tech Park Road, Madhapur, Hyderabad',
      'Interactive Live Online Batches across India & Singapore',
    ],
    te: [
      'క్లాస్‌రూమ్ ట్రైనింగ్: గుండీ, చెన్నై సాఫ్ట్‌వేర్ కారిడార్',
      'ట్రైనింగ్ సెంటర్: టెక్ పార్క్ రోడ్, మాదాపూర్, హైదరాబాద్',
      'ఆల్ ఇండియా & సింగపూర్ ఇంటరాక్టివ్ లైవ్ ఆన్‌లైన్ బ్యాచ్‌లు',
    ],
    ta: [
      'நேரடி வகுப்பு மையம்: கிண்டி மென்பொருள் வளாகம், சென்னை',
      'பயிற்சி மையம்: டெக் பார்க் சாலை, மாதப்பூர், ஹைதராபாத்',
      'இந்தியா & சிங்கப்பூர் நேரடி இணையவழி வகுப்புகள்',
    ],
    ms: [
      'Pusat Bilik Darjah: #42 Software Corridor, Guindy, Chennai',
      'Pusat Latihan: Tech Park Road, Madhapur, Hyderabad',
      'Kumpulan Pembelajaran Langsung Dalam Talian Merentasi Singapura & India',
    ],
  },
};
