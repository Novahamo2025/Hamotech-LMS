import { LanguageCode } from '../types';

export interface PublicLayoutStrings {
  establishedNote: string;
  joinWhatsapp: string;
  callPrefix: string;
  footerBio: string;
  footerLegacyBadge: string;
  socialHeading: string;
  popularCoursesTitle: string;
  popularCourseLinks: {
    mern: string;
    python: string;
    java: string;
    testing: string;
    cloud: string;
    dataAi: string;
    nonTech: string;
  };
  quickNavTitle: string;
  quickNavLinks: {
    home: string;
    aboutStory: string;
    exploreAll: string;
    placementCell: string;
    successStories: string;
    counselingDesk: string;
    studentPortal: string;
  };
  contactLocationTitle: string;
  callCounseling: string;
  admissionsEmail: string;
  trainingCenter: string;
  centerAddress: string;
  viewGoogleMaps: string;
  hoursMain: string;
  hoursSun: string;
  allRightsReserved: string;
  footerBottomTagline: string;
  footerAbout: string;
  footerContact: string;
  footerMap: string;
}

export const PUBLIC_LAYOUT_I18N: Record<LanguageCode, PublicLayoutStrings> = {
  en: {
    establishedNote: 'Started in 2015 • 1000+ Students Trained & Succeeded',
    joinWhatsapp: 'Join WhatsApp Channel',
    callPrefix: 'Call',
    footerBio:
      'Started in 2015, Hamotech IT Solutions has been delivering premier software training and placement coaching. We specialize in empowering fresh graduates, working professionals, and non-tech students looking to switch into high-demand IT careers.',
    footerLegacyBadge: '1000+ Students Trained & Successfully Placed Since 2015',
    socialHeading: 'Connect With Us On Social Media',
    popularCoursesTitle: 'Job-Oriented Courses',
    popularCourseLinks: {
      mern: 'Full Stack Web (MERN Stack)',
      python: 'Full Stack Python & Django',
      java: 'Full Stack Java & Spring Boot',
      testing: 'Software Testing & Selenium QA',
      cloud: 'Cloud Computing & DevOps (AWS/Azure)',
      dataAi: 'Data Science & AI Analytics',
      nonTech: 'Non-Tech to IT Transition Track',
    },
    quickNavTitle: 'Quick Navigation',
    quickNavLinks: {
      home: 'Home',
      aboutStory: 'About Us (Our 2015 Story)',
      exploreAll: 'Explore All Courses',
      placementCell: 'Placement Cell & Companies',
      successStories: 'Student Success Stories',
      counselingDesk: 'Contact & Counseling Desk',
      studentPortal: 'Student LMS Portal',
    },
    contactLocationTitle: 'Contact & Location',
    callCounseling: 'Call / Counseling',
    admissionsEmail: 'Admissions Email',
    trainingCenter: 'Training Center',
    centerAddress: 'Guduvanchery, Chennai, Tamil Nadu – 603202',
    viewGoogleMaps: 'View on Google Maps',
    hoursMain: 'Mon – Sat: 8:00 AM – 8:30 PM',
    hoursSun: 'Sunday: 9:00 AM – 2:00 PM',
    allRightsReserved: 'All rights reserved.',
    footerBottomTagline:
      'Empowering Graduates, Working Professionals & Non-Tech Career Switchers to IT.',
    footerAbout: 'About',
    footerContact: 'Contact',
    footerMap: 'Map',
  },
  te: {
    establishedNote: '2015 లో ప్రారంభం • 1000+ విద్యార్థులు శిక్షణ & విజయం',
    joinWhatsapp: 'WhatsApp ఛానెల్‌లో చేరండి',
    callPrefix: 'కాల్ చేయండి',
    footerBio:
      '2015 లో ప్రారంభమైన హమోటెక్ ఐటీ సొల్యూషన్స్ అత్యుత్తమ సాఫ్ట్‌వేర్ శిక్షణ మరియు ప్లేస్‌మెంట్ కోచింగ్ అందిస్తోంది. తాజా గ్రాడ్యుయేట్లు, వర్కింగ్ ప్రొఫెషనల్స్ మరియు నాన్-టెక్ విద్యార్థులను ఐటీ కెరీర్లలోకి నడిపించడం మా ప్రత్యేకత.',
    footerLegacyBadge: '2015 నుండి 1000+ విద్యార్థులకు శిక్షణ & విజయవంతమైన ప్లేస్‌మెంట్స్',
    socialHeading: 'సోషల్ మీడియాలో మమ్మల్ని ఫాలో అవ్వండి',
    popularCoursesTitle: 'ఉద్యోగ ఆధారిత కోర్సులు',
    popularCourseLinks: {
      mern: 'ఫుల్ స్టాక్ వెబ్ (MERN స్టాక్)',
      python: 'ఫుల్ స్టాక్ పైథాన్ & జాంగో',
      java: 'ఫుల్ స్టాక్ జావా & స్ప్రింగ్ బూట్',
      testing: 'సాఫ్ట్‌వేర్ టెస్టింగ్ & సెలీనియం QA',
      cloud: 'క్లౌడ్ కంప్యూటింగ్ & DevOps (AWS/Azure)',
      dataAi: 'డేటా సైన్స్ & AI అనలిటిక్స్',
      nonTech: 'నాన్-టెక్ నుండి ఐటీ ట్రాన్సిషన్ ట్రాక్',
    },
    quickNavTitle: 'క్విక్ నావిగేషన్',
    quickNavLinks: {
      home: 'హోమ్',
      aboutStory: 'మా గురించి (2015 ప్రయాణం)',
      exploreAll: 'అన్ని కోర్సులు చూడండి',
      placementCell: 'ప్లేస్‌మెంట్ సెల్ & కంపెనీలు',
      successStories: 'విద్యార్థుల విజయగాథలు',
      counselingDesk: 'సంప్రదించండి & కౌన్సెలింగ్ డెస్క్',
      studentPortal: 'స్టూడెంట్ LMS పోర్టల్',
    },
    contactLocationTitle: 'సంప్రదింపు & చిరునామా',
    callCounseling: 'కాల్ / కౌన్సెలింగ్',
    admissionsEmail: 'అడ్మిషన్ల ఇమెయిల్',
    trainingCenter: 'ట్రైనింగ్ సెంటర్',
    centerAddress: 'గుడువాంచేరి, చెన్నై, తమిళనాడు – 603202',
    viewGoogleMaps: 'Google Maps లో చూడండి',
    hoursMain: 'సోమ – శని: ఉదయం 8:00 – రాత్రి 8:30',
    hoursSun: 'ఆదివారం: ఉదయం 9:00 – మధ్యాహ్నం 2:00',
    allRightsReserved: 'అన్ని హక్కులు ప్రత్యేకించబడినవి.',
    footerBottomTagline:
      'గ్రాడ్యుయేట్లు, వర్కింగ్ ప్రొఫెషనల్స్ & నాన్-టెక్ అభ్యర్థులను ఐటీ వైపు నడిపిస్తున్నాము.',
    footerAbout: 'మా గురించి',
    footerContact: 'సంప్రదించండి',
    footerMap: 'మ్యాప్',
  },
  ta: {
    establishedNote: '2015 இல் துவக்கம் • 1000+ மாணவர்கள் பயிற்சி & வெற்றி',
    joinWhatsapp: 'WhatsApp சேனலில் சேரவும்',
    callPrefix: 'அழைக்கவும்',
    footerBio:
      '2015 இல் தொடங்கப்பட்ட ஹமோடெக் ஐடி சொல்யூஷன்ஸ் தரமான மென்பொருள் பயிற்சி மற்றும் வேலைவாய்ப்பு வழிகாட்டலை வழங்குகிறது. பட்டதாரிகள், பணிபுரிவோர் மற்றும் தொழில்நுட்பம் அல்லாத மாணவர்களை IT துறைக்கு மாற்றுவதில் நாங்கள் நிபுணர்கள்.',
    footerLegacyBadge: '2015 முதல் 1000+ மாணவர்கள் பயிற்சி & வேலைவாய்ப்பு',
    socialHeading: 'சமூக ஊடகங்களில் இணைந்திருங்கள்',
    popularCoursesTitle: 'வேலைவாய்ப்பு சார்ந்த படிப்புகள்',
    popularCourseLinks: {
      mern: 'புல் ஸ்டாக் வெப் (MERN Stack)',
      python: 'புல் ஸ்டாக் பைதான் & ஜாங்கோ',
      java: 'புல் ஸ்டாக் ஜாவா & ஸ்பிரிங் பூட்',
      testing: 'மென்பொருள் சோதனை & செலினியம் QA',
      cloud: 'கிளவுட் கம்ப்யூட்டிங் & DevOps (AWS/Azure)',
      dataAi: 'டேட்டா சயின்ஸ் & AI பகுப்பாய்வு',
      nonTech: 'நான்-டெக் முதல் IT மாற்றப் பயிற்சி',
    },
    quickNavTitle: 'விரைவு இணைப்புகள்',
    quickNavLinks: {
      home: 'முகப்பு',
      aboutStory: 'எங்களை பற்றி (2015 பயணம்)',
      exploreAll: 'அனைத்து படிப்புகளையும் பார்க்க',
      placementCell: 'வேலைவாய்ப்பு மையம் & நிறுவனங்கள்',
      successStories: 'மாணவர் வெற்றிக் கதைகள்',
      counselingDesk: 'தொடர்பு & ஆலோசனை மையம்',
      studentPortal: 'மாணவர் LMS தளம்',
    },
    contactLocationTitle: 'தொடர்பு & முகவரி',
    callCounseling: 'அழைப்பு / ஆலோசனை',
    admissionsEmail: 'சேர்க்கை மின்னஞ்சல்',
    trainingCenter: 'பயிற்சி மையம்',
    centerAddress: 'கூடுவாஞ்சேரி, சென்னை, தமிழ்நாடு – 603202',
    viewGoogleMaps: 'Google Maps இல் பார்க்கவும்',
    hoursMain: 'திங்கள் – சனி: காலை 8:00 – இரவு 8:30',
    hoursSun: 'ஞாயிறு: காலை 9:00 – மதியம் 2:00',
    allRightsReserved: 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
    footerBottomTagline:
      'பட்டதாரிகள், பணிபுரிவோர் & நான்-டெக் மாணவர்களை IT துறையில் உயர்த்துகிறோம்.',
    footerAbout: 'பற்றி',
    footerContact: 'தொடர்பு',
    footerMap: 'வரைபடம்',
  },
  ms: {
    establishedNote: 'Ditubuhkan 2015 • 1000+ Pelajar Dilatih & Berjaya',
    joinWhatsapp: 'Sertai Saluran WhatsApp',
    callPrefix: 'Hubungi',
    footerBio:
      'Bermula sejak 2015, Hamotech IT Solutions menyediakan latihan perisian berkualiti tinggi serta bimbingan penempatan kerja. Kami pakar membantu graduan baru, golongan bekerja, dan pelajar bukan IT membina kerjaya dalam bidang teknologi.',
    footerLegacyBadge: '1000+ Pelajar Dilatih & Ditempatkan Sejak 2015',
    socialHeading: 'Berhubung Di Media Sosial Kami',
    popularCoursesTitle: 'Kursus Berorientasikan Kerjaya',
    popularCourseLinks: {
      mern: 'Web Full Stack (MERN Stack)',
      python: 'Full Stack Python & Django',
      java: 'Full Stack Java & Spring Boot',
      testing: 'Ujian Perisian & Selenium QA',
      cloud: 'Pengkomputeran Awan & DevOps (AWS/Azure)',
      dataAi: 'Sains Data & Analitik AI',
      nonTech: 'Laluan Peralihan Bukan IT ke IT',
    },
    quickNavTitle: 'Navigasi Pantas',
    quickNavLinks: {
      home: 'Laman Utama',
      aboutStory: 'Tentang Kami (Kisah 2015)',
      exploreAll: 'Terokai Semua Kursus',
      placementCell: 'Unit Penempatan & Syarikat',
      successStories: 'Kisah Kejayaan Pelajar',
      counselingDesk: 'Meja Hubungi & Kaunseling',
      studentPortal: 'Portal LMS Pelajar',
    },
    contactLocationTitle: 'Hubungi & Lokasi',
    callCounseling: 'Panggilan / Kaunseling',
    admissionsEmail: 'E-mel Kemasukan',
    trainingCenter: 'Pusat Latihan',
    centerAddress: 'Guduvanchery, Chennai, Tamil Nadu – 603202',
    viewGoogleMaps: 'Lihat di Google Maps',
    hoursMain: 'Isn – Sab: 8:00 PG – 8:30 MLM',
    hoursSun: 'Ahad: 9:00 PG – 2:00 PTG',
    allRightsReserved: 'Hak cipta terpelihara.',
    footerBottomTagline:
      'Memperkasa Graduan, Profesional Bekerja & Penukar Kerjaya Bukan IT ke Bidang IT.',
    footerAbout: 'Tentang',
    footerContact: 'Hubungi',
    footerMap: 'Peta',
  },
};

export interface HomeExtraStrings {
  ratingText: string;
  highestCtcHero: string;
  heroPhotoTitle: string;
  heroPhotoSubtitle: string;
  placementBadgeTitle: string;
  placementBadgeSubtitle: string;
  highestBadgeTitle: string;
  highestBadgeSubtitle: string;
  cohortsBadge: string;
  cohortsTitle: string;
  cohortsSubtitle: string;
  zeroToHeroBadge: string;
  cohorts: {
    title: string;
    desc: string;
    bullets: string[];
  }[];
  curriculumBadge: string;
  methodologyBadge: string;
  placementsNetworkBadge: string;
  ctaBadge: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaCall: string;
  ctaBookDemo: string;
}

export const HOME_EXTRA_I18N: Record<LanguageCode, HomeExtraStrings> = {
  en: {
    ratingText: '4.9 / 5 Rating',
    highestCtcHero: 'Highest CTC ₹12 LPA',
    heroPhotoTitle: 'Industry-Ready Classroom & Live Online Mentorship',
    heroPhotoSubtitle: '1,000+ Students Transformed into Software Engineers',
    placementBadgeTitle: '100% Placement',
    placementBadgeSubtitle: 'Assistance Guaranteed',
    highestBadgeTitle: 'Highest ₹12 LPA',
    highestBadgeSubtitle: '50+ Hiring Partners',
    cohortsBadge: 'Empowering Every Aspirant',
    cohortsTitle: 'Who Can Join Hamotech LMS?',
    cohortsSubtitle:
      'Since 2015, our specialized training has transformed over 1,000+ candidates across three core backgrounds.',
    zeroToHeroBadge: 'Zero to Hero Track',
    cohorts: [
      {
        title: 'Fresh Graduates',
        desc: 'For B.Tech, BCA, MCA, and B.Sc passouts who want to bypass campus placement limits and crack direct software engineer jobs at top tech corporations.',
        bullets: [
          'Industry-ready full-stack portfolio',
          'Aptitude, coding & mock HR interviews',
          'Direct interview referrals across 50+ MNCs',
        ],
      },
      {
        title: 'Working Professionals',
        desc: 'For professionals stuck in legacy technologies, support, or manual QA roles looking to jump into high-demand Full-Stack, Cloud & DevOps with 50% to 150% salary hikes.',
        bullets: [
          'Flexible morning, evening & weekend live batches',
          'Modern microservices & cloud architectures',
          'Resume rebranding for senior tech lead roles',
        ],
      },
      {
        title: 'Non-Tech Students to IT',
        desc: 'From Mechanical, Civil, Commerce, B.Sc, or career breaks. Absolutely zero prior programming experience needed. We guide you step-by-step with patient 1-on-1 mentors.',
        bullets: [
          'Zero-jargon programming logic & foundations',
          'Daily interactive doubt clearance labs',
          'Over 350+ non-tech alumni successfully placed',
        ],
      },
    ],
    curriculumBadge: 'Job-Oriented Curriculum',
    methodologyBadge: 'The Hamotech Methodology',
    placementsNetworkBadge: 'Our Placements Network',
    ctaBadge: 'Speak With Senior Counselor',
    ctaTitle: 'Launch Your Software Career with Hamotech Today',
    ctaDesc:
      'Classes available in Classroom (Guduvanchery, Chennai) and Online Interactive Live mode. Call our counseling helpline at +91 9884166198.',
    ctaCall: 'Call +91 9884166198',
    ctaBookDemo: 'Book Free Demo',
  },
  te: {
    ratingText: '4.9 / 5 రేటింగ్',
    highestCtcHero: 'అత్యధిక CTC ₹12 LPA',
    heroPhotoTitle: 'ఇండస్ట్రీ-రెడీ క్లాస్‌రూమ్ & లైవ్ ఆన్‌లైన్ మెంటర్‌షిప్',
    heroPhotoSubtitle: '1,000+ విద్యార్థులను సాఫ్ట్‌వేర్ ఇంజనీర్లుగా తీర్చిదిద్దాము',
    placementBadgeTitle: '100% ప్లేస్‌మెంట్',
    placementBadgeSubtitle: 'పూర్తి సహాయం',
    highestBadgeTitle: 'గరిష్టం ₹12 LPA',
    highestBadgeSubtitle: '50+ రిక్రూటింగ్ కంపెనీలు',
    cohortsBadge: 'ప్రతి అభ్యర్థికి శక్తివంతమైన శిక్షణ',
    cohortsTitle: 'హమోటెక్ LMS లో ఎవరు చేరవచ్చు?',
    cohortsSubtitle:
      '2015 నుండి మా ప్రత్యేక శిక్షణ మూడు ప్రధాన విభాగాల్లో 1,000+ అభ్యర్థుల కెరీర్‌లను మార్చింది.',
    zeroToHeroBadge: 'జీరో టు హీరో ట్రాక్',
    cohorts: [
      {
        title: 'తాజా గ్రాడ్యుయేట్లు',
        desc: 'క్యాంపస్ ప్లేస్‌మెంట్ పరిమితులను దాటి టాప్ టెక్ కంపెనీలలో డైరెక్ట్ సాఫ్ట్‌వేర్ ఇంజనీర్ ఉద్యోగాలు పొందాలనుకునే B.Tech, BCA, MCA మరియు B.Sc విద్యార్థుల కోసం.',
        bullets: [
          'ఇండస్ట్రీ-రెడీ ఫుల్-స్టాక్ పోర్ట్‌ఫోలియో',
          'ఆప్టిట్యూడ్, కోడింగ్ & మాక్ HR ఇంటర్వ్యూలు',
          '50+ MNCలలో డైరెక్ట్ ఇంటర్వ్యూ రిఫరల్స్',
        ],
      },
      {
        title: 'వర్కింగ్ ప్రొఫెషనల్స్',
        desc: 'పాత టెక్నాలజీలు, సపోర్ట్ లేదా మాన్యువల్ QA నుండి 50% నుండి 150% శాలరీ హైక్‌తో Full-Stack, Cloud & DevOps వైపు మారాలనుకునే ఉద్యోగుల కోసం.',
        bullets: [
          'ఉదయం, సాయంత్రం & వీకెండ్ లైవ్ బ్యాచ్‌లు',
          'ఆధునిక మైక్రోసర్వీసెస్ & క్లౌడ్ ఆర్కిటెక్చర్',
          'సీనియర్ టెక్ లీడ్ రోల్స్ కోసం రెజ్యూమ్ అప్‌గ్రేడ్',
        ],
      },
      {
        title: 'నాన్-టెక్ నుండి ఐటీ వైపు',
        desc: 'మెకానికల్, సివిల్, కామర్స్, B.Sc లేదా కెరీర్ గ్యాప్ ఉన్నవారికి. ముందస్తు కోడింగ్ అనుభవం అవసరం లేదు. 1-ఆన్-1 మెంటార్లతో దశలవారీగా నేర్పిస్తాము.',
        bullets: [
          'సులభమైన ప్రోగ్రామింగ్ లాజిక్ & ప్రాథమిక అంశాలు',
          'రోజువారీ ఇంటరాక్టివ్ డౌట్ క్లియరెన్స్ ల్యాబ్స్',
          '350+ నాన్-టెక్ విద్యార్థులు విజయవంతంగా ప్లేస్ అయ్యారు',
        ],
      },
    ],
    curriculumBadge: 'ఉద్యోగ ఆధారిత పాఠ్యాంశం',
    methodologyBadge: 'హమోటెక్ శిక్షణా విధానం',
    placementsNetworkBadge: 'మా ప్లేస్‌మెంట్స్ నెట్‌వర్క్',
    ctaBadge: 'సీనియర్ కౌన్సెలర్‌తో మాట్లాడండి',
    ctaTitle: 'ఈరోజే హమోటెక్‌తో మీ సాఫ్ట్‌వేర్ కెరీర్ ప్రారంభించండి',
    ctaDesc:
      'క్లాస్‌రూమ్ (గుడువాంచేరి, చెన్నై) మరియు ఆన్‌లైన్ ఇంటరాక్టివ్ లైవ్ తరగతులు అందుబాటులో ఉన్నాయి. మా కౌన్సెలింగ్ హెల్ప్‌లైన్ +91 9884166198 కు కాల్ చేయండి.',
    ctaCall: 'కాల్ +91 9884166198',
    ctaBookDemo: 'ఉచిత డెమో బుక్ చేయండి',
  },
  ta: {
    ratingText: '4.9 / 5 மதிப்பீடு',
    highestCtcHero: 'அதிகபட்ச CTC ₹12 LPA',
    heroPhotoTitle: 'தொழில்துறைக்கு தயாரான வகுப்பறை & நேரடி இணைய வழிகாட்டல்',
    heroPhotoSubtitle: '1,000+ மாணவர்கள் மென்பொருள் பொறியாளர்களாக உயர்ந்துள்ளனர்',
    placementBadgeTitle: '100% வேலைவாய்ப்பு',
    placementBadgeSubtitle: 'முழுமையான உதவி',
    highestBadgeTitle: 'அதிகபட்சம் ₹12 LPA',
    highestBadgeSubtitle: '50+ பணியமர்த்தும் நிறுவனங்கள்',
    cohortsBadge: 'ஒவ்வொரு மாணவருக்கும் வழிகாட்டல்',
    cohortsTitle: 'Hamotech LMS இல் யார் இணையலாம்?',
    cohortsSubtitle:
      '2015 முதல் எங்கள் சிறப்பு பயிற்சி மூன்று முக்கிய பிரிவுகளில் 1,000+ மாணவர்களின் வாழ்க்கையை மாற்றியுள்ளது.',
    zeroToHeroBadge: 'பூஜ்ஜியத்திலிருந்து நிபுணர்',
    cohorts: [
      {
        title: 'புதிய பட்டதாரிகள்',
        desc: 'கல்லூரி வேலைவாய்ப்பு வரம்புகளைக் கடந்து முன்னணி தொழில்நுட்ப நிறுவனங்களில் நேரடி மென்பொருள் பொறியாளர் வேலை பெற விரும்பும் B.Tech, BCA, MCA, B.Sc பட்டதாரிகளுக்காக.',
        bullets: [
          'தொழில்துறை தயார் Full-Stack Portfolio',
          'Aptitude, குறியீடு & மாதிரி HR நேர்காணல்கள்',
          '50+ MNC நிறுவனங்களில் நேரடி நேர்காணல் வாய்ப்பு',
        ],
      },
      {
        title: 'பணிபுரிவோர் (Working Professionals)',
        desc: 'பழைய தொழில்நுட்பம், சப்போர்ட் அல்லது Manual QA பணிகளில் இருந்து 50% முதல் 150% ஊதிய உயர்வுடன் Full-Stack, Cloud & DevOps துறைக்கு மாற விரும்புவோருக்காக.',
        bullets: [
          'காலை, மாலை & வார இறுதி நேரடி வகுப்புகள்',
          'நவீன Microservices & Cloud கட்டமைப்பு',
          'மூத்த தொழில்நுட்ப பதவிகளுக்கு Resume மேம்பாடு',
        ],
      },
      {
        title: 'நான்-டெக் மாணவர்கள் IT துறைக்கு',
        desc: 'மெக்கானிக்கல், சிவில், வணிகவியல், B.Sc அல்லது பணி இடைவெளி உள்ளவர்கள். முன் குறியீட்டு அறிவு தேவையில்லை. 1-க்கு-1 வழிகாட்டலுடன் எளிதாகக் கற்றுத்தருகிறோம்.',
        bullets: [
          'எளிய நிரலாக்க தர்க்கம் & அடிப்படைகள்',
          'தினசரி நேரடி சந்தேக நிவர்த்தி ஆய்வகம்',
          '350+ நான்-டெக் மாணவர்கள் வேலை பெற்றுள்ளனர்',
        ],
      },
    ],
    curriculumBadge: 'வேலைவாய்ப்பு சார்ந்த பாடத்திட்டம்',
    methodologyBadge: 'ஹமோடெக் கற்பித்தல் முறை',
    placementsNetworkBadge: 'எங்கள் வேலைவாய்ப்பு வலைப்பின்னல்',
    ctaBadge: 'மூத்த ஆலோசகருடன் பேசுங்கள்',
    ctaTitle: 'இன்றே ஹமோடெக்குடன் உங்கள் மென்பொருள் வாழ்க்கையைத் தொடங்குங்கள்',
    ctaDesc:
      'வகுப்பறை (கூடுவாஞ்சேரி, சென்னை) மற்றும் நேரடி ஆன்லைன் வகுப்புகள் உள்ளன. ஆலோசனைக்கு +91 9884166198 என்ற எண்ணில் அழைக்கவும்.',
    ctaCall: 'அழைக்க +91 9884166198',
    ctaBookDemo: 'இலவச டெமோ பதிவு',
  },
  ms: {
    ratingText: 'Penilaian 4.9 / 5',
    highestCtcHero: 'Gaji Tertinggi ₹12 LPA',
    heroPhotoTitle: 'Bilik Darjah Sedia Industri & Pementoran Langsung Dalam Talian',
    heroPhotoSubtitle: '1,000+ Pelajar Dibimbing Menjadi Jurutera Perisian',
    placementBadgeTitle: '100% Penempatan',
    placementBadgeSubtitle: 'Bantuan Dijamin',
    highestBadgeTitle: 'Tertinggi ₹12 LPA',
    highestBadgeSubtitle: '50+ Rakan Pengambilan',
    cohortsBadge: 'Memperkasa Setiap Pelajar',
    cohortsTitle: 'Siapa Yang Boleh Menyertai Hamotech LMS?',
    cohortsSubtitle:
      'Sejak 2015, latihan khusus kami telah mengubah kerjaya lebih 1,000+ calon merentasi tiga latar belakang utama.',
    zeroToHeroBadge: 'Laluan Zero ke Hero',
    cohorts: [
      {
        title: 'Graduan Baru',
        desc: 'Untuk graduan B.Tech, BCA, MCA dan B.Sc yang ingin melepasi had penempatan kampus dan mendapat kerja jurutera perisian terus di syarikat teknologi terkemuka.',
        bullets: [
          'Portfolio full-stack sedia industri',
          'Aptitud, pengekodan & temuduga olok-olok HR',
          'Rujukan temuduga terus di 50+ syarikat MNC',
        ],
      },
      {
        title: 'Profesional Bekerja',
        desc: 'Untuk mereka dalam peranan teknologi lama, sokongan atau QA manual yang ingin beralih ke Full-Stack, Cloud & DevOps dengan kenaikan gaji 50% hingga 150%.',
        bullets: [
          'Kelas langsung pagi, petang & hujung minggu',
          'Seni bina mikroservis & awan moden',
          'Penjenamaan semula resume untuk peranan kanan',
        ],
      },
      {
        title: 'Bukan IT ke Bidang IT',
        desc: 'Dari jurusan Mekanikal, Awam, Perdagangan, B.Sc atau berehat kerjaya. Tiada pengalaman pengekodan diperlukan. Kami bimbing langkah demi langkah bersama mentor 1-lawan-1.',
        bullets: [
          'Logik pengaturcaraan & asas tanpa jargon',
          'Makmal harian penyelesaian keraguan interaktif',
          'Lebih 350+ alumni bukan IT berjaya ditempatkan',
        ],
      },
    ],
    curriculumBadge: 'Kurikulum Berorientasikan Kerja',
    methodologyBadge: 'Metodologi Hamotech',
    placementsNetworkBadge: 'Rangkaian Penempatan Kami',
    ctaBadge: 'Bercakap Dengan Kaunselor Kanan',
    ctaTitle: 'Mulakan Kerjaya Perisian Anda Bersama Hamotech Hari Ini',
    ctaDesc:
      'Kelas tersedia secara Bilik Darjah (Guduvanchery, Chennai) dan Langsung Dalam Talian Interaktif. Hubungi talian kaunseling kami di +91 9884166198.',
    ctaCall: 'Hubungi +91 9884166198',
    ctaBookDemo: 'Tempah Demo Percuma',
  },
};

export interface CourseCardStrings {
  placement100: string;
  bookDemo: string;
  highlights: string;
  flipTooltip: string;
  syllabusArrow: string;
  enrollNow: string;
  front: string;
  fullSyllabus: string;
  levelFallback: string;
  bullets: [string, string, string];
  localizedCourseText: Record<string, { title: string; tagline: string; badge: string; duration: string }>;
}

export const COURSE_CARD_I18N: Record<LanguageCode, CourseCardStrings> = {
  en: {
    placement100: '100% Placement',
    bookDemo: 'Book Demo',
    highlights: 'Highlights',
    flipTooltip: 'Flip card for quick track highlights',
    syllabusArrow: 'Syllabus →',
    enrollNow: 'Enroll Now',
    front: 'Front',
    fullSyllabus: 'Full Syllabus',
    levelFallback: 'Classroom + Live Online',
    bullets: [
      'Daily Live Coding & Practice IDE',
      'Real-Time Production Capstone Projects',
      '100% Placement Cell & Mock Interviews',
    ],
    localizedCourseText: {},
  },
  te: {
    placement100: '100% ప్లేస్‌మెంట్',
    bookDemo: 'డెమో బుక్ చేయండి',
    highlights: 'ముఖ్యాంశాలు',
    flipTooltip: 'త్వరిత కోర్సు వివరాల కోసం కార్డును తిప్పండి',
    syllabusArrow: 'సిలబస్ →',
    enrollNow: 'ఇప్పుడే చేరండి',
    front: 'ముందు భాగం',
    fullSyllabus: 'పూర్తి సిలబస్',
    levelFallback: 'క్లాస్‌రూమ్ + లైవ్ ఆన్‌లైన్',
    bullets: [
      'రోజువారీ లైవ్ కోడింగ్ & ప్రాక్టీస్ IDE',
      'రియల్-టైమ్ ప్రొడక్షన్ క్యాప్‌స్టోన్ ప్రాజెక్ట్‌లు',
      '100% ప్లేస్‌మెంట్ సెల్ & మాక్ ఇంటర్వ్యూలు',
    ],
    localizedCourseText: {
      'python-programming': {
        title: 'పైథాన్ ప్రోగ్రామింగ్ (Python)',
        tagline: 'కోర్ పైథాన్, డేటా స్ట్రక్చర్స్, OOP మరియు జాంగో APIలను నేర్చుకోండి.',
        badge: 'బెస్ట్ సెల్లర్',
        duration: '16 వారాలు',
      },
      'full-stack-development': {
        title: 'ఫుల్ స్టాక్ డెవలప్‌మెంట్',
        tagline: 'HTML, CSS, JavaScript, React, Python, Django & SQL ప్రాజెక్ట్‌లతో నేర్చుకోండి.',
        badge: 'అత్యధిక డిమాండ్',
        duration: '20 వారాలు',
      },
      'java-programming': {
        title: 'జావా ప్రోగ్రామింగ్ (Java)',
        tagline: 'కోర్ జావా, కలెక్షన్స్, మల్టీథ్రెడింగ్ మరియు స్ప్రింగ్ బూట్ మైక్రోసర్వీసెస్.',
        badge: 'ఎంటర్‌ప్రైజ్ ట్రాక్',
        duration: '18 వారాలు',
      },
      'software-testing': {
        title: 'సాఫ్ట్‌వేర్ టెస్టింగ్ & QA',
        tagline: 'మాన్యువల్ టెస్టింగ్, Selenium WebDriver, TestNG మరియు API టెస్టింగ్.',
        badge: 'QA ఆటోమేషన్',
        duration: '14 వారాలు',
      },
    },
  },
  ta: {
    placement100: '100% வேலைவாய்ப்பு',
    bookDemo: 'டெமோ பதிவு',
    highlights: 'சிறப்பம்சங்கள்',
    flipTooltip: 'விரைவான சிறப்பம்சங்களுக்கு கார்டைத் திருப்பவும்',
    syllabusArrow: 'பாடத்திட்டம் →',
    enrollNow: 'இப்போதே சேரவும்',
    front: 'முன்பக்கம்',
    fullSyllabus: 'முழு பாடத்திட்டம்',
    levelFallback: 'வகுப்பறை + நேரடி ஆன்லைன்',
    bullets: [
      'தினசரி நேரடி குறியீடு & பயிற்சி IDE',
      'நேரடி நிறுவன Capstone திட்டங்கள்',
      '100% வேலைவாய்ப்பு மையம் & மாதிரி நேர்காணல்கள்',
    ],
    localizedCourseText: {
      'python-programming': {
        title: 'பைதான் நிரலாக்கம் (Python)',
        tagline: 'அடிப்படை பைதான், தரவு கட்டமைப்புகள், OOP மற்றும் Django API கற்கலாம்.',
        badge: 'சிறப்புத் தேர்வு',
        duration: '16 வாரங்கள்',
      },
      'full-stack-development': {
        title: 'புல் ஸ்டாக் மேம்பாடு (Full Stack)',
        tagline: 'HTML, CSS, JavaScript, React, Python, Django மற்றும் நேரடி திட்டங்கள்.',
        badge: 'அதிக தேவை',
        duration: '20 வாரங்கள்',
      },
      'java-programming': {
        title: 'ஜாவா நிரலாக்கம் (Java)',
        tagline: 'Core Java, Collections, Multithreading மற்றும் Spring Boot Microservices.',
        badge: 'நிறுவனப் பயிற்சி',
        duration: '18 வாரங்கள்',
      },
      'software-testing': {
        title: 'மென்பொருள் சோதனை & QA',
        tagline: 'Manual Testing, Selenium WebDriver, TestNG மற்றும் API சோதனை.',
        badge: 'QA ஆட்டோமேஷன்',
        duration: '14 வாரங்கள்',
      },
    },
  },
  ms: {
    placement100: '100% Penempatan',
    bookDemo: 'Tempah Demo',
    highlights: 'Sorotan',
    flipTooltip: 'Terbalikkan kad untuk sorotan ringkas kursus',
    syllabusArrow: 'Silibus →',
    enrollNow: 'Daftar Sekarang',
    front: 'Hadapan',
    fullSyllabus: 'Silibus Penuh',
    levelFallback: 'Bilik Darjah + Langsung Dalam Talian',
    bullets: [
      'Pengekodan Langsung Harian & IDE Latihan',
      'Projek Capstone Pengeluaran Sebenar',
      'Unit Penempatan 100% & Temuduga Olok-olok',
    ],
    localizedCourseText: {
      'python-programming': {
        title: 'Pengaturcaraan Python',
        tagline: 'Kuasai asas Python, struktur data, OOP dan REST API Django.',
        badge: 'Terlaris',
        duration: '16 Minggu',
      },
      'full-stack-development': {
        title: 'Pembangunan Full Stack',
        tagline: 'HTML, CSS, JavaScript, React, Python, Django & pangkalan data sebenar.',
        badge: 'Permintaan Tinggi',
        duration: '20 Minggu',
      },
      'java-programming': {
        title: 'Pengaturcaraan Java',
        tagline: 'Core Java, Collections, Multithreading & mikroservis Spring Boot.',
        badge: 'Trek Enterprise',
        duration: '18 Minggu',
      },
      'software-testing': {
        title: 'Ujian Perisian & QA',
        tagline: 'Ujian Manual, Selenium WebDriver, TestNG & automasi API.',
        badge: 'Automasi QA',
        duration: '14 Minggu',
      },
    },
  },
};

export interface PlacementsStrings {
  verifiedBadge: string;
  pageTitle: string;
  pageSubtitle: string;
  placementRateLabel: string;
  consistentTrack: string;
  highestPackageLabel: string;
  avgOfferPrefix: string;
  companiesVisitedLabel: string;
  tierMncs: string;
  hallOfFame: string;
  recentTitle: string;
  verifiedBy: string;
  defaultRole: string;
  defaultBatch: string;
  offerVerified: string;
  successStory: string;
  topRecruiters: string;
  hiringPartnersTitle: string;
  hiringPartnersSubtitle: string;
  recruiterBanner: string;
  partnerCta: string;
}

export const PLACEMENTS_I18N: Record<LanguageCode, PlacementsStrings> = {
  en: {
    verifiedBadge: 'Verified Career Transformations',
    pageTitle: 'Placements that change careers',
    pageSubtitle:
      'Real students, real offers. Discover our recently placed software engineers and our premier hiring partner network.',
    placementRateLabel: 'Placement rate',
    consistentTrack: 'Consistent track record',
    highestPackageLabel: 'Highest package',
    avgOfferPrefix: 'Average offer:',
    companiesVisitedLabel: 'Companies visited',
    tierMncs: 'Tier-1 MNCs & Product Startups',
    hallOfFame: 'Hall of Fame',
    recentTitle: 'Recently placed students',
    verifiedBy: 'Profiles verified by Hamotech Training & Placement Cell',
    defaultRole: 'Software Engineer',
    defaultBatch: 'Cohort 2025',
    offerVerified: 'Offer Letter Verified',
    successStory: 'Success Story',
    topRecruiters: 'Top Recruiters',
    hiringPartnersTitle: 'Our hiring partners',
    hiringPartnersSubtitle:
      '50+ companies regularly hire our students through dedicated campus placement drives',
    recruiterBanner:
      'Are you a recruiter? Hire our job-ready students directly with zero placement fees.',
    partnerCta: 'Partner with Hamotech →',
  },
  te: {
    verifiedBadge: 'ధృవీకరించబడిన కెరీర్ విజయాలు',
    pageTitle: 'కెరీర్లను మార్చే ప్లేస్‌మెంట్స్',
    pageSubtitle:
      'నిజమైన విద్యార్థులు, నిజమైన ఉద్యోగ ఆఫర్లు. ఇటీవల ప్లేస్ అయిన మా సాఫ్ట్‌వేర్ ఇంజనీర్లు మరియు ప్రముఖ హైరింగ్ కంపెనీల వివరాలు చూడండి.',
    placementRateLabel: 'ప్లేస్‌మెంట్ రేటు',
    consistentTrack: 'నిలకడైన ట్రాక్ రికార్డ్',
    highestPackageLabel: 'అత్యధిక ప్యాకేజీ',
    avgOfferPrefix: 'సగటు ఆఫర్:',
    companiesVisitedLabel: 'సందర్శించిన కంపెనీలు',
    tierMncs: 'టైర్-1 MNCలు & ప్రొడక్ట్ స్టార్టప్స్',
    hallOfFame: 'హాల్ ఆఫ్ ఫేమ్',
    recentTitle: 'ఇటీవల ప్లేస్ అయిన విద్యార్థులు',
    verifiedBy: 'హమోటెక్ ట్రైనింగ్ & ప్లేస్‌మెంట్ సెల్ ద్వారా ధృవీకరించబడినవి',
    defaultRole: 'సాఫ్ట్‌వేర్ ఇంజనీర్',
    defaultBatch: 'బ్యాచ్ 2025',
    offerVerified: 'ఆఫర్ లెటర్ ధృవీకరించబడింది',
    successStory: 'విజయగాథ',
    topRecruiters: 'ప్రముఖ రిక్రూటర్లు',
    hiringPartnersTitle: 'మా హైరింగ్ భాగస్వాములు',
    hiringPartnersSubtitle:
      '50+ కంపెనీలు ప్రత్యేక క్యాంపస్ డ్రైవ్‌ల ద్వారా మా విద్యార్థులను నిరంతరం నియమించుకుంటాయి',
    recruiterBanner:
      'మీరు రిక్రూటర్‌నా? ఎటువంటి ప్లేస్‌మెంట్ ఫీజు లేకుండా ఉద్యోగానికి సిద్ధమైన మా విద్యార్థులను నేరుగా నియమించుకోండి.',
    partnerCta: 'హమోటెక్‌తో భాగస్వామి అవ్వండి →',
  },
  ta: {
    verifiedBadge: 'உறுதிப்படுத்தப்பட்ட வேலைவாய்ப்பு வெற்றிகள்',
    pageTitle: 'வாழ்க்கையை மாற்றும் வேலைவாய்ப்புகள்',
    pageSubtitle:
      'உண்மையான மாணவர்கள், உண்மையான பணி ஆணைகள். சமீபத்தில் பணியமர்த்தப்பட்ட எங்கள் மாணவர்கள் மற்றும் முன்னணி நிறுவனங்களின் பட்டியலைக் காணுங்கள்.',
    placementRateLabel: 'வேலைவாய்ப்பு விகிதம்',
    consistentTrack: 'தொடர்ச்சியான சாதனைப் பதிவு',
    highestPackageLabel: 'அதிகபட்ச ஊதியம்',
    avgOfferPrefix: 'சராசரி ஊதியம்:',
    companiesVisitedLabel: 'பங்கேற்ற நிறுவனங்கள்',
    tierMncs: 'முன்னணி MNC & தயாரிப்பு நிறுவனங்கள்',
    hallOfFame: 'சாதனையாளர்கள்',
    recentTitle: 'சமீபத்தில் பணியமர்த்தப்பட்ட மாணவர்கள்',
    verifiedBy: 'ஹமோடெக் பயிற்சி & வேலைவாய்ப்பு மையத்தால் சரிபார்க்கப்பட்டது',
    defaultRole: 'மென்பொருள் பொறியாளர்',
    defaultBatch: 'பயிற்சி 2025',
    offerVerified: 'பணி ஆணை சரிபார்க்கப்பட்டது',
    successStory: 'வெற்றிக் கதை',
    topRecruiters: 'முன்னணி நிறுவனங்கள்',
    hiringPartnersTitle: 'எங்கள் வேலைவாய்ப்பு கூட்டாளர்கள்',
    hiringPartnersSubtitle:
      '50+ நிறுவனங்கள் சிறப்பு வேலைவாய்ப்பு முகாம்கள் மூலம் எங்கள் மாணவர்களைத் தொடர்ந்து பணியமர்த்துகின்றன',
    recruiterBanner:
      'நீங்கள் நிறுவன ஆட்சேர்ப்பாளரா? கட்டணம் ஏதுமின்றி திறமையான எங்கள் மாணவர்களை நேரடியாகப் பணியமர்த்தலாம்.',
    partnerCta: 'ஹமோடெக்குடன் இணையுங்கள் →',
  },
  ms: {
    verifiedBadge: 'Transformasi Kerjaya Terverifikasi',
    pageTitle: 'Penempatan yang mengubah kerjaya',
    pageSubtitle:
      'Pelajar sebenar, tawaran sebenar. Terokai jurutera perisian kami yang baru ditempatkan dan rangkaian rakan pengambilan terkemuka kami.',
    placementRateLabel: 'Kadar penempatan',
    consistentTrack: 'Rekod pencapaian konsisten',
    highestPackageLabel: 'Pakej tertinggi',
    avgOfferPrefix: 'Tawaran purata:',
    companiesVisitedLabel: 'Syarikat berkunjung',
    tierMncs: 'MNC Tahap-1 & Syarikat Produk',
    hallOfFame: 'Dewan Kemasyhuran',
    recentTitle: 'Pelajar yang baru ditempatkan',
    verifiedBy: 'Profil disahkan oleh Unit Latihan & Penempatan Hamotech',
    defaultRole: 'Jurutera Perisian',
    defaultBatch: 'Kohort 2025',
    offerVerified: 'Surat Tawaran Disahkan',
    successStory: 'Kisah Kejayaan',
    topRecruiters: 'Majikan Utama',
    hiringPartnersTitle: 'Rakan pengambilan kami',
    hiringPartnersSubtitle:
      '50+ syarikat secara berkala mengambil pelajar kami melalui sesi pengambilan khas',
    recruiterBanner:
      'Anda seorang perekrut? Ambil pelajar kami yang bersedia bekerja tanpa yuran penempatan.',
    partnerCta: 'Bekerjasama dengan Hamotech →',
  },
};

export interface AboutStrings {
  badge: string;
  titleLine1: string;
  titleLine2: string;
  heroIntro: string;
  exploreCta: string;
  demoCta: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Label: string;
  stat4Label: string;
  coreAudiencesBadge: string;
  tracksTitle: string;
  tracksSubtitle: string;
  specialityTrack: string;
  tracks: {
    title: string;
    desc: string;
    bullets: string[];
    footer: string;
  }[];
  journeyBadge: string;
  journeyTitle: string;
  milestones: {
    year: string;
    title: string;
    desc: string;
  }[];
  edgeBadge: string;
  edgeTitle: string;
  edgeSubtitle: string;
  pillars: {
    num: number;
    title: string;
    desc: string;
  }[];
  missionTitle: string;
  missionDesc: string;
  visionTitle: string;
  visionDesc: string;
  valuesTitle: string;
  valuesDesc: string;
  ctaBadge: string;
  ctaTitle: string;
  ctaDesc: string;
  ctaCall: string;
  ctaDemo: string;
}

export const ABOUT_I18N: Record<LanguageCode, AboutStrings> = {
  en: {
    badge: 'Started in 2015 • 10+ Years of Excellence',
    titleLine1: 'Empowering Careers in Tech.',
    titleLine2: 'Over 1,000+ Success Stories.',
    heroIntro:
      'Founded in 2015, Hamotech IT Solutions is one of the premier software training and career coaching institutes. For over a decade, we have been delivering hands-on, job-oriented programs that transform fresh college graduates, working professionals, and non-tech students into industry-ready software engineers.',
    exploreCta: 'Explore Our Courses',
    demoCta: 'Book Free Counseling & Demo',
    stat1Label: 'Trained & Placed',
    stat2Value: 'Since 2015',
    stat2Label: '10+ Years Legacy',
    stat3Label: 'Hiring Partners',
    stat4Label: 'Highest CTC Package',
    coreAudiencesBadge: 'Our Core Audiences',
    tracksTitle: 'Tailored Training for Every Career Stage',
    tracksSubtitle:
      'Whether you are fresh out of college, working in tech, or completely new to programming, our specialized tracks are crafted for your specific goals.',
    specialityTrack: 'Speciality Track',
    tracks: [
      {
        title: 'For Fresh Graduates',
        desc: 'Bridge the gap between college theory and corporate expectations. We take B.Tech, MCA, and BCA graduates through rigorous hands-on coding, Git workflows, portfolio building, and mock placement drives to land their first high-paying job.',
        bullets: [
          'Campus-to-Corporate transition bootcamp',
          '4+ Live enterprise GitHub capstones',
          'Aptitude, reasoning & technical interview prep',
        ],
        footer: 'Avg. 0 to 6 Months to Placement →',
      },
      {
        title: 'For Working Professionals',
        desc: 'Accelerate your career, break out of support or manual testing roles, and transition into Full-Stack, Cloud & DevOps, or AI engineering. Flexible weekend and evening live batches designed around your work commitments.',
        bullets: [
          'Evening & weekend interactive sessions',
          'Advanced microservices & system architecture',
          '50% to 150% salary hike career transitions',
        ],
        footer: 'Upskill to Tech Lead Roles →',
      },
      {
        title: 'Non-Tech to IT Transition',
        desc: 'From Mechanical, Civil, Commerce, B.Sc, or career breaks into software engineering! Zero prior coding knowledge required. We teach from absolute fundamentals with patient, empathetic 1-on-1 mentorship until you write production code with confidence.',
        bullets: [
          'Zero-jargon programming logic & math basics',
          'Personal 1-on-1 mentor guidance & doubt clearing',
          'Complete career redirection with resume rebranding',
        ],
        footer: '350+ Non-Tech Students Successfully Placed →',
      },
    ],
    journeyBadge: 'Our Journey',
    journeyTitle: 'A Decade of Shaping IT Careers (2015 – 2026)',
    milestones: [
      {
        year: '2015',
        title: 'The Inception',
        desc: 'Founded with a mission to deliver practical, lab-based software coaching focused on programming languages and core database engineering.',
      },
      {
        year: '2018',
        title: 'Full Stack & Corporate Cell',
        desc: 'Expanded curriculum to Full Stack Python, Java Microservices, and QA Automation, partnering directly with 25+ software firms for hiring drives.',
      },
      {
        year: '2021',
        title: 'Hybrid Live Classroom',
        desc: 'Launched pan-India interactive live online batches alongside our physical classroom center, introducing daily recording archives and cloud coding sandboxes.',
      },
      {
        year: '2024–2026',
        title: '1000+ Alumni Milestone',
        desc: 'Crossed over 1,000+ verified student placements, rolling out our next-generation Hamotech LMS with AI practice, coding playgrounds, and dedicated career mentors.',
      },
    ],
    edgeBadge: 'The Hamotech Edge',
    edgeTitle: 'Why 1000+ Students Chose Hamotech',
    edgeSubtitle:
      'Our training methodology is designed around practical industry requirements rather than dry textbook theory.',
    pillars: [
      {
        num: 1,
        title: 'Real-Time Industry Faculty',
        desc: 'Learn directly from senior software developers and architects with 10+ years of active industry experience building real production systems.',
      },
      {
        num: 2,
        title: '100% Placement Support',
        desc: 'Our dedicated placement team arranges direct interview drives, resume reviews, salary negotiation coaching, and mock interview drills.',
      },
      {
        num: 3,
        title: 'Hands-on LMS & Coding Labs',
        desc: 'Practice coding inside our browser-based IDE with auto-graded test cases, syntax games, and step-by-step interactive topic tutorials.',
      },
      {
        num: 4,
        title: 'Live Enterprise Capstones',
        desc: 'Build full-scale web applications, REST APIs, and database schemas that solve real business problems and showcase them on your GitHub portfolio.',
      },
      {
        num: 5,
        title: 'Daily Video Backups & Lifetime Access',
        desc: 'Missed a class? Revisit session recordings, code snippets, notes, and cheat sheets anytime through your personalized student portal.',
      },
      {
        num: 6,
        title: 'Personal Doubt Mentorship',
        desc: 'Never get stuck on an error or syntax bug. Submit doubt tickets or join 1-on-1 lab trainer clearing desks every morning and evening.',
      },
    ],
    missionTitle: 'Our Mission',
    missionDesc:
      'To democratize world-class software engineering education by removing jargon, providing affordable hands-on training, and connecting every passionate learner with rewarding IT careers.',
    visionTitle: 'Our Vision',
    visionDesc:
      "To become India's most respected vocational technology institute where non-tech switchers, freshers, and working professionals gain genuine, verifiable competence that employers trust.",
    valuesTitle: 'Our Values',
    valuesDesc:
      'Integrity in placement metrics, relentless focus on student success, empathetic teaching, and commitment to continuous curriculum updates matching top tech stacks.',
    ctaBadge: 'Start Your IT Transformation',
    ctaTitle: 'Ready to take your career to the next level?',
    ctaDesc:
      'Talk directly with our senior counselors. Get a free career roadmap, batch schedules, and reserve your seat for the upcoming free demo class.',
    ctaCall: 'Call +91 9884166198',
    ctaDemo: 'Book Free Demo',
  },
  te: {
    badge: '2015 లో ప్రారంభం • 10+ ఏళ్ల శ్రేష్ఠత',
    titleLine1: 'టెక్నాలజీలో కెరీర్‌లను నిర్మిస్తున్నాము.',
    titleLine2: '1,000+ విజయగాథలు.',
    heroIntro:
      '2015లో స్థాపించబడిన హమోటెక్ ఐటీ సొల్యూషన్స్ ప్రముఖ సాఫ్ట్‌వేర్ శిక్షణ మరియు కెరీర్ కోచింగ్ సంస్థ. దశాబ్ద కాలంగా తాజా గ్రాడ్యుయేట్లు, వర్కింగ్ ప్రొఫెషనల్స్ మరియు నాన్-టెక్ విద్యార్థులను ఇండస్ట్రీ-రెడీ సాఫ్ట్‌వేర్ ఇంజనీర్లుగా తీర్చిదిద్దుతున్నాము.',
    exploreCta: 'మా కోర్సులు చూడండి',
    demoCta: 'ఉచిత కౌన్సెలింగ్ & డెమో బుక్ చేయండి',
    stat1Label: 'శిక్షణ & ప్లేస్‌మెంట్',
    stat2Value: '2015 నుండి',
    stat2Label: '10+ ఏళ్ల వారసత్వం',
    stat3Label: 'హైరింగ్ భాగస్వాములు',
    stat4Label: 'అత్యధిక CTC ప్యాకేజీ',
    coreAudiencesBadge: 'మా ప్రధాన విభాగాలు',
    tracksTitle: 'ప్రతి కెరీర్ దశకు ప్రత్యేకమైన శిక్షణ',
    tracksSubtitle:
      'మీరు తాజా గ్రాడ్యుయేట్ అయినా, ఉద్యోగం చేస్తున్నా లేదా ప్రోగ్రామింగ్‌లో కొత్తవారైనా మీ లక్ష్యాలకు అనుగుణంగా ప్రత్యేక ట్రాక్‌లు ఉన్నాయి.',
    specialityTrack: 'ప్రత్యేక ట్రాక్',
    tracks: [
      {
        title: 'తాజా గ్రాడ్యుయేట్ల కోసం',
        desc: 'కళాశాల సిద్ధాంతం మరియు కార్పొరేట్ అవసరాల మధ్య అంతరాన్ని పూడ్చండి. B.Tech, MCA, BCA అభ్యర్థులకు ప్రాక్టికల్ కోడింగ్, Git వర్క్‌ఫ్లోలు, పోర్ట్‌ఫోలియో మరియు మాక్ ప్లేస్‌మెంట్ డ్రైవ్‌లతో మంచి ఉద్యోగం పొందేలా శిక్షణ ఇస్తాము.',
        bullets: [
          'క్యాంపస్-టు-కార్పొరేట్ బూట్‌క్యాంప్',
          '4+ లైవ్ ఎంటర్‌ప్రైజ్ GitHub ప్రాజెక్ట్‌లు',
          'ఆప్టిట్యూడ్ & టెక్నికల్ ఇంటర్వ్యూ తయారీ',
        ],
        footer: 'సగటున 0 నుండి 6 నెలల్లో ప్లేస్‌మెంట్ →',
      },
      {
        title: 'వర్కింగ్ ప్రొఫెషనల్స్ కోసం',
        desc: 'సపోర్ట్ లేదా మాన్యువల్ టెస్టింగ్ నుండి బయటపడి Full-Stack, Cloud & DevOps లేదా AI ఇంజనీరింగ్ వైపు వేగంగా ఎదగండి. మీ ఉద్యోగ సమయాలకు అనుకూలంగా ఉదయం, సాయంత్రం & వీకెండ్ బ్యాచ్‌లు.',
        bullets: [
          'సాయంత్రం & వీకెండ్ ఇంటరాక్టివ్ తరగతులు',
          'అధునాతన మైక్రోసర్వీసెస్ & క్లౌడ్ ఆర్కిటెక్చర్',
          '50% నుండి 150% శాలరీ హైక్ కెరీర్ మార్పులు',
        ],
        footer: 'సీనియర్ టెక్ లీడ్ రోల్స్‌కు అప్‌స్కిల్ →',
      },
      {
        title: 'నాన్-టెక్ నుండి ఐటీ ట్రాన్సిషన్',
        desc: 'మెకానికల్, సివిల్, కామర్స్, B.Sc లేదా కెరీర్ గ్యాప్ నుండి సాఫ్ట్‌వేర్ ఇంజనీరింగ్‌లోకి! ముందస్తు కోడింగ్ జ్ఞానం అవసరం లేదు. పూర్తి ఆత్మవిశ్వాసంతో కోడ్ రాసే వరకు 1-ఆన్-1 మెంటార్‌షిప్ ఇస్తాము.',
        bullets: [
          'సులభమైన ప్రోగ్రామింగ్ లాజిక్ & బేసిక్స్',
          'వ్యక్తిగత 1-ఆన్-1 మెంటార్ డౌట్ క్లియరింగ్',
          'రెజ్యూమ్ రీబ్రాండింగ్‌తో పూర్తి కెరీర్ మార్గదర్శనం',
        ],
        footer: '350+ నాన్-టెక్ విద్యార్థులు ప్లేస్ అయ్యారు →',
      },
    ],
    journeyBadge: 'మా ప్రయాణం',
    journeyTitle: 'ఐటీ కెరీర్‌లను తీర్చిదిద్దిన దశాబ్దం (2015 – 2026)',
    milestones: [
      {
        year: '2015',
        title: 'ప్రారంభం',
        desc: 'ప్రోగ్రామింగ్ భాషలు మరియు డేటాబేస్ ఇంజనీరింగ్‌పై ప్రాక్టికల్ ల్యాబ్ ఆధారిత శిక్షణ అందించాలనే లక్ష్యంతో స్థాపించబడింది.',
      },
      {
        year: '2018',
        title: 'ఫుల్ స్టాక్ & కార్పొరేట్ సెల్',
        desc: 'Full Stack Python, Java Microservices, QA Automation కోర్సులను విస్తరించి 25+ సాఫ్ట్‌వేర్ కంపెనీలతో భాగస్వామ్యం.',
      },
      {
        year: '2021',
        title: 'హైబ్రిడ్ లైవ్ క్లాస్‌రూమ్',
        desc: 'పాన్-ఇండియా లైవ్ ఆన్‌లైన్ బ్యాచ్‌లు, రోజువారీ రికార్డింగ్ ఆర్కైవ్‌లు మరియు క్లౌడ్ కోడింగ్ శాండ్‌బాక్స్‌లను ప్రారంభించాము.',
      },
      {
        year: '2024–2026',
        title: '1000+ పూర్వ విద్యార్థుల మైలురాయి',
        desc: '1,000+ ధృవీకరించబడిన ప్లేస్‌మెంట్‌లను దాటి AI ప్రాక్టీస్, కోడింగ్ ప్లేగ్రౌండ్‌లతో కొత్త Hamotech LMS ను ఆవిష్కరించాము.',
      },
    ],
    edgeBadge: 'హమోటెక్ ప్రత్యేకత',
    edgeTitle: '1000+ విద్యార్థులు హమోటెక్‌ను ఎందుకు ఎంచుకున్నారు',
    edgeSubtitle: 'మా శిక్షణా విధానం పాఠ్యపుస్తక సిద్ధాంతం కాకుండా వాస్తవ ఇండస్ట్రీ అవసరాల చుట్టూ నిర్మించబడింది.',
    pillars: [
      {
        num: 1,
        title: 'రియల్-టైమ్ ఇండస్ట్రీ ఫ్యాకల్టీ',
        desc: '10+ ఏళ్ల అనుభవం ఉన్న సీనియర్ సాఫ్ట్‌వేర్ డెవలపర్లు & ఆర్కిటెక్ట్‌ల నుండి నేరుగా నేర్చుకోండి.',
      },
      {
        num: 2,
        title: '100% ప్లేస్‌మెంట్ సపోర్ట్',
        desc: 'డైరెక్ట్ ఇంటర్వ్యూ డ్రైవ్‌లు, రెజ్యూమ్ రివ్యూలు, శాలరీ నెగోషియేషన్ & మాక్ ఇంటర్వ్యూలు.',
      },
      {
        num: 3,
        title: 'హ్యాండ్స్-ఆన్ LMS & కోడింగ్ ల్యాబ్స్',
        desc: 'ఆటో-గ్రేడెడ్ టెస్ట్ కేస్‌లు, సింటాక్స్ గేమ్‌లు మరియు ఇంటరాక్టివ్ పాఠాలతో బ్రౌజర్ IDE లోనే కోడింగ్ ప్రాక్టీస్.',
      },
      {
        num: 4,
        title: 'లైవ్ ఎంటర్‌ప్రైజ్ క్యాప్‌స్టోన్స్',
        desc: 'నిజమైన వ్యాపార సమస్యలను పరిష్కరించే వెబ్ యాప్స్, REST APIలు & డేటాబేస్‌లను నిర్మించి GitHub లో చూపండి.',
      },
      {
        num: 5,
        title: 'రోజువారీ వీడియో బ్యాకప్‌లు & లైఫ్‌టైమ్ యాక్సెస్',
        desc: 'క్లాస్ మిస్ అయ్యారా? మీ పోర్టల్‌లో ఎప్పుడైనా రికార్డింగ్‌లు, కోడ్ స్నిప్పెట్‌లు & నోట్స్ చూడండి.',
      },
      {
        num: 6,
        title: 'పర్సనల్ డౌట్ మెంటర్‌షిప్',
        desc: 'ఎప్పుడూ ఎర్రర్‌లో ఇరుక్కోకండి. ఉదయం & సాయంత్రం 1-ఆన్-1 ల్యాబ్ ట్రైనర్ డెస్క్‌లలో సందేహాలు తీర్చుకోండి.',
      },
    ],
    missionTitle: 'మా లక్ష్యం (Mission)',
    missionDesc:
      'కఠినమైన పరిభాషను తొలగించి, అందుబాటు ధరలో ప్రాక్టికల్ సాఫ్ట్‌వేర్ ఇంజనీరింగ్ విద్యను అందిస్తూ ప్రతి విద్యార్థికి ఉత్తమ ఐటీ ఉద్యోగం కల్పించడం.',
    visionTitle: 'మా దృష్టి (Vision)',
    visionDesc:
      'నాన్-టెక్, ఫ్రెషర్స్ మరియు వర్కింగ్ ప్రొఫెషనల్స్ యజమానులు విశ్వసించే నైపుణ్యం పొందే భారతదేశపు అగ్రగామి టెక్నాలజీ సంస్థగా ఎదగడం.',
    valuesTitle: 'మా విలువలు (Values)',
    valuesDesc:
      'ప్లేస్‌మెంట్ గణాంకాల్లో పారదర్శకత, విద్యార్థి విజయంపై అంకితభావం, ఓపికతో బోధన మరియు ఆధునిక టెక్ స్టాక్‌తో పాఠ్యాంశాల నిరంతర నవీకరణ.',
    ctaBadge: 'మీ ఐటీ మార్పును ప్రారంభించండి',
    ctaTitle: 'మీ కెరీర్‌ను తదుపరి స్థాయికి తీసుకెళ్లడానికి సిద్ధమా?',
    ctaDesc:
      'మా సీనియర్ కౌన్సెలర్లతో నేరుగా మాట్లాడండి. ఉచిత కెరీర్ రోడ్‌మ్యాప్, బ్యాచ్ వివరాలు పొంది రాబోయే ఉచిత డెమో క్లాస్‌లో సీటు రిజర్వ్ చేసుకోండి.',
    ctaCall: 'కాల్ +91 9884166198',
    ctaDemo: 'ఉచిత డెమో బుక్ చేయండి',
  },
  ta: {
    badge: '2015 இல் துவக்கம் • 10+ ஆண்டுகள் சிறப்பு',
    titleLine1: 'தொழில்நுட்பத் துறையில் வாழ்க்கையை உயர்த்துகிறோம்.',
    titleLine2: '1,000+ வெற்றிக் கதைகள்.',
    heroIntro:
      '2015 இல் நிறுவப்பட்ட ஹமோடெக் ஐடி சொல்யூஷன்ஸ் முன்னணி மென்பொருள் பயிற்சி மற்றும் தொழில் வழிகாட்டல் நிறுவனமாகும். பத்து ஆண்டுகளுக்கும் மேலாக பட்டதாரிகள், பணிபுரிவோர் மற்றும் நான்-டெக் மாணவர்களை தொழில்துறை தயார் மென்பொருள் பொறியாளர்களாக உருவாக்கி வருகிறோம்.',
    exploreCta: 'எங்கள் படிப்புகளைப் பாருங்கள்',
    demoCta: 'இலவச ஆலோசனை & டெமோ பதிவு',
    stat1Label: 'பயிற்சி & வேலைவாய்ப்பு',
    stat2Value: '2015 முதல்',
    stat2Label: '10+ ஆண்டு பாரம்பரியம்',
    stat3Label: 'பணியமர்த்தும் நிறுவனங்கள்',
    stat4Label: 'அதிகபட்ச CTC ஊதியம்',
    coreAudiencesBadge: 'எங்கள் முக்கியப் பிரிவுகள்',
    tracksTitle: 'ஒவ்வொரு தொழில் நிலைக்கும் ஏற்ற பயிற்சி',
    tracksSubtitle:
      'நீங்கள் புதிய பட்டதாரியாக இருந்தாலும், பணியில் இருந்தாலும் அல்லது நிரலாக்கத்திற்குப் புதியவராக இருந்தாலும் உங்கள் இலக்குகளுக்கு ஏற்ப சிறப்புப் பயிற்சிகள் உள்ளன.',
    specialityTrack: 'சிறப்புப் பிரிவு',
    tracks: [
      {
        title: 'புதிய பட்டதாரிகளுக்கு',
        desc: 'கல்லூரிப் பாடத்திற்கும் நிறுவன எதிர்பார்ப்புகளுக்கும் இடையேயான இடைவெளியை நிரப்புங்கள். B.Tech, MCA, BCA பட்டதாரிகளுக்கு நேரடி குறியீடு, Git மற்றும் மாதிரி நேர்காணல்கள் மூலம் முதல் சிறந்த வேலை கிடைக்க உதவுகிறோம்.',
        bullets: [
          'கல்லூரி முதல் கார்ப்பரேட் மாற்ற பயிற்சி',
          '4+ நேரடி நிறுவன GitHub திட்டங்கள்',
          'Aptitude & தொழில்நுட்ப நேர்காணல் பயிற்சி',
        ],
        footer: 'சராசரியாக 0 முதல் 6 மாதங்களில் வேலை →',
      },
      {
        title: 'பணிபுரிவோருக்கு',
        desc: 'Support அல்லது Manual QA பணிகளில் இருந்து Full-Stack, Cloud & DevOps அல்லது AI துறைக்கு மாறுங்கள். உங்கள் பணி நேரத்திற்கு ஏற்ப மாலை மற்றும் வார இறுதி நேரடி வகுப்புகள்.',
        bullets: [
          'மாலை & வார இறுதி நேரடி வகுப்புகள்',
          'நவீன Microservices & Cloud கட்டமைப்பு',
          '50% முதல் 150% ஊதிய உயர்வு மாற்றங்கள்',
        ],
        footer: 'மூத்த தொழில்நுட்ப பதவிகளுக்கு உயருங்கள் →',
      },
      {
        title: 'நான்-டெக் முதல் IT மாற்றம்',
        desc: 'மெக்கானிக்கல், சிவில், வணிகம், B.Sc அல்லது பணி இடைவெளி உள்ளவர்கள் IT துறைக்கு வரலாம்! முன் குறியீட்டு அறிவு தேவையில்லை. நம்பிக்கையுடன் குறியீடு எழுதும் வரை 1-க்கு-1 வழிகாட்டல்.',
        bullets: [
          'எளிய நிரலாக்க தர்க்கம் & அடிப்படைகள்',
          'தனிப்பட்ட 1-க்கு-1 வழிகாட்டல் & சந்தேகத் தீர்வு',
          'Resume மேம்பாட்டுடன் முழுமையான வழிகாட்டல்',
        ],
        footer: '350+ நான்-டெக் மாணவர்கள் பணியமர்த்தப்பட்டனர் →',
      },
    ],
    journeyBadge: 'எங்கள் பயணம்',
    journeyTitle: 'IT வாழ்க்கையை உருவாக்கிய பத்தாண்டு (2015 – 2026)',
    milestones: [
      {
        year: '2015',
        title: 'தொடக்கம்',
        desc: 'நிரலாக்க மொழிகள் மற்றும் தரவுத்தளப் பொறியியலில் நேரடி ஆய்வகப் பயிற்சி அளிக்கும் நோக்கத்துடன் தொடங்கப்பட்டது.',
      },
      {
        year: '2018',
        title: 'புல் ஸ்டாக் & நிறுவனப் பிரிவு',
        desc: 'Full Stack Python, Java Microservices மற்றும் QA Automation பாடங்களை விரிவுபடுத்தி 25+ மென்பொருள் நிறுவனங்களுடன் கூட்டாண்மை.',
      },
      {
        year: '2021',
        title: 'ஹைப்ரிட் நேரடி வகுப்பறை',
        desc: 'நாடு முழுவதும் நேரடி ஆன்லைன் வகுப்புகள், தினசரி காணொளிப் பதிவுகள் மற்றும் Cloud Coding தளங்களை அறிமுகப்படுத்தினோம்.',
      },
      {
        year: '2024–2026',
        title: '1000+ மாணவர் சாதனை',
        desc: '1,000+ உறுதிப்படுத்தப்பட்ட வேலைவாய்ப்புகளைக் கடந்து AI பயிற்சி மற்றும் குறியீட்டு அரங்கத்துடன் நவீன Hamotech LMS ஐ உருவாக்கினோம்.',
      },
    ],
    edgeBadge: 'ஹமோடெக் சிறப்பு',
    edgeTitle: '1000+ மாணவர்கள் ஏன் ஹமோடெக்கைத் தேர்ந்தெடுத்தனர்',
    edgeSubtitle: 'எங்கள் பயிற்சி முறை வெறும் புத்தகப் படிப்பாக இல்லாமல் உண்மையான நிறுவனத் தேவைகளுக்கு ஏற்ப வடிவமைக்கப்பட்டுள்ளது.',
    pillars: [
      {
        num: 1,
        title: 'நேரடி தொழில்துறை பயிற்றுநர்கள்',
        desc: '10+ ஆண்டுகள் அனுபவம் கொண்ட மூத்த மென்பொருள் பொறியாளர்களிடம் இருந்து நேரடியாகக் கற்றுக்கொள்ளுங்கள்.',
      },
      {
        num: 2,
        title: '100% வேலைவாய்ப்பு ஆதரவு',
        desc: 'நேரடி நேர்காணல்கள், Resume சரிபார்ப்பு, ஊதியப் பேச்சுவார்த்தை மற்றும் மாதிரி நேர்காணல் பயிற்சிகள்.',
      },
      {
        num: 3,
        title: 'செயல்முறை LMS & குறியீட்டு ஆய்வகம்',
        desc: 'தானியங்கி சோதனை வழக்குகள் மற்றும் எளிய பயிற்சிகளுடன் உலாவியிலேயே குறியீட்டைப் பயிற்சி செய்யுங்கள்.',
      },
      {
        num: 4,
        title: 'நேரடி நிறுவனத் திட்டங்கள்',
        desc: 'உண்மையான வணிகப் பிரச்சினைகளைத் தீர்க்கும் வலை செயலிகள், REST APIகள் & தரவுத்தளங்களை உருவாக்குங்கள்.',
      },
      {
        num: 5,
        title: 'தினசரி காணொளிப் பதிவு & வாழ்நாள் அணுகல்',
        desc: 'வகுப்பைத் தவறவிட்டீர்களா? உங்கள் மாணவர் தளத்தில் எப்போது வேண்டுமானாலும் காணொளிகள் மற்றும் குறிப்புகளைப் பார்க்கலாம்.',
      },
      {
        num: 6,
        title: 'தனிப்பட்ட சந்தேக நிவர்த்தி',
        desc: 'பிழைகளில் சிக்கிக்கொள்ள வேண்டாம். காலை மற்றும் மாலை 1-க்கு-1 ஆய்வக வழிகாட்டலில் சந்தேகங்களைத் தீர்க்கலாம்.',
      },
    ],
    missionTitle: 'எங்கள் நோக்கம் (Mission)',
    missionDesc:
      'சிக்கலான சொற்களை நீக்கி, மலிவு விலையில் செயல்முறை மென்பொருள் கல்வியை வழங்கி ஆர்வமுள்ள அனைவருக்கும் சிறந்த IT வேலைவாய்ப்பை உருவாக்குவது.',
    visionTitle: 'எங்கள் தொலைநோக்கு (Vision)',
    visionDesc:
      'நான்-டெக் மாணவர்கள், பட்டதாரிகள் மற்றும் பணிபுரிவோர் நிறுவனங்கள் நம்பும் உண்மையான திறமையைப் பெறும் இந்தியாவின் முதன்மைத் தொழில்நுட்ப நிறுவனமாகத் திகழ்வது.',
    valuesTitle: 'எங்கள் மதிப்பீடுகள் (Values)',
    valuesDesc:
      'வேலைவாய்ப்புத் தகவல்களில் நேர்மை, மாணவர் வெற்றியில் முழு கவனம், பொறுமையான கற்பித்தல் மற்றும் நவீன பாடத்திட்டப் புதுப்பிப்பு.',
    ctaBadge: 'உங்கள் IT மாற்றத்தைத் தொடங்குங்கள்',
    ctaTitle: 'உங்கள் தொழில் வாழ்க்கையை அடுத்த கட்டத்திற்கு கொண்டு செல்லத் தயாரா?',
    ctaDesc:
      'எங்கள் மூத்த ஆலோசகர்களுடன் நேரடியாகப் பேசுங்கள். இலவச வழிகாட்டல், வகுப்பு நேரங்கள் மற்றும் வரவிருக்கும் இலவச டெமோ வகுப்பில் இடத்தைப் பதிவு செய்யுங்கள்.',
    ctaCall: 'அழைக்க +91 9884166198',
    ctaDemo: 'இலவச டெமோ பதிவு',
  },
  ms: {
    badge: 'Ditubuhkan 2015 • 10+ Tahun Kecemerlangan',
    titleLine1: 'Memperkasa Kerjaya Teknologi.',
    titleLine2: 'Lebih 1,000+ Kisah Kejayaan.',
    heroIntro:
      'Diasaskan pada 2015, Hamotech IT Solutions ialah antara institut latihan perisian dan bimbingan kerjaya terkemuka. Selama lebih sedekad, kami telah menyampaikan program praktikal berorientasikan kerja yang mengubah graduan baru, golongan bekerja, dan pelajar bukan IT menjadi jurutera perisian sedia industri.',
    exploreCta: 'Terokai Kursus Kami',
    demoCta: 'Tempah Kaunseling & Demo Percuma',
    stat1Label: 'Dilatih & Ditempatkan',
    stat2Value: 'Sejak 2015',
    stat2Label: '10+ Tahun Pengalaman',
    stat3Label: 'Rakan Pengambilan',
    stat4Label: 'Pakej CTC Tertinggi',
    coreAudiencesBadge: 'Golongan Sasaran Kami',
    tracksTitle: 'Latihan Khusus Untuk Setiap Peringkat Kerjaya',
    tracksSubtitle:
      'Sama ada anda graduan baru, sedang bekerja dalam bidang teknologi, atau baru mengenali pengaturcaraan, trek khusus kami direka khas untuk matlamat anda.',
    specialityTrack: 'Trek Istimewa',
    tracks: [
      {
        title: 'Untuk Graduan Baru',
        desc: 'Rapatkan jurang antara teori kolej dan jangkaan korporat. Kami membimbing graduan B.Tech, MCA dan BCA melalui pengekodan praktikal, aliran Git, pembinaan portfolio dan temuduga olok-olok.',
        bullets: [
          'Kem latihan peralihan kampus ke korporat',
          '4+ projek capstone GitHub peringkat perusahaan',
          'Persediaan aptitud, penaakulan & temuduga teknikal',
        ],
        footer: 'Purata 0 hingga 6 Bulan ke Penempatan →',
      },
      {
        title: 'Untuk Profesional Bekerja',
        desc: 'Percepatkan kerjaya anda, keluar daripada peranan sokongan atau QA manual, dan beralih ke Full-Stack, Cloud & DevOps atau kejuruteraan AI dengan jadual kelas hujung minggu dan malam yang fleksibel.',
        bullets: [
          'Sesi interaktif waktu malam & hujung minggu',
          'Seni bina mikroservis & awan lanjutan',
          'Peralihan kerjaya dengan kenaikan gaji 50% hingga 150%',
        ],
        footer: 'Tingkat Kemahiran ke Peranan Tech Lead →',
      },
      {
        title: 'Peralihan Bukan IT ke IT',
        desc: 'Daripada jurusan Mekanikal, Awam, Perdagangan, B.Sc atau berehat kerjaya ke kejuruteraan perisian! Tiada pengetahuan pengekodan awal diperlukan. Kami mengajar dari asas bersama mentor 1-lawan-1 yang penyabar.',
        bullets: [
          'Logik pengaturcaraan & asas tanpa jargon rumit',
          'Bimbingan mentor peribadi 1-lawan-1 & sesi soal jawab',
          'Pengubahan semula kerjaya & penjenamaan resume lengkap',
        ],
        footer: '350+ Pelajar Bukan IT Berjaya Ditempatkan →',
      },
    ],
    journeyBadge: 'Perjalanan Kami',
    journeyTitle: 'Sedekad Membentuk Kerjaya IT (2015 – 2026)',
    milestones: [
      {
        year: '2015',
        title: 'Permulaan',
        desc: 'Ditubuhkan dengan misi menyampaikan bimbingan perisian praktikal berasaskan makmal dalam bahasa pengaturcaraan dan kejuruteraan pangkalan data.',
      },
      {
        year: '2018',
        title: 'Full Stack & Unit Korporat',
        desc: 'Mengembangkan kurikulum ke Full Stack Python, Java Microservices dan Automasi QA dengan kerjasama 25+ firma perisian untuk pengambilan kerja.',
      },
      {
        year: '2021',
        title: 'Bilik Darjah Langsung Hibrid',
        desc: 'Melancarkan kumpulan dalam talian langsung seluruh negara bersama pusat bilik darjah fizikal dengan arkib rakaman harian dan kotak pasir awan.',
      },
      {
        year: '2024–2026',
        title: 'Pencapaian 1000+ Alumni',
        desc: 'Melepasi 1,000+ penempatan pelajar terverifikasi serta melancarkan Hamotech LMS generasi baharu dengan latihan AI, taman pengekodan dan mentor kerjaya.',
      },
    ],
    edgeBadge: 'Kelebihan Hamotech',
    edgeTitle: 'Mengapa 1000+ Pelajar Memilih Hamotech',
    edgeSubtitle:
      'Metodologi latihan kami dibina berteraskan keperluan industri praktikal berbanding teori buku teks semata-mata.',
    pillars: [
      {
        num: 1,
        title: 'Tenaga Pengajar Industri Sebenar',
        desc: 'Belajar terus daripada pembangun dan arkitek perisian kanan dengan 10+ tahun pengalaman membina sistem pengeluaran sebenar.',
      },
      {
        num: 2,
        title: 'Sokongan Penempatan 100%',
        desc: 'Pasukan penempatan khusus kami menyusun sesi temuduga terus, semakan resume, bimbingan rundingan gaji dan latihan temuduga.',
      },
      {
        num: 3,
        title: 'LMS Praktikal & Makmal Pengekodan',
        desc: 'Berlatih mengekod dalam IDE pelayar kami dengan kes ujian automatik, permainan sintaks dan tutorial topik interaktif.',
      },
      {
        num: 4,
        title: 'Projek Capstone Perusahaan Langsung',
        desc: 'Bina aplikasi web berskala penuh, REST API dan skema pangkalan data yang menyelesaikan masalah perniagaan sebenar di GitHub anda.',
      },
      {
        num: 5,
        title: 'Sandaran Video Harian & Akses Seumur Hidup',
        desc: 'Terlepas kelas? Tonton semula rakaman sesi, petikan kod, nota dan helaian rujukan pada bila-bila masa melalui portal pelajar anda.',
      },
      {
        num: 6,
        title: 'Pementoran Soal Jawab Peribadi',
        desc: 'Jangan sesekali tersekat pada ralat kod. Hantar tiket keraguan atau sertai meja pengajar makmal 1-lawan-1 setiap pagi dan petang.',
      },
    ],
    missionTitle: 'Misi Kami',
    missionDesc:
      'Mendemokrasikan pendidikan kejuruteraan perisian bertaraf dunia dengan menghapuskan jargon, menawarkan latihan praktikal mampu milik, dan menghubungkan setiap pelajar bersemangat ke kerjaya IT.',
    visionTitle: 'Visi Kami',
    visionDesc:
      'Menjadi institut teknologi vokasional paling dihormati di mana penukar kerjaya bukan IT, graduan baru dan profesional memperoleh kecekapan tulen yang diyakini majikan.',
    valuesTitle: 'Nilai Teras Kami',
    valuesDesc:
      'Integriti dalam metrik penempatan, fokus berterusan terhadap kejayaan pelajar, pengajaran berempati serta komitmen mengemas kini kurikulum mengikut teknologi terkini.',
    ctaBadge: 'Mulakan Transformasi IT Anda',
    ctaTitle: 'Bersedia untuk membawa kerjaya anda ke tahap seterusnya?',
    ctaDesc:
      'Bercakap terus dengan kaunselor kanan kami. Dapatkan pelan laluan kerjaya percuma, jadual kelas dan tempah tempat anda untuk sesi demo percuma akan datang.',
    ctaCall: 'Hubungi +91 9884166198',
    ctaDemo: 'Tempah Demo Percuma',
  },
};

export interface ContactStrings {
  badge: string;
  pageTitle: string;
  pageSubtitle: string;
  callDirectlyLabel: string;
  callHours: string;
  emailInquiriesLabel: string;
  emailReply: string;
  whatsappLabel: string;
  joinChannel: string;
  whatsappDesc: string;
  locationLabel: string;
  locationCity: string;
  locationRoad: string;
  formTitle: string;
  formSubtitle: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  mobileLabel: string;
  courseLabel: string;
  questionsLabel: string;
  questionsPlaceholder: string;
  submitBtn: string;
  submittingBtn: string;
  nameRequiredError: string;
  mobileInvalidError: string;
  submitSuccessDefault: string;
  submitErrorDefault: string;
  fallbackCourseOptions: { value: string; label: string }[];
  mapTitle: string;
  mapCity: string;
  openApp: string;
  needDirections: string;
  addressTitle: string;
  phoneKey: string;
  emailKey: string;
  hoursKey: string;
  hoursValue: string;
}

export const CONTACT_I18N: Record<LanguageCode, ContactStrings> = {
  en: {
    badge: 'Connect With Hamotech IT Solutions',
    pageTitle: 'Talk to Our Career Counselors',
    pageSubtitle:
      'Have questions about course curriculum, batch schedules, fees, or 100% placement support? Reach out directly or visit our training center in Guduvanchery, Chennai.',
    callDirectlyLabel: 'Call Directly',
    callHours: 'Mon–Sat: 8 AM to 8:30 PM',
    emailInquiriesLabel: 'Email Inquiries',
    emailReply: 'Quick response within 2 hours',
    whatsappLabel: 'WhatsApp Updates',
    joinChannel: 'Join Channel',
    whatsappDesc: 'Batch schedules & placement alerts',
    locationLabel: 'Institute Location',
    locationCity: 'Guduvanchery, Chennai',
    locationRoad: 'GST Road, Chennai – 603202',
    formTitle: 'Send an Enquiry / Book Free Demo',
    formSubtitle:
      'Fill in your details and our senior tech counselor will get in touch with you right away.',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'e.g. Ramesh Reddy',
    mobileLabel: 'Mobile Number',
    courseLabel: 'Course Interested In',
    questionsLabel: 'Questions, Career Goals or Preferred Demo Slot (Optional)',
    questionsPlaceholder:
      'Mention your qualification, current job/college, or preferred timing (Morning, Evening, Weekend)...',
    submitBtn: 'Submit Enquiry & Book Free Demo',
    submittingBtn: 'Submitting...',
    nameRequiredError: 'Please enter your name.',
    mobileInvalidError: 'Please enter a valid 10-digit mobile number.',
    submitSuccessDefault:
      'Thank you! Our counseling team will call you within 2 hours to confirm your demo slot.',
    submitErrorDefault: 'Failed to submit enquiry. Please try again.',
    fallbackCourseOptions: [
      { value: 'Full Stack Development', label: 'Full Stack Development (MERN / Python / Java)' },
      { value: 'Python Programming', label: 'Full Stack Python & Django' },
      { value: 'Java Programming', label: 'Full Stack Java & Spring Boot' },
      { value: 'Software Testing', label: 'Software Automation Testing (Selenium)' },
      { value: 'Cloud & DevOps', label: 'Cloud Computing & DevOps (AWS/Azure)' },
      { value: 'Data Science & AI', label: 'Data Science, Analytics & AI' },
      { value: 'Non-Tech to IT Transition', label: 'Non-Tech to IT Switch Program' },
    ],
    mapTitle: 'Google Map Location',
    mapCity: 'Guduvanchery, Chennai, Tamil Nadu – 603202',
    openApp: 'Open App',
    needDirections: 'Need instant directions?',
    addressTitle: 'Center Address & Timings',
    phoneKey: 'Phone:',
    emailKey: 'Email:',
    hoursKey: 'Hours:',
    hoursValue: 'Mon–Sat 8:00 AM – 8:30 PM',
  },
  te: {
    badge: 'హమోటెక్ ఐటీ సొల్యూషన్స్‌తో సంప్రదించండి',
    pageTitle: 'మా కెరీర్ కౌన్సెలర్లతో మాట్లాడండి',
    pageSubtitle:
      'కోర్సు సిలబస్, బ్యాచ్ సమయాలు, ఫీజులు లేదా 100% ప్లేస్‌మెంట్ సపోర్ట్ గురించి సందేహాలు ఉన్నాయా? నేరుగా సంప్రదించండి లేదా గుడువాంచేరి, చెన్నై లోని మా ట్రైనింగ్ సెంటర్‌ను సందర్శించండి.',
    callDirectlyLabel: 'నేరుగా కాల్ చేయండి',
    callHours: 'సోమ–శని: ఉదయం 8 నుండి రాత్రి 8:30 వరకు',
    emailInquiriesLabel: 'ఇమెయిల్ విచారణలు',
    emailReply: '2 గంటల్లో త్వరిత సమాధానం',
    whatsappLabel: 'WhatsApp అప్‌డేట్స్',
    joinChannel: 'ఛానెల్‌లో చేరండి',
    whatsappDesc: 'బ్యాచ్ షెడ్యూల్స్ & ప్లేస్‌మెంట్ అలర్ట్స్',
    locationLabel: 'ఇన్‌స్టిట్యూట్ లొకేషన్',
    locationCity: 'గుడువాంచేరి, చెన్నై',
    locationRoad: 'GST రోడ్, చెన్నై – 603202',
    formTitle: 'విచారణ పంపండి / ఉచిత డెమో బుక్ చేయండి',
    formSubtitle:
      'మీ వివరాలను నమోదు చేయండి; మా సీనియర్ టెక్ కౌన్సెలర్ వెంటనే మిమ్మల్ని సంప్రదిస్తారు.',
    fullNameLabel: 'పూర్తి పేరు',
    fullNamePlaceholder: 'ఉదా. రమేష్ రెడ్డి',
    mobileLabel: 'మొబైల్ నంబర్',
    courseLabel: 'ఆసక్తి ఉన్న కోర్సు',
    questionsLabel: 'ప్రశ్నలు, కెరీర్ లక్ష్యాలు లేదా డెమో సమయం (ఐచ్ఛికం)',
    questionsPlaceholder:
      'మీ అర్హత, ప్రస్తుత ఉద్యోగం/కళాశాల లేదా ఇష్టమైన సమయం (ఉదయం, సాయంత్రం, వీకెండ్) తెలియజేయండి...',
    submitBtn: 'విచారణ పంపి ఉచిత డెమో బుక్ చేయండి',
    submittingBtn: 'సమర్పిస్తోంది...',
    nameRequiredError: 'దయచేసి మీ పేరు నమోదు చేయండి.',
    mobileInvalidError: 'దయచేసి సరైన 10-అంకెల మొబైల్ నంబర్ నమోదు చేయండి.',
    submitSuccessDefault:
      'ధన్యవాదాలు! మీ డెమో స్లాట్‌ను నిర్ధారించడానికి మా కౌన్సెలింగ్ బృందం 2 గంటల్లో మీకు కాల్ చేస్తుంది.',
    submitErrorDefault: 'విచారణ పంపడం విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    fallbackCourseOptions: [
      { value: 'Full Stack Development', label: 'ఫుల్ స్టాక్ డెవలప్‌మెంట్ (MERN / Python / Java)' },
      { value: 'Python Programming', label: 'ఫుల్ స్టాక్ పైథాన్ & జాంగో' },
      { value: 'Java Programming', label: 'ఫుల్ స్టాక్ జావా & స్ప్రింగ్ బూట్' },
      { value: 'Software Testing', label: 'సాఫ్ట్‌వేర్ ఆటోమేషన్ టెస్టింగ్ (Selenium)' },
      { value: 'Cloud & DevOps', label: 'క్లౌడ్ కంప్యూటింగ్ & DevOps (AWS/Azure)' },
      { value: 'Data Science & AI', label: 'డేటా సైన్స్, అనలిటిక్స్ & AI' },
      { value: 'Non-Tech to IT Transition', label: 'నాన్-టెక్ నుండి ఐటీ స్విచ్ ప్రోగ్రామ్' },
    ],
    mapTitle: 'Google Map లొకేషన్',
    mapCity: 'గుడువాంచేరి, చెన్నై, తమిళనాడు – 603202',
    openApp: 'యాప్ తెరవండి',
    needDirections: 'వెంటనే దిశలు కావాలా?',
    addressTitle: 'సెంటర్ చిరునామా & సమయాలు',
    phoneKey: 'ఫోన్:',
    emailKey: 'ఇమెయిల్:',
    hoursKey: 'సమయాలు:',
    hoursValue: 'సోమ–శని ఉదయం 8:00 – రాత్రి 8:30',
  },
  ta: {
    badge: 'ஹமோடெக் ஐடி சொல்யூஷன்ஸுடன் தொடர்புகொள்ளுங்கள்',
    pageTitle: 'எங்கள் தொழில் ஆலோசகர்களிடம் பேசுங்கள்',
    pageSubtitle:
      'பாடத்திட்டம், வகுப்பு நேரங்கள், கட்டணம் அல்லது 100% வேலைவாய்ப்பு ஆதரவு குறித்து கேள்விகள் உள்ளதா? நேரடியாகத் தொடர்பு கொள்ளவும் அல்லது கூடுவாஞ்சேரி, சென்னை மையத்தை நேரில் பார்வையிடவும்.',
    callDirectlyLabel: 'நேரடியாக அழைக்கவும்',
    callHours: 'திங்கள்–சனி: காலை 8 முதல் இரவு 8:30 வரை',
    emailInquiriesLabel: 'மின்னஞ்சல் விசாரணைகள்',
    emailReply: '2 மணி நேரத்திற்குள் விரைவான பதில்',
    whatsappLabel: 'WhatsApp தகவல்கள்',
    joinChannel: 'சேனலில் சேரவும்',
    whatsappDesc: 'வகுப்பு அட்டவணை & வேலைவாய்ப்பு அறிவிப்புகள்',
    locationLabel: 'பயிற்சி மைய இடம்',
    locationCity: 'கூடுவாஞ்சேரி, சென்னை',
    locationRoad: 'GST சாலை, சென்னை – 603202',
    formTitle: 'விசாரணை அனுப்பவும் / இலவச டெமோ பதிவு செய்யவும்',
    formSubtitle:
      'உங்கள் விவரங்களைப் பூர்த்தி செய்யுங்கள்; எங்கள் மூத்த தொழில்நுட்ப ஆலோசகர் உடனடியாக உங்களைத் தொடர்பு கொள்வார்.',
    fullNameLabel: 'முழுப் பெயர்',
    fullNamePlaceholder: 'எ.கா. ரமேஷ் ரெட்டி',
    mobileLabel: 'கைபேசி எண்',
    courseLabel: 'விரும்பும் படிப்பு',
    questionsLabel: 'கேள்விகள், இலக்குகள் அல்லது விரும்பும் டெமோ நேரம் (விருப்பத்தேர்வு)',
    questionsPlaceholder:
      'உங்கள் கல்வித் தகுதி, தற்போதைய பணி/கல்லூரி அல்லது விரும்பும் நேரம் (காலை, மாலை, வார இறுதி) குறிப்பிடவும்...',
    submitBtn: 'விசாரணை அனுப்பி இலவச டெமோ பதிவு செய்க',
    submittingBtn: 'சமர்ப்பிக்கிறது...',
    nameRequiredError: 'தயவுசெய்து உங்கள் பெயரை உள்ளிடவும்.',
    mobileInvalidError: 'தயவுசெய்து சரியான 10 இலக்க கைபேசி எண்ணை உள்ளிடவும்.',
    submitSuccessDefault:
      'நன்றி! உங்கள் டெமோ வகுப்பு நேரத்தை உறுதிப்படுத்த எங்கள் ஆலோசனைக் குழு 2 மணி நேரத்திற்குள் உங்களை அழைக்கும்.',
    submitErrorDefault: 'விசாரணையைச் சமர்ப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    fallbackCourseOptions: [
      { value: 'Full Stack Development', label: 'புல் ஸ்டாக் மேம்பாடு (MERN / Python / Java)' },
      { value: 'Python Programming', label: 'புல் ஸ்டாக் பைதான் & ஜாங்கோ' },
      { value: 'Java Programming', label: 'புல் ஸ்டாக் ஜாவா & ஸ்பிரிங் பூட்' },
      { value: 'Software Testing', label: 'மென்பொருள் ஆட்டோமேஷன் சோதனை (Selenium)' },
      { value: 'Cloud & DevOps', label: 'கிளவுட் கம்ப்யூட்டிங் & DevOps (AWS/Azure)' },
      { value: 'Data Science & AI', label: 'டேட்டா சயின்ஸ், பகுப்பாய்வு & AI' },
      { value: 'Non-Tech to IT Transition', label: 'நான்-டெக் முதல் IT மாற்றப் பயிற்சி' },
    ],
    mapTitle: 'Google Map இருப்பிடம்',
    mapCity: 'கூடுவாஞ்சேரி, சென்னை, தமிழ்நாடு – 603202',
    openApp: 'செயலியில் திற',
    needDirections: 'உடனடி வழிகாட்டுதல் தேவையா?',
    addressTitle: 'மைய முகவரி & நேரங்கள்',
    phoneKey: 'தொலைபேசி:',
    emailKey: 'மின்னஞ்சல்:',
    hoursKey: 'நேரங்கள்:',
    hoursValue: 'திங்கள்–சனி காலை 8:00 – இரவு 8:30',
  },
  ms: {
    badge: 'Berhubung Dengan Hamotech IT Solutions',
    pageTitle: 'Bercakap Dengan Kaunselor Kerjaya Kami',
    pageSubtitle:
      'Ada soalan tentang kurikulum kursus, jadual kumpulan, yuran atau sokongan penempatan 100%? Hubungi kami terus atau kunjungi pusat latihan kami di Guduvanchery, Chennai.',
    callDirectlyLabel: 'Hubungi Terus',
    callHours: 'Isn–Sab: 8 PG hingga 8:30 MLM',
    emailInquiriesLabel: 'Pertanyaan E-mel',
    emailReply: 'Maklum balas pantas dalam masa 2 jam',
    whatsappLabel: 'Kemas Kini WhatsApp',
    joinChannel: 'Sertai Saluran',
    whatsappDesc: 'Jadual kelas & makluman penempatan',
    locationLabel: 'Lokasi Institut',
    locationCity: 'Guduvanchery, Chennai',
    locationRoad: 'GST Road, Chennai – 603202',
    formTitle: 'Hantar Pertanyaan / Tempah Demo Percuma',
    formSubtitle:
      'Isikan butiran anda dan kaunselor teknologi kanan kami akan menghubungi anda dengan segera.',
    fullNameLabel: 'Nama Penuh',
    fullNamePlaceholder: 'cth. Ramesh Reddy',
    mobileLabel: 'Nombor Telefon Bimbit',
    courseLabel: 'Kursus Yang Diminati',
    questionsLabel: 'Soalan, Matlamat Kerjaya atau Slot Demo Pilihan (Pilihan)',
    questionsPlaceholder:
      'Nyatakan kelayakan, pekerjaan/kolej semasa atau masa pilihan (Pagi, Petang, Hujung Minggu)...',
    submitBtn: 'Hantar Pertanyaan & Tempah Demo Percuma',
    submittingBtn: 'Menghantar...',
    nameRequiredError: 'Sila masukkan nama anda.',
    mobileInvalidError: 'Sila masukkan nombor telefon 10 digit yang sah.',
    submitSuccessDefault:
      'Terima kasih! Pasukan kaunseling kami akan menghubungi anda dalam masa 2 jam untuk mengesahkan slot demo anda.',
    submitErrorDefault: 'Gagal menghantar pertanyaan. Sila cuba lagi.',
    fallbackCourseOptions: [
      { value: 'Full Stack Development', label: 'Pembangunan Full Stack (MERN / Python / Java)' },
      { value: 'Python Programming', label: 'Full Stack Python & Django' },
      { value: 'Java Programming', label: 'Full Stack Java & Spring Boot' },
      { value: 'Software Testing', label: 'Ujian Automasi Perisian (Selenium)' },
      { value: 'Cloud & DevOps', label: 'Pengkomputeran Awan & DevOps (AWS/Azure)' },
      { value: 'Data Science & AI', label: 'Sains Data, Analitik & AI' },
      { value: 'Non-Tech to IT Transition', label: 'Program Peralihan Bukan IT ke IT' },
    ],
    mapTitle: 'Lokasi Google Map',
    mapCity: 'Guduvanchery, Chennai, Tamil Nadu – 603202',
    openApp: 'Buka Aplikasi',
    needDirections: 'Perlukan arah serta-merta?',
    addressTitle: 'Alamat Pusat & Waktu Operasi',
    phoneKey: 'Telefon:',
    emailKey: 'E-mel:',
    hoursKey: 'Waktu:',
    hoursValue: 'Isn–Sab 8:00 PG – 8:30 MLM',
  },
};

export interface CourseDetailStrings {
  home: string;
  courses: string;
  courseDetails: string;
  liveRecorded: string;
  syllabusTitle: string;
  syllabusSubtitle: string;
  collapseAll: string;
  viewAllTopics: string;
  loadingSyllabus: string;
  readLesson: string;
  topicsUpdatingSoon: string;
  syllabusComingSoon: string;
  courseFee: string;
  emiAvailable: string;
  enrollNow: string;
  downloadBrochure: string;
  toolsYouLearn: string;
  toolsUpdatedBy: string;
  trainer: string;
  instructorTba: string;
}

export const COURSE_DETAIL_I18N: Record<LanguageCode, CourseDetailStrings> = {
  en: {
    home: 'Home',
    courses: 'Courses',
    courseDetails: 'Course Details',
    liveRecorded: 'Live + recorded',
    syllabusTitle: 'Syllabus & Curriculum',
    syllabusSubtitle: 'Comprehensive module-by-module breakdown with hands-on topics.',
    collapseAll: 'Collapse All',
    viewAllTopics: 'View All Topics',
    loadingSyllabus: 'Loading syllabus...',
    readLesson: 'Read Lesson',
    topicsUpdatingSoon: 'Detailed topics outline updating soon.',
    syllabusComingSoon:
      'Detailed syllabus modules will be published soon. Contact counseling for a live walkthrough.',
    courseFee: 'Course fee',
    emiAvailable: 'EMI available',
    enrollNow: 'Enroll now',
    downloadBrochure: 'Download brochure',
    toolsYouLearn: 'Tools you learn',
    toolsUpdatedBy: 'Tools & stack updated by instructor.',
    trainer: 'Trainer',
    instructorTba: 'Instructor TBA',
  },
  te: {
    home: 'హోమ్',
    courses: 'కోర్సులు',
    courseDetails: 'కోర్సు వివరాలు',
    liveRecorded: 'లైవ్ + రికార్డెడ్',
    syllabusTitle: 'సిలబస్ & పాఠ్యాంశం',
    syllabusSubtitle: 'హ్యాండ్స్-ఆన్ టాపిక్స్‌తో మాడ్యూల్ వారీగా పూర్తి వివరాలు.',
    collapseAll: 'అన్నీ మూసివేయండి',
    viewAllTopics: 'అన్ని టాపిక్స్ చూడండి',
    loadingSyllabus: 'సిలబస్ లోడ్ అవుతోంది...',
    readLesson: 'పాఠం చదవండి',
    topicsUpdatingSoon: 'వివరణాత్మక టాపిక్స్ త్వరలో అప్‌డేట్ అవుతాయి.',
    syllabusComingSoon:
      'వివరణాత్మక సిలబస్ మాడ్యూల్స్ త్వరలో ప్రచురించబడతాయి. లైవ్ డెమో కోసం కౌన్సెలింగ్‌ను సంప్రదించండి.',
    courseFee: 'కోర్సు ఫీజు',
    emiAvailable: 'EMI సౌకర్యం కలదు',
    enrollNow: 'ఇప్పుడే చేరండి',
    downloadBrochure: 'బ్రోచర్ డౌన్‌లోడ్',
    toolsYouLearn: 'మీరు నేర్చుకునే టూల్స్',
    toolsUpdatedBy: 'టూల్స్ & స్టాక్ వివరాలు ట్రైనర్ అప్‌డేట్ చేస్తారు.',
    trainer: 'ట్రైనర్',
    instructorTba: 'ఇన్‌స్ట్రక్టర్ త్వరలో ప్రకటించబడును',
  },
  ta: {
    home: 'முகப்பு',
    courses: 'படிப்புகள்',
    courseDetails: 'படிப்பு விவரங்கள்',
    liveRecorded: 'நேரலை + பதிவு',
    syllabusTitle: 'பாடத்திட்டம் & பாடப்பிரிவுகள்',
    syllabusSubtitle: 'செயல்முறைத் தலைப்புகளுடன் தொகுதி வாரியான முழுமையான விவரம்.',
    collapseAll: 'அனைத்தையும் சுருக்கு',
    viewAllTopics: 'அனைத்து தலைப்புகளையும் காண்க',
    loadingSyllabus: 'பாடத்திட்டம் ஏற்றப்படுகிறது...',
    readLesson: 'பாடம் படிக்க',
    topicsUpdatingSoon: 'விரிவான தலைப்புகள் விரைவில் புதுப்பிக்கப்படும்.',
    syllabusComingSoon:
      'விரிவான பாடத்திட்டத் தொகுதிகள் விரைவில் வெளியிடப்படும். நேரடி விளக்கத்திற்கு ஆலோசனை மையத்தைத் தொடர்பு கொள்ளவும்.',
    courseFee: 'படிப்பு கட்டணம்',
    emiAvailable: 'EMI வசதி உள்ளது',
    enrollNow: 'இப்போதே சேரவும்',
    downloadBrochure: 'விவரக் கையேடு பதிவிறக்க',
    toolsYouLearn: 'நீங்கள் கற்கும் கருவிகள்',
    toolsUpdatedBy: 'கருவிகள் & தொழில்நுட்பங்கள் பயிற்றுநரால் புதுப்பிக்கப்படும்.',
    trainer: 'பயிற்றுநர்',
    instructorTba: 'பயிற்றுநர் விரைவில் அறிவிக்கப்படுவார்',
  },
  ms: {
    home: 'Laman Utama',
    courses: 'Kursus',
    courseDetails: 'Butiran Kursus',
    liveRecorded: 'Langsung + rakaman',
    syllabusTitle: 'Silibus & Kurikulum',
    syllabusSubtitle: 'Pecahan komprehensif modul demi modul dengan topik praktikal.',
    collapseAll: 'Lipat Semua',
    viewAllTopics: 'Lihat Semua Topik',
    loadingSyllabus: 'Memuatkan silibus...',
    readLesson: 'Baca Pelajaran',
    topicsUpdatingSoon: 'Garis panduan topik terperinci sedang dikemas kini.',
    syllabusComingSoon:
      'Modul silibus terperinci akan diterbitkan tidak lama lagi. Hubungi kaunseling untuk penerangan langsung.',
    courseFee: 'Yuran kursus',
    emiAvailable: 'Bayaran ansuran (EMI) tersedia',
    enrollNow: 'Daftar sekarang',
    downloadBrochure: 'Muat turun risalah',
    toolsYouLearn: 'Alatan yang dipelajari',
    toolsUpdatedBy: 'Alatan & teknologi dikemas kini oleh pengajar.',
    trainer: 'Pengajar',
    instructorTba: 'Pengajar Akan Diumumkan',
  },
};
