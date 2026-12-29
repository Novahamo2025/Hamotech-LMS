import { LanguageCode } from '../types';

export interface LocalizedUIStrings {
  portalTitle: string;
  activeCourse: string;
  progressText: (done: number, total: number, pct: number) => string;
  filterPlaceholder: string;
  prevTopic: string;
  nextTopic: string;
  markCompleted: string;
  completedBadge: string;
  keyConcepts: string;
  syntaxSnippet: string;
  copy: string;
  copied: string;
  sandboxTitle: string;
  sandboxDesc: string;
  runCode: string;
  running: string;
  reset: string;
  consoleOutput: string;
  lineByLineTitle: string;
  useCaseTitle: string;
  bestPracticesTitle: string;
  completeAndNext: string;
  guestNotice: string;
  signInStudent: string;
  previewBannerTitle: (courseTitle: string) => string;
  previewBannerDesc: string;
  enrollInCourse: string;
  enrolledTrackBadge: string;
  signOut: string;
  moduleLabel: (num: number, title: string) => string;
  topicsCount: (count: number) => string;
  // Main Dashboard Keys
  dashboardTitle: string;
  welcomeStudent: (name: string) => string;
  dashboardSubtitle: string;
  myCoursesSectionTitle: string;
  myCoursesSectionDesc: string;
  startLearning: string;
  continueLearning: string;
  backToCourses: string;
  curriculumPending: string;
  noModulesYetTitle: string;
  noModulesYetDesc: string;
  switchToPython: string;
  // Extended Sections: Webinars, Workshops, Placements, Contact
  webinarsTitle: string;
  webinarsDesc: string;
  registerWebinar: string;
  workshopsTitle: string;
  workshopsDesc: string;
  reserveSeat: string;
  seatsLeftText: (seats: number) => string;
  placementsTitle: string;
  placementsDesc: string;
  highestPackageLabel: string;
  placementRateLabel: string;
  partnerCompaniesLabel: string;
  viewAllPlacements: string;
  supportTitle: string;
  supportDesc: string;
  whatsappTitle: string;
  whatsappDesc: string;
  trainerDoubtTitle: string;
  trainerDoubtDesc: string;
  whatsappHelp: string;
  emailUs: string;
  callUs: string;
  trainingCenters: string;
  facultyLabel: string;
  moduleQuizTitle: (num: number) => string;
  takeQuiz: string;
  readyForQuizBanner: (num: number) => string;
  takeModuleQuizCta: (num: number) => string;
  interactivePythonExample: string;
  consoleOutputLabel: string;
  importantNoteLabel: string;
  practiceExerciseLabel: string;
  handsOnLabLabel: string;
  starterCodeLabel: string;
  loadIntoSandbox: string;
  showHint: string;
  hideHint: string;
  hintLabel: string;
  revealSolution: string;
  hideSolution: string;
  solutionCodeLabel: string;
  explanationLabel: string;
  editableSandbox: string;
  runAndTest: string;
  sandboxOutputLabel: string;
  matchesExpected: string;
  runtimeErrorLabel: string;
  expectedOutputLabel: string;
  testInputStdin: string;
  enterInputPlaceholder: string;
  topicsPreviewMode: (count: number) => string;
  manageCurriculumAdmin: string;
  manageFacultyPortal: string;
  hideTopicsSidebar: string;
  showTopicsSidebar: string;
  endOfModuleQuiz: (num: number) => string;
  passThreshold: (score: number) => string;
  backToLesson: string;
  noQuizQuestionsTitle: string;
  noQuizQuestionsDesc: string;
  returnToTopics: string;
  retakeQuiz: string;
  backToCurriculum: string;
  detailedAnswerReview: string;
  correctLabel: string;
  incorrectLabel: string;
  answeredLabel: (done: number, total: number) => string;
  questionsCountLabel: (count: number) => string;
  quizResultTitle: (num: number) => string;
  quizPassedHeadline: string;
  quizKeepPracticingHeadline: string;
  quizScoreBreakdown: (correct: number, total: number) => string;
}

export const UI_I18N: Record<LanguageCode, LocalizedUIStrings> = {
  en: {
    portalTitle: 'Student Learning Portal',
    activeCourse: 'Active Track',
    progressText: (done, total, pct) => `${done} of ${total} topics completed (${pct}%)`,
    filterPlaceholder: 'Filter topics...',
    prevTopic: 'Previous Topic',
    nextTopic: 'Next Topic',
    markCompleted: 'Mark Completed',
    completedBadge: 'Completed ✓',
    keyConcepts: 'Key Concepts & Principles',
    syntaxSnippet: 'Syntax & Example Snippet',
    copy: 'Copy',
    copied: 'Copied',
    sandboxTitle: 'Try It Yourself • Interactive Code Sandbox',
    sandboxDesc: 'Modify the code and click "Run Code" to see real output.',
    runCode: 'Run Code ▶',
    running: 'Running...',
    reset: 'Reset',
    consoleOutput: 'Console Output:',
    lineByLineTitle: 'Line-by-Line Explanation',
    useCaseTitle: 'Real-World Production Use Case',
    bestPracticesTitle: 'Industry Best Practices',
    completeAndNext: 'Complete & Next Topic ❯',
    guestNotice: 'You are viewing the Student Learning Portal in Guest Preview Mode.',
    signInStudent: '⚡ Sign In (Test Student)',
    previewBannerTitle: (title) => `Previewing Course • ${title}`,
    previewBannerDesc: 'Enroll to track topic completions, save your code, and qualify for placement certification.',
    enrollInCourse: 'Enroll in Course',
    enrolledTrackBadge: 'Enrolled Track',
    signOut: 'Sign Out',
    moduleLabel: (num, title) => `Module ${num} · ${title}`,
    topicsCount: (count) => `${count} topics`,
    dashboardTitle: 'Student Dashboard',
    welcomeStudent: (name) => `Welcome back, ${name}! 👋`,
    dashboardSubtitle: 'Select your course below to enter your interactive topic-by-topic learning workspace.',
    myCoursesSectionTitle: 'My Courses & Available Learning Tracks',
    myCoursesSectionDesc: 'Pick a course and click "Start Learning" to begin your structured step-by-step curriculum.',
    startLearning: 'Start Learning ▶',
    continueLearning: 'Continue Learning ▶',
    backToCourses: '❮ Back to My Courses',
    curriculumPending: 'Curriculum in Preparation',
    noModulesYetTitle: 'Curriculum in Preparation',
    noModulesYetDesc: 'The syllabus and topics for this course are currently being prepared by our faculty. You can return to your dashboard or explore Python Basics.',
    switchToPython: 'Switch to Python Basics ▶',
    webinarsTitle: 'Upcoming Live Webinars & Masterclasses',
    webinarsDesc: 'Join live interactive sessions with tech leads and senior software architects.',
    registerWebinar: 'Register / Join Free ▶',
    workshopsTitle: 'Hands-on Workshops & Project Bootcamps',
    workshopsDesc: 'Build and deploy production projects in intensive weekend guided sprints.',
    reserveSeat: 'Reserve Seat ▶',
    seatsLeftText: (seats) => `${seats} seats left`,
    placementsTitle: 'Placement Drives & Student Success Stories',
    placementsDesc: 'Over 1,000+ students placed in top tech companies with guaranteed career support.',
    highestPackageLabel: 'Highest CTC',
    placementRateLabel: 'Placement Rate',
    partnerCompaniesLabel: 'Hiring Partners',
    viewAllPlacements: 'View Placement Success Stories →',
    supportTitle: 'Student Support & Mentor Helpline',
    supportDesc: 'Get 1-on-1 doubt assistance, batch guidance, and faculty mentorship anytime.',
    whatsappTitle: 'WhatsApp Student Hotline',
    whatsappDesc: 'Direct WhatsApp contact with Hamotech student advisors for curriculum, batch queries, and labs.',
    trainerDoubtTitle: 'Trainer Doubt Clearing Desk',
    trainerDoubtDesc: 'Send your programming code doubts, homework issues, and project reviews directly to trainers.',
    whatsappHelp: 'Chat on WhatsApp',
    emailUs: 'Email Support Desk',
    callUs: 'Call Helpline',
    trainingCenters: 'Classroom & Online Training Centers',
    facultyLabel: 'Faculty:',
    moduleQuizTitle: (num) => `Module ${num} Quiz`,
    takeQuiz: 'Take Quiz',
    readyForQuizBanner: (num) => `End of Module ${num} — Ready for Your Quiz?`,
    takeModuleQuizCta: (num) => `Take Module ${num} Quiz ▶`,
    interactivePythonExample: 'Interactive Python Example',
    consoleOutputLabel: 'Console Output',
    importantNoteLabel: 'Important Note',
    practiceExerciseLabel: 'Practice Exercise',
    handsOnLabLabel: 'Hands-on Lab',
    starterCodeLabel: 'Starter Code:',
    loadIntoSandbox: 'Load into Sandbox',
    showHint: '💡 Show Hint',
    hideHint: 'Hide Hint',
    hintLabel: 'Hint:',
    revealSolution: '✓ Reveal Solution',
    hideSolution: 'Hide Solution',
    solutionCodeLabel: 'Solution Code:',
    explanationLabel: 'Explanation:',
    editableSandbox: 'Editable Sandbox',
    runAndTest: 'Run & Test',
    sandboxOutputLabel: 'Sandbox Output',
    matchesExpected: 'Matches Expected',
    runtimeErrorLabel: 'Runtime / Syntax Error',
    expectedOutputLabel: 'Expected Output:',
    testInputStdin: 'Test Input (stdin):',
    enterInputPlaceholder: 'Enter sample input value(s)...',
    topicsPreviewMode: (count) => `${count} Curriculum Topics • Preview Mode`,
    manageCurriculumAdmin: 'Manage Curriculum in Admin →',
    manageFacultyPortal: 'Manage in Faculty Portal →',
    hideTopicsSidebar: 'Collapse topics sidebar',
    showTopicsSidebar: 'Expand topics sidebar',
    endOfModuleQuiz: (num) => `End-of-Module Quiz • Module ${num}`,
    passThreshold: (score) => `Pass Threshold: ${score}%`,
    backToLesson: 'Back to Lesson',
    noQuizQuestionsTitle: 'No Quiz Questions Uploaded Yet',
    noQuizQuestionsDesc: 'Your trainer has not uploaded quiz questions for this module yet. Please review the module topics or check back shortly.',
    returnToTopics: 'Return to Topics',
    retakeQuiz: 'Retake Quiz',
    backToCurriculum: 'Back to Curriculum',
    detailedAnswerReview: 'Detailed Answer Review',
    correctLabel: 'Correct',
    incorrectLabel: 'Incorrect',
    answeredLabel: (done, total) => `Answered: ${done} / ${total}`,
    questionsCountLabel: (count) => `${count} Question${count === 1 ? '' : 's'}`,
    quizResultTitle: (num) => `Module ${num} Quiz Result`,
    quizPassedHeadline: 'Congratulations! Quiz Passed',
    quizKeepPracticingHeadline: 'Quiz Completed — Keep Practicing',
    quizScoreBreakdown: (correct, total) => `${correct} out of ${total} Correct`,
  },
  te: {
    portalTitle: 'స్టూడెంట్ లెర్నింగ్ పోర్టల్',
    activeCourse: 'యాక్టివ్ కోర్సు',
    progressText: (done, total, pct) => `${total} లో ${done} పాఠాలు పూర్తయ్యాయి (${pct}%)`,
    filterPlaceholder: 'టాపిక్స్ శోధించండి...',
    prevTopic: 'మునుపటి టాపిక్',
    nextTopic: 'తరువాతి టాపిక్',
    markCompleted: 'పూర్తయినట్లు మార్క్ చేయండి',
    completedBadge: 'పూర్తయింది ✓',
    keyConcepts: 'కీలక అంశాలు & ముఖ్య సూత్రాలు',
    syntaxSnippet: 'సింటాక్స్ & ఉదాహరణ కోడ్',
    copy: 'కాపీ',
    copied: 'కాపీ చేయబడింది',
    sandboxTitle: 'స్వయంగా ప్రయత్నించండి • ఇంటరాక్టివ్ కోడ్ శాండ్‌బాక్స్',
    sandboxDesc: 'కోడ్‌ను మార్చి "కోడ్ రన్ చేయండి" పై క్లిక్ చేసి నేరుగా ఫలితాన్ని చూడండి.',
    runCode: 'కోడ్ రన్ చేయండి ▶',
    running: 'రన్ అవుతోంది...',
    reset: 'రీసెట్',
    consoleOutput: 'కన్సోల్ అవుట్‌పుట్:',
    lineByLineTitle: 'లైన్ వారీ కోడ్ వివరణ',
    useCaseTitle: 'రియల్-వరల్డ్ ఇండస్ట్రీ అప్లికేషన్',
    bestPracticesTitle: 'సాఫ్ట్‌వేర్ ఇండస్ట్రీ ఉత్తమ పద్ధతులు',
    completeAndNext: 'పూర్తి చేసి తదుపరి టాపిక్‌కి వెళ్లండి ❯',
    guestNotice: 'మీరు స్టూడెంట్ లెర్నింగ్ పోర్టల్‌ను గెస్ట్ ప్రివ్యూ మోడ్‌లో చూస్తున్నారు.',
    signInStudent: '⚡ లాగిన్ అవ్వండి (టెస్ట్ స్టూడెంట్)',
    previewBannerTitle: (title) => `కోర్సు ప్రివ్యూ • ${title}`,
    previewBannerDesc: 'మీ ప్రోగ్రెస్ సేవ్‌ చేసుకోవడానికి, ప్రాక్టీస్ కోడ్ రన్ చేయడానికి మరియు సర్టిఫికెట్ సాధించడానికి ఎన్‌రోల్ అవ్వండి.',
    enrollInCourse: 'కోర్సులో ఎన్‌రోల్ అవ్వండి',
    enrolledTrackBadge: 'ఎన్‌రోల్ అయిన కోర్సు',
    signOut: 'లాగ్ అవుట్',
    moduleLabel: (num, title) => `మాడ్యూల్ ${num} · ${title}`,
    topicsCount: (count) => `${count} పాఠాలు`,
    dashboardTitle: 'స్టూడెంట్ డ్యాష్‌బోర్డ్',
    welcomeStudent: (name) => `స్వాగతం, ${name}! 👋`,
    dashboardSubtitle: 'మీ ఇంటరాక్టివ్ టాపిక్-బై-టాపిక్ లెర్నింగ్ వర్క్‌స్పేస్‌లోకి ప్రవేశించడానికి క్రింద ఉన్న కోర్సును ఎంచుకోండి.',
    myCoursesSectionTitle: 'నా కోర్సులు & అందుబాటులో ఉన్న లెర్నింగ్ ట్రాక్‌లు',
    myCoursesSectionDesc: 'కోర్సును ఎంచుకుని "నేర్చుకోవడం ప్రారంభించండి" పై క్లిక్ చేయండి.',
    startLearning: 'నేర్చుకోవడం ప్రారంభించండి ▶',
    continueLearning: 'కొనసాగించండి ▶',
    backToCourses: '❮ నా కోర్సులకు తిరిగి వెళ్ళు',
    curriculumPending: 'సిలబస్ సిద్ధం చేయబడుతోంది',
    noModulesYetTitle: 'సిలబస్ సిద్ధం చేయబడుతోంది',
    noModulesYetDesc: 'ఈ కోర్సు కోసం సిలబస్ మరియు పాఠాలు మా ఫ్యాకల్టీ సిద్ధం చేస్తున్నారు. మీరు డ్యాష్‌బోర్డ్‌కి తిరిగి వెళ్ళవచ్చు లేదా పైథాన్ బేసిక్స్ నేర్చుకోవచ్చు.',
    switchToPython: 'పైథాన్ బేసిక్స్‌కి మారండి ▶',
    webinarsTitle: 'రాబోయే ప్రత్యక్ష వెబ్‌నార్లు & మాస్టర్‌క్లాస్‌లు',
    webinarsDesc: 'టాప్ సాఫ్ట్‌వేర్ ఆర్కిటెక్ట్‌లతో లైవ్ ఇంటరాక్టివ్ సెషన్లలో పాల్గొనండి.',
    registerWebinar: 'ఉచితంగా రిజిస్టర్ అవ్వండి ▶',
    workshopsTitle: 'హ్యాండ్స్-ఆన్ వర్క్‌షాప్‌లు & ప్రాజెక్ట్ బూట్‌క్యాంప్‌లు',
    workshopsDesc: 'వీకెండ్ సెషన్లలో ప్రొడక్షన్ ప్రాజెక్టులను స్వయంగా నిర్మించి లైవ్‌లోకి పంపండి.',
    reserveSeat: 'సీటును రిజర్వ్ చేసుకోండి ▶',
    seatsLeftText: (seats) => `${seats} సీట్లు మాత్రమే మిగిలి ఉన్నాయి`,
    placementsTitle: 'ప్లేస్‌మెంట్ డ్రైవ్‌లు & విద్యార్థుల విజయగాథలు',
    placementsDesc: '1,000+ విద్యార్థులు 50+ ప్రముఖ కంపెనీలలో విజయవంతంగా ప్లేస్ అయ్యారు.',
    highestPackageLabel: 'హైయెస్ట్ ప్యాకేజీ',
    placementRateLabel: 'ప్లేస్‌మెంట్ రేట్',
    partnerCompaniesLabel: 'హైరింగ్ పార్టనర్లు',
    viewAllPlacements: 'ప్లేస్‌మెంట్ విజయగాథలను చూడండి →',
    supportTitle: 'స్టూడెంట్ సపోర్ట్ & మెంటార్ హెల్ప్‌లైన్',
    supportDesc: '1-ఆన్-1 డౌట్ క్లియరింగ్, బ్యాచ్ సహాయం మరియు కెరీర్ గైడెన్స్ నేరుగా పొందండి.',
    whatsappTitle: 'వాట్సాప్ స్టూడెంట్ హాట్‌లైన్',
    whatsappDesc: 'సిలబస్, బ్యాచ్ టైమింగ్స్ మరియు ల్యాబ్ సందేహాల కోసం హమోటెక్ అడ్వైజర్లతో నేరుగా వాట్సాప్‌లో మాట్లాడండి.',
    trainerDoubtTitle: 'ట్రైనర్ డౌట్ క్లియరింగ్ డెస్క్',
    trainerDoubtDesc: 'మీ కోడింగ్ సందేహాలు, హోమ్‌వర్క్ సమస్యలు మరియు ప్రాజెక్ట్ రివ్యూలను నేరుగా ట్రైనర్లకు పంపండి.',
    whatsappHelp: 'వాట్సాప్‌లో చాట్ చేయండి',
    emailUs: 'ఈమెయిల్ సపోర్ట్ డెస్క్',
    callUs: 'హెల్ప్‌లైన్‌కి కాల్ చేయండి',
    trainingCenters: 'క్లాస్‌రూమ్ మరియు ఆన్‌లైన్ ట్రైనింగ్ సెంటర్లు',
    facultyLabel: 'ఫ్యాకల్టీ:',
    moduleQuizTitle: (num) => `మాడ్యూల్ ${num} క్విజ్`,
    takeQuiz: 'క్విజ్ రాయండి',
    readyForQuizBanner: (num) => `మాడ్యూల్ ${num} ముగింపు — క్విజ్‌కు సిద్ధమా?`,
    takeModuleQuizCta: (num) => `మాడ్యూల్ ${num} క్విజ్ రాయండి ▶`,
    interactivePythonExample: 'ఇంటరాక్టివ్ పైథాన్ ఉదాహరణ',
    consoleOutputLabel: 'కన్సోల్ అవుట్‌పుట్',
    importantNoteLabel: 'ముఖ్యమైన గమనిక',
    practiceExerciseLabel: 'ప్రాక్టీస్ అభ్యాసం',
    handsOnLabLabel: 'హ్యాండ్స్-ఆన్ ల్యాబ్',
    starterCodeLabel: 'ప్రారంభ కోడ్:',
    loadIntoSandbox: 'శాండ్‌బాక్స్‌లో లోడ్ చేయండి',
    showHint: '💡 సూచన చూపించు',
    hideHint: 'సూచన దాచు',
    hintLabel: 'సూచన:',
    revealSolution: '✓ సమాధానం చూపించు',
    hideSolution: 'సమాధానం దాచు',
    solutionCodeLabel: 'సమాధాన కోడ్:',
    explanationLabel: 'వివరణ:',
    editableSandbox: 'ఎడిటబుల్ శాండ్‌బాక్స్',
    runAndTest: 'రన్ & టెస్ట్',
    sandboxOutputLabel: 'శాండ్‌బాక్స్ అవుట్‌పుట్',
    matchesExpected: 'అంచనా అవుట్‌పుట్‌కు సరిపోలింది',
    runtimeErrorLabel: 'రన్‌టైమ్ / సింటాక్స్ లోపం',
    expectedOutputLabel: 'ఆశించిన అవుట్‌పుట్:',
    testInputStdin: 'టెస్ట్ ఇన్‌పుట్ (stdin):',
    enterInputPlaceholder: 'నమూనా ఇన్‌పుట్ విలువ(లు) నమోదు చేయండి...',
    topicsPreviewMode: (count) => `${count} పాఠ్యాంశ టాపిక్స్ • ప్రివ్యూ మోడ్`,
    manageCurriculumAdmin: 'అడ్మిన్‌లో పాఠ్యాంశాన్ని నిర్వహించండి →',
    manageFacultyPortal: 'ఫ్యాకల్టీ పోర్టల్‌లో నిర్వహించండి →',
    hideTopicsSidebar: 'టాపిక్స్ జాబితాను మూసివేయండి',
    showTopicsSidebar: 'టాపిక్స్ జాబితాను చూపండి',
    endOfModuleQuiz: (num) => `మాడ్యూల్ ముగింపు క్విజ్ • మాడ్యూల్ ${num}`,
    passThreshold: (score) => `ఉత్తీర్ణత శాతం: ${score}%`,
    backToLesson: 'పాఠానికి తిరిగి వెళ్ళండి',
    noQuizQuestionsTitle: 'ఇంకా క్విజ్ ప్రశ్నలు అప్‌లోడ్ చేయలేదు',
    noQuizQuestionsDesc: 'ఈ మాడ్యూల్ కోసం మీ ట్రైనర్ ఇంకా క్విజ్ ప్రశ్నలను అప్‌లోడ్ చేయలేదు. దయచేసి టాపిక్‌లను సమీక్షించండి.',
    returnToTopics: 'టాపిక్స్‌కు తిరిగి వెళ్ళండి',
    retakeQuiz: 'మళ్లీ క్విజ్ రాయండి',
    backToCurriculum: 'పాఠ్యాంశానికి తిరిగి వెళ్ళండి',
    detailedAnswerReview: 'వివరణాత్మక సమాధాన సమీక్ష',
    correctLabel: 'సరైనది',
    incorrectLabel: 'తప్పు',
    answeredLabel: (done, total) => `సమాధానాలు: ${done} / ${total}`,
    questionsCountLabel: (count) => `${count} ప్రశ్నలు`,
    quizResultTitle: (num) => `మాడ్యూల్ ${num} క్విజ్ ఫలితం`,
    quizPassedHeadline: 'అభినందనలు! క్విజ్‌లో ఉత్తీర్ణులయ్యారు',
    quizKeepPracticingHeadline: 'క్విజ్ పూర్తయింది — సాధన కొనసాగించండి',
    quizScoreBreakdown: (correct, total) => `${total} లో ${correct} సరైన సమాధానాలు`,
  },
  ta: {
    portalTitle: 'மாணவர் கற்றல் தளம்',
    activeCourse: 'செயலில் உள்ள படிப்பு',
    progressText: (done, total, pct) => `${total} இல் ${done} தலைப்புகள் முடிந்தது (${pct}%)`,
    filterPlaceholder: 'தலைப்புகளைத் தேடுங்கள்...',
    prevTopic: 'முந்தைய தலைப்பு',
    nextTopic: 'அடுத்த தலைப்பு',
    markCompleted: 'முடிந்தது எனக் குறிக்கவும்',
    completedBadge: 'முடிந்தது ✓',
    keyConcepts: 'முக்கிய கருத்துக்கள் மற்றும் கோட்பாடுகள்',
    syntaxSnippet: 'தொடரியல் மற்றும் மாதிரி குறியீடு',
    copy: 'நகலெடு',
    copied: 'நகலெடுக்கப்பட்டது',
    sandboxTitle: 'நீங்களே முயற்சி செய்யுங்கள் • நேரடி குறியீட்டு பயிற்சி அரங்கம்',
    sandboxDesc: 'குறியீட்டை மாற்றி "குறியீட்டை இயக்குக" பொத்தானை அழுத்தி உடனடி வெளியீட்டைப் பாருங்கள்.',
    runCode: 'குறியீட்டை இயக்குக ▶',
    running: 'இயங்குகிறது...',
    reset: 'மீட்டமை',
    consoleOutput: 'கன்சோல் வெளியீடு:',
    lineByLineTitle: 'வரி வாரியான குறியீடு விளக்கம்',
    useCaseTitle: 'நிஜ உலக தொழில்முறை பயன்பாடு',
    bestPracticesTitle: 'நிறுவன சிறந்த நடைமுறைகள்',
    completeAndNext: 'முடித்துவிட்டு அடுத்த தலைப்புக்குச் செல்லவும் ❯',
    guestNotice: 'நீங்கள் மாணவர் கற்றல் தளத்தை விருந்தினர் மாதிரியில் பார்க்கிறீர்கள்.',
    signInStudent: '⚡ உள்நுழைக (மாதிரி மாணவர்)',
    previewBannerTitle: (title) => `படிப்பு மாதிரி முன்னோட்டம் • ${title}`,
    previewBannerDesc: 'முன்னேற்றத்தைப் பதிவு செய்யவும், பயிற்சிகளைச் செய்யவும், சான்றிதழ் பெறவும் படிப்பில் சேரவும்.',
    enrollInCourse: 'படிப்பில் சேருங்கள்',
    enrolledTrackBadge: 'பதிவுசெய்த படிப்பு',
    signOut: 'வெளியேறு',
    moduleLabel: (num, title) => `தொகுதி ${num} · ${title}`,
    topicsCount: (count) => `${count} தலைப்புகள்`,
    dashboardTitle: 'மாணவர் கட்டுப்பாட்டு பலகை',
    welcomeStudent: (name) => `நல்வரவு, ${name}! 👋`,
    dashboardSubtitle: 'உங்கள் நேரடி கற்றல் பயிற்சி அரங்கிற்குள் நுழைய கீழே உள்ள படிப்பைத் தேர்ந்தெடுக்கவும்.',
    myCoursesSectionTitle: 'எனது படிப்புகள் & கிடைக்கும் கற்றல் பாதைகள்',
    myCoursesSectionDesc: 'படிப்பைத் தேர்ந்தெடுத்து உங்கள் தொடர் கற்றலைத் தொடங்க "கற்க தொடங்குங்கள்" என்பதைக் கிளிக் செய்யவும்.',
    startLearning: 'கற்க தொடங்குங்கள் ▶',
    continueLearning: 'தொடரவும் ▶',
    backToCourses: '❮ எனது படிப்புகளுக்குத் திரும்பு',
    curriculumPending: 'பாடத்திட்டம் தயாரிக்கப்படுகிறது',
    noModulesYetTitle: 'பாடத்திட்டம் தயாரிக்கப்படுகிறது',
    noModulesYetDesc: 'இந்த படிப்பிற்கான பாடத்திட்டங்கள் மற்றும் தலைப்புகள் தற்போது ஆசிரியர்களால் தயாரிக்கப்பட்டு வருகின்றன. நீங்கள் பைதான் அடிப்படைகளைக் கற்கலாம்.',
    switchToPython: 'பைதான் அடிப்படைகளுக்கு மாறவும் ▶',
    webinarsTitle: 'வரவிருக்கும் நேரடி வெபினார் & முதன்மை வகுப்புகள்',
    webinarsDesc: 'தொழில்முறை மென்பொருள் கட்டிடக்கலைஞர்களுடன் நேரடி அமர்வுகளில் இணையுங்கள்.',
    registerWebinar: 'இலவசமாக பதிவு செய்யுங்கள் ▶',
    workshopsTitle: 'செயல்முறைப் பட்டறைகள் & திட்டப் பயிற்சி முகாம்கள்',
    workshopsDesc: 'வார இறுதி தீவிர அமர்வுகளில் நேரடி மென்பொருள் திட்டங்களை உருவாக்கி நிறுவவும்.',
    reserveSeat: 'இடத்தை முன்பதிவு செய்க ▶',
    seatsLeftText: (seats) => `${seats} இடங்கள் மட்டுமே உள்ளன`,
    placementsTitle: 'வேலைவாய்ப்பு இயக்கங்கள் & மாணவர் வெற்றிக் கதைகள்',
    placementsDesc: '1,000+ மாணவர்கள் முன்னணி நிறுவனங்களில் வெற்றிகரமாகப் பணியமர்த்தப்பட்டுள்ளனர்.',
    highestPackageLabel: 'அதிகபட்ச ஊதியம்',
    placementRateLabel: 'பணியமர்த்தல் விகிதம்',
    partnerCompaniesLabel: 'பணியமர்த்தும் நிறுவனங்கள்',
    viewAllPlacements: 'வெற்றிக் கதைகளைக் காண்க →',
    supportTitle: 'மாணவர் ஆதரவு & வழிகாட்டி உதவி மையம்',
    supportDesc: '1-க்கு-1 சந்தேக நிவர்த்தி மற்றும் தொழில் வழிகாட்டுதலைப் பெறுங்கள்.',
    whatsappTitle: 'வாட்ஸ்அப் மாணவர் உதவி மையம்',
    whatsappDesc: 'பாடத்திட்டம், தொகுதி நேரம் மற்றும் ஆய்வக சந்தேகங்களுக்கு ஹமோடெக் வழிகாட்டிகளுடன் வாட்ஸ்அப்பில் தொடர்புகொள்ளுங்கள்.',
    trainerDoubtTitle: 'பயிற்றுநர் சந்தேக நிவர்த்தி மையம்',
    trainerDoubtDesc: 'உங்கள் குறியீட்டு சந்தேகங்கள், வீட்டுப் பாடங்கள் மற்றும் திட்ட ஆய்வுகளை நேரடியாக பயிற்றுநர்களுக்கு அனுப்புங்கள்.',
    whatsappHelp: 'வாட்ஸ்அப்பில் தொடர்புகொள்ள',
    emailUs: 'மின்னஞ்சல் ஆதரவு மையம்',
    callUs: 'உதவிக்கு அழைக்கவும்',
    trainingCenters: 'வகுப்பறை மற்றும் இணையவழி பயிற்சி மையங்கள்',
    facultyLabel: 'ஆசிரியர்:',
    moduleQuizTitle: (num) => `தொகுதி ${num} வினாடி வினா`,
    takeQuiz: 'தேர்வு எழுதுக',
    readyForQuizBanner: (num) => `தொகுதி ${num} நிறைவு — வினாடி வினாவுக்குத் தயாரா?`,
    takeModuleQuizCta: (num) => `தொகுதி ${num} வினாடி வினா எழுதுக ▶`,
    interactivePythonExample: 'செயல்முறை பைதான் எடுத்துக்காட்டு',
    consoleOutputLabel: 'கன்சோல் வெளியீடு',
    importantNoteLabel: 'முக்கிய குறிப்பு',
    practiceExerciseLabel: 'பயிற்சிப் பணி',
    handsOnLabLabel: 'நேரடி பயிற்சி ஆய்வகம்',
    starterCodeLabel: 'தொடக்கக் குறியீடு:',
    loadIntoSandbox: 'பயிற்சி அரங்கில் ஏற்றுக',
    showHint: '💡 குறிப்பைக் காட்டு',
    hideHint: 'குறிப்பை மறை',
    hintLabel: 'குறிப்பு:',
    revealSolution: '✓ தீர்வைக் காட்டு',
    hideSolution: 'தீர்வை மறை',
    solutionCodeLabel: 'தீர்வுக் குறியீடு:',
    explanationLabel: 'விளக்கம்:',
    editableSandbox: 'திருத்தக்கூடிய பயிற்சி அரங்கம்',
    runAndTest: 'இயக்கி சோதிக்கவும்',
    sandboxOutputLabel: 'பயிற்சி அரங்க வெளியீடு',
    matchesExpected: 'எதிர்பார்த்த வெளியீட்டுடன் பொருந்துகிறது',
    runtimeErrorLabel: 'இயக்க / தொடரியல் பிழை',
    expectedOutputLabel: 'எதிர்பார்க்கப்படும் வெளியீடு:',
    testInputStdin: 'சோதனை உள்ளீடு (stdin):',
    enterInputPlaceholder: 'மாதிரி உள்ளீட்டு மதிப்பை உள்ளிடவும்...',
    topicsPreviewMode: (count) => `${count} பாடத்திட்ட தலைப்புகள் • முன்னோட்ட முறை`,
    manageCurriculumAdmin: 'நிர்வாகத்தில் பாடத்திட்டத்தை நிர்வகி →',
    manageFacultyPortal: 'ஆசிரியர் தளத்தில் நிர்வகி →',
    hideTopicsSidebar: 'தலைப்புகள் பட்டியலை மூடு',
    showTopicsSidebar: 'தலைப்புகள் பட்டியலைத் திற',
    endOfModuleQuiz: (num) => `தொகுதி இறுதி வினாடி வினா • தொகுதி ${num}`,
    passThreshold: (score) => `தேர்ச்சி மதிப்பெண்: ${score}%`,
    backToLesson: 'பாடத்திற்குத் திரும்பு',
    noQuizQuestionsTitle: 'வினாடி வினா கேள்விகள் இன்னும் பதிவேற்றப்படவில்லை',
    noQuizQuestionsDesc: 'இந்தத் தொகுதிக்கான வினாடி வினா கேள்விகளை உங்கள் ஆசிரியர் இன்னும் பதிவேற்றவில்லை.',
    returnToTopics: 'தலைப்புகளுக்குத் திரும்பு',
    retakeQuiz: 'மீண்டும் தேர்வு எழுதுக',
    backToCurriculum: 'பாடத்திட்டத்திற்குத் திரும்பு',
    detailedAnswerReview: 'விரிவான விடை மதிப்பாய்வு',
    correctLabel: 'சரி',
    incorrectLabel: 'தவறு',
    answeredLabel: (done, total) => `பதிலளித்தது: ${done} / ${total}`,
    questionsCountLabel: (count) => `${count} கேள்விகள்`,
    quizResultTitle: (num) => `தொகுதி ${num} வினாடி வினா முடிவு`,
    quizPassedHeadline: 'வாழ்த்துக்கள்! தேர்வில் தேர்ச்சி பெற்றீர்கள்',
    quizKeepPracticingHeadline: 'தேர்வு முடிந்தது — தொடர்ந்து பயிற்சி செய்யுங்கள்',
    quizScoreBreakdown: (correct, total) => `${total} இல் ${correct} சரியான விடைகள்`,
  },
  ms: {
    portalTitle: 'Portal Pembelajaran Pelajar',
    activeCourse: 'Trek Pembelajaran Aktif',
    progressText: (done, total, pct) => `${done} daripada ${total} topik selesai (${pct}%)`,
    filterPlaceholder: 'Tapis topik...',
    prevTopic: 'Topik Sebelumnya',
    nextTopic: 'Topik Seterusnya',
    markCompleted: 'Tandai Selesai',
    completedBadge: 'Selesai ✓',
    keyConcepts: 'Konsep & Prinsip Utama',
    syntaxSnippet: 'Sintaks & Kod Contoh',
    copy: 'Salin',
    copied: 'Disalin',
    sandboxTitle: 'Cuba Sendiri • Kotak Pasir Interaktif',
    sandboxDesc: 'Ubah suai kod dan klik "Jalankan Kod" untuk melihat output konsol langsung.',
    runCode: 'Jalankan Kod ▶',
    running: 'Menjalankan...',
    reset: 'Set Semula',
    consoleOutput: 'Output Konsol:',
    lineByLineTitle: 'Penerangan Kod Baris demi Baris',
    useCaseTitle: 'Kes Penggunaan Industri Sebenar',
    bestPracticesTitle: 'Amalan Terbaik Perusahaan',
    completeAndNext: 'Selesai & Teruskan ke Topik Seterusnya ❯',
    guestNotice: 'Anda sedang melihat portal pembelajaran dalam mod tetamu.',
    signInStudent: '⚡ Log Masuk (Pelajar Ujian)',
    previewBannerTitle: (title) => `Pratonton Kursus • ${title}`,
    previewBannerDesc: 'Daftar kursus untuk menyimpan kemajuan, menjalankan kod interaktif dan menerima pensijilan.',
    enrollInCourse: 'Daftar Kursus',
    enrolledTrackBadge: 'Kursus Berdaftar',
    signOut: 'Log Keluar',
    moduleLabel: (num, title) => `Modul ${num} · ${title}`,
    topicsCount: (count) => `${count} topik`,
    dashboardTitle: 'Papan Pemuka Pelajar',
    welcomeStudent: (name) => `Selamat kembali, ${name}! 👋`,
    dashboardSubtitle: 'Pilih kursus anda di bawah untuk memasuki ruang kerja pembelajaran interaktif topik demi topik.',
    myCoursesSectionTitle: 'Kursus Saya & Trek Pembelajaran Tersedia',
    myCoursesSectionDesc: 'Pilih kursus dan klik "Mula Belajar" untuk memulakan kurikulum berstruktur anda.',
    startLearning: 'Mula Belajar ▶',
    continueLearning: 'Teruskan Belajar ▶',
    backToCourses: '❮ Kembali ke Kursus Saya',
    curriculumPending: 'Kurikulum Sedang Disediakan',
    noModulesYetTitle: 'Kurikulum Sedang Disediakan',
    noModulesYetDesc: 'Modul dan topik kurikulum untuk kursus ini sedang dimuat naik oleh pengajar. Anda boleh meneroka Asas Python.',
    switchToPython: 'Tukar ke Asas Python ▶',
    webinarsTitle: 'Webinar Langsung & Kelas Induk Akan Datang',
    webinarsDesc: 'Sertai sesi langsung bersama arkitek perisian industri terkemuka.',
    registerWebinar: 'Daftar Percuma ▶',
    workshopsTitle: 'Bengkel Praktikal & Bootcamp Projek',
    workshopsDesc: 'Bina dan terbitkan projek perisian sebenar dalam sesi hujung minggu intensif.',
    reserveSeat: 'Tempah Tempat Duduk ▶',
    seatsLeftText: (seats) => `Hanya ${seats} tempat duduk tinggal`,
    placementsTitle: 'Program Penempatan & Kisah Kejayaan Pelajar',
    placementsDesc: '1,000+ pelajar berjaya ditempatkan di MNC dan syarikat teknologi global.',
    highestPackageLabel: 'Pakej Tertinggi',
    placementRateLabel: 'Kadar Penempatan',
    partnerCompaniesLabel: 'Rakan Pengambilan',
    viewAllPlacements: 'Lihat Semua Kejayaan →',
    supportTitle: 'Sokongan Pelajar & Talian Bantuan Mentor',
    supportDesc: 'Dapatkan bantuan penjelasan keraguan 1-lawan-1 dan bimbingan kerjaya secara langsung.',
    whatsappTitle: 'Talian WhatsApp Pelajar',
    whatsappDesc: 'Hubungi penasihat kursus Hamotech secara langsung melalui WhatsApp untuk sukatan pelajaran, jadual dan sokongan makmal.',
    trainerDoubtTitle: 'Meja Keraguan Pengajar',
    trainerDoubtDesc: 'Hantarkan keraguan kod, soalan tugasan, dan semakan projek terus kepada pengajar anda.',
    whatsappHelp: 'Sembang di WhatsApp',
    emailUs: 'Meja Bantuan Emel',
    callUs: 'Hubungi Talian Bantuan',
    trainingCenters: 'Pusat Latihan Bilik Darjah & Dalam Talian',
    facultyLabel: 'Pengajar:',
    moduleQuizTitle: (num) => `Kuiz Modul ${num}`,
    takeQuiz: 'Ambil Kuiz',
    readyForQuizBanner: (num) => `Akhir Modul ${num} — Bersedia untuk Kuiz Anda?`,
    takeModuleQuizCta: (num) => `Ambil Kuiz Modul ${num} ▶`,
    interactivePythonExample: 'Contoh Python Interaktif',
    consoleOutputLabel: 'Output Konsol',
    importantNoteLabel: 'Nota Penting',
    practiceExerciseLabel: 'Latihan Praktikal',
    handsOnLabLabel: 'Makmal Praktikal',
    starterCodeLabel: 'Kod Permulaan:',
    loadIntoSandbox: 'Muat ke Kotak Pasir',
    showHint: '💡 Tunjuk Petunjuk',
    hideHint: 'Sembunyi Petunjuk',
    hintLabel: 'Petunjuk:',
    revealSolution: '✓ Dedah Penyelesaian',
    hideSolution: 'Sembunyi Penyelesaian',
    solutionCodeLabel: 'Kod Penyelesaian:',
    explanationLabel: 'Penjelasan:',
    editableSandbox: 'Kotak Pasir Boleh Disunting',
    runAndTest: 'Jalankan & Uji',
    sandboxOutputLabel: 'Output Kotak Pasir',
    matchesExpected: 'Sepadan dengan Jangkaan',
    runtimeErrorLabel: 'Ralat Masa Larian / Sintaks',
    expectedOutputLabel: 'Output Dijangka:',
    testInputStdin: 'Input Ujian (stdin):',
    enterInputPlaceholder: 'Masukkan nilai input sampel...',
    topicsPreviewMode: (count) => `${count} Topik Kurikulum • Mod Pratonton`,
    manageCurriculumAdmin: 'Urus Kurikulum di Admin →',
    manageFacultyPortal: 'Urus di Portal Pengajar →',
    hideTopicsSidebar: 'Tutup senarai topik',
    showTopicsSidebar: 'Buka senarai topik',
    endOfModuleQuiz: (num) => `Kuiz Akhir Modul • Modul ${num}`,
    passThreshold: (score) => `Had Lulus: ${score}%`,
    backToLesson: 'Kembali ke Pelajaran',
    noQuizQuestionsTitle: 'Tiada Soalan Kuiz Dimuat Naik Lagi',
    noQuizQuestionsDesc: 'Pengajar anda belum memuat naik soalan kuiz untuk modul ini lagi. Sila semak topik modul terlebih dahulu.',
    returnToTopics: 'Kembali ke Topik',
    retakeQuiz: 'Ambil Semula Kuiz',
    backToCurriculum: 'Kembali ke Kurikulum',
    detailedAnswerReview: 'Semakan Jawapan Terperinci',
    correctLabel: 'Betul',
    incorrectLabel: 'Salah',
    answeredLabel: (done, total) => `Dijawab: ${done} / ${total}`,
    questionsCountLabel: (count) => `${count} Soalan`,
    quizResultTitle: (num) => `Keputusan Kuiz Modul ${num}`,
    quizPassedHeadline: 'Tahniah! Kuiz Lulus',
    quizKeepPracticingHeadline: 'Kuiz Selesai — Teruskan Berlatih',
    quizScoreBreakdown: (correct, total) => `${correct} daripada ${total} Betul`,
  },
};

export interface LocalizedTopicContent {
  title: string;
  moduleName: string;
  order: string;
  overview: string;
  keyPoints: string[];
  syntaxCode: string;
  defaultEditorCode: string;
  lineByLine: { line: number; code: string; explanation: string }[];
  useCase: { title: string; description: string; code: string };
  bestPractices: string[];
}

export const TOPIC_TRANSLATIONS: Record<string, Partial<Record<LanguageCode, LocalizedTopicContent>>> = {
  '1.1': {
    en: {
      title: 'What is Python?',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.1',
      overview: 'Python is a high-level, general-purpose, interpreted programming language known for its clean syntax and readability. Created by Guido van Rossum and first released in 1991, Python emphasizes code readability with its notable use of significant whitespace.',
      keyPoints: [
        'Interpreted Language: Python executes code line-by-line, eliminating separate compilation steps.',
        'Dynamically Typed: You do not need to declare variable types explicitly.',
        'Massive Ecosystem: Thousands of production-ready packages for web, AI, data science, and automation.',
        'Cross-Platform: Runs seamlessly on Windows, macOS, Linux, and cloud environments.'
      ],
      syntaxCode: `# Traditional "Hello World" in Python\nprint("Hello, Python Developers!")`,
      defaultEditorCode: `# 1.1 What is Python? - Interactive Sandbox\ngreeting = "Welcome to HAMOTECH LMS Python Track!"\nstudents_trained = 1000\ncourse_rating = 4.9\n\nprint(greeting)\nprint(f"Students Trained: {students_trained}+")\nprint(f"Course Rating: {course_rating} / 5.0")`,
      lineByLine: [
        { line: 1, code: 'greeting = "Welcome to HAMOTECH..."', explanation: 'Creates a string variable containing the welcome message.' },
        { line: 2, code: 'students_trained = 1000', explanation: 'Assigns an integer literal to a dynamically typed variable.' },
        { line: 3, code: 'course_rating = 4.9', explanation: 'Assigns a floating-point number representing course feedback rating.' },
        { line: 5, code: 'print(greeting)', explanation: 'Calls the built-in print() function to output text to stdout.' }
      ],
      useCase: {
        title: 'Automated Health Check Script in Cloud Infrastructure',
        description: 'DevOps engineers use concise Python scripts to query backend microservices and ensure cloud clusters are operating normally.',
        code: `import datetime\n\nserver_status = "HEALTHY"\ncurrent_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")\nprint(f"[{current_time}] Server Cluster status: {server_status}")`
      },
      bestPractices: [
        'Always adhere to PEP 8 standards: 4 spaces per indentation level.',
        'Keep variable and function names lowercase with words separated by underscores (snake_case).',
        'Use descriptive variable names rather than single letters.'
      ]
    },
    te: {
      title: 'పైథాన్ అంటే ఏమిటి?',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.1',
      overview: 'పైథాన్ అనేది అత్యంత ప్రజాదరణ పొందిన, ఉన్నత స్థాయి (High-Level), ఇంటర్‌ప్రెటెడ్ ప్రోగ్రామింగ్ భాష. దీనిని గైడో వాన్ రోసమ్ 1991 లో అభివృద్ధి చేశారు. ఆంగ్ల భాష వలె సులభంగా చదవగలిగే స్వచ్ఛమైన సింటాక్స్ పైథాన్ యొక్క ప్రధాన బలం.',
      keyPoints: [
        'ఇంటర్‌ప్రెటెడ్ లాంగ్వేజ్: కోడ్‌ను లైన్ వారీగా ఎగ్జిక్యూట్ చేస్తుంది, ప్రత్యేక కంపైలేషన్ దశలు అవసరం లేదు.',
        'డైనమిక్ టైపింగ్: వేరియబుల్స్ కోసం డేటా టైప్‌లను ముందే పేర్కొనాల్సిన అవసరం లేదు.',
        'విస్తారమైన లైబ్రరీలు: వెబ్ డెవలప్‌మెంట్, ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ (AI), డేటా సైన్స్ మరియు ఆటోమేషన్ కోసం వేలాది ప్యాకేజీలు సిద్ధంగా ఉన్నాయి.',
        'క్రాస్-ప్లాట్‌ఫామ్: విండోస్, మ్యాక్, లైనక్స్ మరియు క్లౌడ్ సర్వర్లలో ఒకే విధంగా పనిచేస్తుంది.'
      ],
      syntaxCode: `# పైథాన్‌లో మొదటి ప్రోగ్రామ్\nprint("హలో, పైథాన్ డెవలపర్లు!")`,
      defaultEditorCode: `# 1.1 పైథాన్ అంటే ఏమిటి? - ఇంటరాక్టివ్ శాండ్‌బాక్స్\ngreeting = "హమోటెక్ LMS పైథాన్ కోర్సుకు స్వాగతం!"\nstudents_trained = 1000\ncourse_rating = 4.9\n\nprint(greeting)\nprint(f"శిక్షణ పొందిన విద్యార్థులు: {students_trained}+")\nprint(f"కోర్సు రేటింగ్: {course_rating} / 5.0")`,
      lineByLine: [
        { line: 1, code: 'greeting = "హమోటెక్..."', explanation: 'స్వాగత సందేశాన్ని నిల్వ చేసే స్ట్రింగ్ వేరియబుల్‌ను సృష్టిస్తుంది.' },
        { line: 2, code: 'students_trained = 1000', explanation: 'పూర్ణాంక సంఖ్యను (Integer) డైనమిక్ వేరియబుల్‌కు కేటాయిస్తుంది.' },
        { line: 3, code: 'course_rating = 4.9', explanation: 'దశాంశ విలువను (Float) ఫీడ్‌బ్యాక్ రేటింగ్‌గా నిల్వ చేస్తుంది.' },
        { line: 5, code: 'print(greeting)', explanation: 'కన్సోల్ అవుట్‌పుట్‌కు టెక్స్ట్‌ను ప్రింట్ చేయడానికి బిల్ట్-ఇన్ print() ఫంక్షన్‌ను పిలుస్తుంది.' }
      ],
      useCase: {
        title: 'క్లౌడ్ సర్వర్ల హెల్త్ చెక్ ఆటోమేషన్ స్క్రిప్ట్',
        description: 'సాఫ్ట్‌వేర్ కంపెనీలలో డెవాప్స్ ఇంజనీర్లు సర్వర్లు సజావుగా పనిచేస్తున్నాయో లేదో తెలుసుకోవడానికి చిన్న పైథాన్ స్క్రిప్ట్‌లను వాడతారు.',
        code: `import datetime\n\nserver_status = "సజావుగా నడుస్తోంది (HEALTHY)"\ncurrent_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")\nprint(f"[{current_time}] క్లస్టర్ స్థితి: {server_status}")`
      },
      bestPractices: [
        'ఎల్లప్పుడూ PEP 8 ప్రమాణాలను పాటించండి: ప్రతి ఇండెంటేషన్ స్థాయికి 4 స్పేస్‌లు వాడండి.',
        'వేరియబుల్స్ మరియు ఫంక్షన్ల పేర్లకు చిన్న అక్షరాలు మరియు అండర్‌స్కోర్ (snake_case) ఉపయోగించండి.',
        'x లేదా y వంటి ఒకే అక్షరం పేర్లకు బదులుగా అర్థవంతమైన పేర్లను ఎంచుకోండి.'
      ]
    },
    ta: {
      title: 'பைதான் என்றால் என்ன?',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.1',
      overview: 'பைதான் என்பது எளிதில் புரிந்துகொள்ளக்கூடிய தொடரியல் (Syntax) கொண்ட ஒரு உயர்நிலை, பொதுப்பயன்பாட்டு, விளக்கப்படும் (Interpreted) நிரலாக்க மொழியாகும். 1991-ல் கைடோ வான் ரோஸம் என்பவரால் உருவாக்கப்பட்ட இது, குறியீட்டின் வாசிப்புத்திறனுக்கு முக்கியத்துவம் அளிக்கிறது.',
      keyPoints: [
        'இன்டர்ப்ரிட்டட் மொழி: தனி கம்பைலேஷன் தேவையின்றி, குறியீட்டை ஒவ்வொரு வரியாக நேரடியாக இயக்குகிறது.',
        'டைனமிக் டைப்பிங்: மாறிகளின் தரவு வகைகளை (Data Types) நாம் முன்கூட்டியே அறிவிக்கத் தேவையில்லை.',
        'வளமான நூலகங்கள்: வலைத்தள உருவாக்கம், AI, தரவு அறிவியல் மற்றும் ஆட்டோமேஷனுக்கு ஆயத்த தொகுப்புகள் உள்ளன.',
        'அனைத்து தளங்களிலும் இயங்கும்: Windows, macOS, Linux மற்றும் Cloud-ல் தடையின்றி இயங்கக்கூடியது.'
      ],
      syntaxCode: `# பைத்தானில் முதல் நிரல்\nprint("வணக்கம், பைதான் டெவலப்பர்களே!")`,
      defaultEditorCode: `# 1.1 பைதான் என்றால் என்ன? - நேரடி பயிற்சி அரங்கம்\ngreeting = "HAMOTECH LMS பைதான் படிப்பிற்கு நல்வரவு!"\nstudents_trained = 1000\ncourse_rating = 4.9\n\nprint(greeting)\nprint(f"பயிற்சி பெற்ற மாணவர்கள்: {students_trained}+")\nprint(f"பயிற்சியின் மதிப்பீடு: {course_rating} / 5.0")`,
      lineByLine: [
        { line: 1, code: 'greeting = "HAMOTECH..."', explanation: 'வரவேற்பு உரையைச் சேமிக்கும் ஒரு String மாறியை உருவாக்குகிறது.' },
        { line: 2, code: 'students_trained = 1000', explanation: 'மாணவர்களின் எண்ணிக்கையை முழு எண்ணாக (Integer) சேமிக்கிறது.' },
        { line: 3, code: 'course_rating = 4.9', explanation: 'மதிப்பீட்டை தசம எண்ணாக (Float) மாறியில் சேமிக்கிறது.' },
        { line: 5, code: 'print(greeting)', explanation: 'வெளியீட்டுத் திரையில் உரையை அச்சிட print() செயல்பாட்டை அழைக்கிறது.' }
      ],
      useCase: {
        title: 'கிளவுட் உள்கட்டமைப்பு தானியங்கி சோதனை ஸ்கிரிப்ட்',
        description: 'மென்பொருள் நிறுவனங்களில் சர்வர்கள் சரியாக இயங்குகின்றனவா என்பதை உறுதி செய்ய பொறியாளர்கள் சிறிய பைதான் ஸ்கிரிப்ட்களைப் பயன்படுத்துகின்றனர்.',
        code: `import datetime\n\nserver_status = "நன்றாக இயங்குகிறது (HEALTHY)"\ncurrent_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")\nprint(f"[{current_time}] சர்வர் நிலை: {server_status}")`
      },
      bestPractices: [
        'எப்போதும் PEP 8 வழிகாட்டுதலைப் பின்பற்றி 4 இடைவெளிகள் (Spaces) உள்தள்ளலைப் பயன்படுத்துங்கள்.',
        'மாறிகளின் பெயர்களைச் சிறிய எழுத்துக்களில் snake_case முறையில் பெயரிடுங்கள்.',
        'தெளிவான, பொருள் விளங்கும் பெயர்களைப் பயன்படுத்துங்கள்.'
      ]
    },
    ms: {
      title: 'Apakah itu Python?',
      moduleName: 'Modul 1 · Pengenalan kepada Python',
      order: '1.1',
      overview: 'Python ialah bahasa pengaturcaraan aras tinggi, tujuan umum dan ditafsir (interpreted) yang terkenal dengan sintaks yang bersih dan mudah dibaca. Dicipta oleh Guido van Rossum dan dikeluarkan pada tahun 1991, Python mengutamakan kebolehbacaan kod dengan penggunaan ruang putih yang bererti.',
      keyPoints: [
        'Bahasa Ditafsir (Interpreted): Python melaksanakan kod baris demi baris tanpa langkah kompilasi yang berasingan.',
        'Ditaip Secara Dinamik: Anda tidak perlu mengisytiharkan jenis pembolehubah secara eksplisit.',
        'Ekosistem Luas: Beribu-ribu pakej sedia pengeluaran untuk web, AI, sains data, dan automasi.',
        'Rentas-Platform: Berjalan lancar pada Windows, macOS, Linux, dan persekitaran awan.'
      ],
      syntaxCode: `# "Hello World" tradisional dalam Python\nprint("Hello, Python Developers!")`,
      defaultEditorCode: `# 1.1 Apakah itu Python? - Kotak Pasir Interaktif\ngreeting = "Selamat datang ke HAMOTECH LMS Trek Python!"\npelajar_dilatih = 1000\npenilaian_kursus = 4.9\n\nprint(greeting)\nprint(f"Pelajar Dilatih: {pelajar_dilatih}+")\nprint(f"Penilaian Kursus: {penilaian_kursus} / 5.0")`,
      lineByLine: [
        { line: 1, code: 'greeting = "Selamat datang..."', explanation: 'Mencipta pembolehubah rentetan yang mengandungi mesej alu-aluan.' },
        { line: 2, code: 'pelajar_dilatih = 1000', explanation: 'Menetapkan integer yang mewakili bilangan pelajar yang telah dilatih.' },
        { line: 3, code: 'penilaian_kursus = 4.9', explanation: 'Menyimpan nombor titik perpuluhan untuk penilaian kursus.' },
        { line: 5, code: 'print(greeting)', explanation: 'Memaparkan rentetan mesej ke konsol menggunakan fungsi terbina print().' }
      ],
      useCase: {
        title: 'Skrip Pemeriksaan Kesihatan Automatik Awan',
        description: 'Jurutera DevOps menggunakan skrip Python yang ringkas untuk memeriksa mikrosperkhidmatan backend dan memastikan gugusan pelayan beroperasi secara normal.',
        code: `import datetime\n\nserver_status = "SIHAT (HEALTHY)"\ncurrent_time = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")\nprint(f"[{current_time}] Status Pelayan: {server_status}")`
      },
      bestPractices: [
        'Sentiasa patuhi piawaian PEP 8: 4 ruang bagi setiap tahap inden.',
        'Gunakan format snake_case dengan huruf kecil untuk nama pembolehubah dan fungsi.',
        'Pilih nama yang deskriptif dan elakkan singkatan huruf tunggal.'
      ]
    }
  },

  '1.2': {
    en: {
      title: 'History and Development of Python',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.2',
      overview: 'Python was conceived in the late 1980s by Guido van Rossum at Centrum Wiskunde & Informatica (CWI) in the Netherlands as a successor to the ABC language. The name Python was inspired by the British comedy television show "Monty Python\'s Flying Circus".',
      keyPoints: [
        '1991: Python 0.9.0 released with classes, functions, and core data types.',
        '2000: Python 2.0 released introducing list comprehensions and garbage collection.',
        '2008: Python 3.0 (Py3K) introduced major modernization, unicode support, and strict string handling.',
        'Present Day: Governed by the Python Software Foundation (PSF) and Python Steering Council.'
      ],
      syntaxCode: `# Checking current Python version programmatically\nimport sys\nprint(sys.version)`,
      defaultEditorCode: `# 1.2 Python Version & Environment Inspection\nimport sys\nimport platform\n\nprint("=== Python Runtime Details ===")\nprint("Python Version:", platform.python_version())\nprint("Operating System:", platform.system(), platform.release())\nprint("Implementation:", platform.python_implementation())`,
      lineByLine: [
        { line: 1, code: 'import sys', explanation: 'Imports built-in sys module providing system-specific parameters.' },
        { line: 2, code: 'import platform', explanation: 'Imports platform module to inspect the host environment details.' },
        { line: 5, code: 'print("Python Version:", ...)', explanation: 'Outputs the exact semantic version (e.g. 3.12.x).' }
      ],
      useCase: {
        title: 'Compatibility Checks in Production Deployment Pipelines',
        description: 'Before booting production services, deployment scripts verify that Python satisfies the minimum required version.',
        code: `import sys\n\nif sys.version_info < (3, 10):\n    raise SystemError("HAMOTECH LMS requires Python 3.10+!")\nprint("Version requirement verified: Python 3.10+ OK")`
      },
      bestPractices: [
        'Always build applications targeting Python 3.10 or newer for modern type hinting support.',
        'Avoid legacy Python 2 idioms like print without parentheses.'
      ]
    },
    te: {
      title: 'పైథాన్ చరిత్ర మరియు అభివృద్ధి',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.2',
      overview: 'పైథాన్‌ను 1980ల చివరలో నెదర్లాండ్స్‌లోని CWI లో గైడో వాన్ రోసమ్ రూపొందించారు. దీనికి "మాంటీ పైథాన్స్ ఫ్లయింగ్ సర్కస్" అనే బ్రిటిష్ హాస్య కార్యక్రమం పేరు నుండి ప్రేరణ పొంది "పైథాన్" అని నామకరణం చేశారు.',
      keyPoints: [
        '1991: క్లాసులు, ఫంక్షన్లు మరియు బేసిక్ డేటా టైపులతో పైథాన్ 0.9.0 విడుదలయింది.',
        '2000: లిస్ట్ కాంప్రెహెన్షన్స్ మరియు ఆటోమేటిక్ గార్బేజ్ కలెక్షన్‌తో పైథాన్ 2.0 విడుదలైంది.',
        '2008: పూర్తి ఆధునికీకరణ, యూనికోడ్ సపోర్ట్ తో పైథాన్ 3.0 (Py3K) ప్రారంభమైంది.',
        'ప్రస్తుతం: పైథాన్ సాఫ్ట్‌వేర్ ఫౌండేషన్ (PSF) ద్వారా ప్రపంచవ్యాప్తంగా నిర్వహించబడుతోంది.'
      ],
      syntaxCode: `# పైథాన్ వెర్షన్‌ను తనిఖీ చేసే కోడ్\nimport sys\nprint(sys.version)`,
      defaultEditorCode: `# 1.2 పైథాన్ వెర్షన్ & ఎన్విరాన్‌మెంట్ వివరాలు\nimport sys\nimport platform\n\nprint("=== పైథాన్ రన్‌టైమ్ వివరాలు ===")\nprint("పైథాన్ వెర్షన్:", platform.python_version())\nprint("ఆపరేటింగ్ సిస్టమ్:", platform.system(), platform.release())\nprint("ఇంప్లిమెంటేషన్:", platform.python_implementation())`,
      lineByLine: [
        { line: 1, code: 'import sys', explanation: 'సిస్టమ్ సంబంధిత పారామితుల కోసం sys మాడ్యూల్‌ను ఇంపోర్ట్ చేస్తుంది.' },
        { line: 2, code: 'import platform', explanation: 'ఆపరేటింగ్ సిస్టమ్ వివరాలను తనిఖీ చేయడానికి platform మాడ్యూల్ ఉపయోగపడుతుంది.' },
        { line: 5, code: 'print("పైథాన్ వెర్షన్:", ...)', explanation: 'ప్రస్తుతం రన్ అవుతున్న పైథాన్ వెర్షన్‌ను కన్సోల్‌లో ప్రింట్ చేస్తుంది.' }
      ],
      useCase: {
        title: 'సర్వర్ డిప్లాయ్‌మెంట్ వెర్షన్ తనిఖీ',
        description: 'క్లౌడ్ సర్వర్లలో అప్లికేషన్ స్టార్ట్ అయ్యే ముందు కనీస పైథాన్ వెర్షన్ ఉందో లేదో ఆటోమేటిక్‌గా నిర్ధారించుకుంటారు.',
        code: `import sys\n\nif sys.version_info < (3, 10):\n    raise SystemError("కనీసం పైథాన్ 3.10+ అవసరం!")\nprint("వెర్షన్ సరిచూడబడింది: అంతా సవ్యంగా ఉంది")`
      },
      bestPractices: [
        'ఎల్లప్పుడూ పైథాన్ 3.10 లేదా అంతకంటే తాజా వెర్షన్‌ను ఉపయోగించండి.',
        'పాత పైథాన్ 2 పద్ధతులను పూర్తిగా నివారించండి.'
      ]
    },
    ta: {
      title: 'பைதான் வரலாறு மற்றும் வளர்ச்சி',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.2',
      overview: '1980களின் இறுதியில் நெதர்லாந்தில் உள்ள CWI நிறுவனத்தில் கைடோ வான் ரோஸம் என்பவரால் பைதான் உருவாக்கப்பட்டது. "மான்டி பைதான்ஸ் ஃப்ளையிங் சர்க்கஸ்" என்ற புகழ்பெற்ற நகைச்சுவை நிகழ்ச்சியின் பெயரால் இப்பெயர் வைக்கப்பட்டது.',
      keyPoints: [
        '1991: Classes மற்றும் Functions உடன் பைதான் 0.9.0 வெளியிடப்பட்டது.',
        '2000: List Comprehensions மற்றும் Garbage Collection உடன் பைதான் 2.0 அறிமுகமானது.',
        '2008: முழுமையான யூனிகோட் ஆதரவு மற்றும் நவீன மாற்றங்களுடன் பைதான் 3.0 வெளிவந்தது.',
        'இன்று: பைதான் மென்பொருள் அறக்கட்டளை (PSF) மூலம் நிர்வகிக்கப்படுகிறது.'
      ],
      syntaxCode: `# பைதான் பதிப்பை சரிபார்க்கும் நிரல்\nimport sys\nprint(sys.version)`,
      defaultEditorCode: `# 1.2 பைதான் பதிப்பு & இயக்க சூழல் சோதனை\nimport sys\nimport platform\n\nprint("=== பைதான் இயக்க விவரங்கள் ===")\nprint("பைதான் பதிப்பு:", platform.python_version())\nprint("இயக்க முறைமை:", platform.system(), platform.release())\nprint("செயலாக்கம்:", platform.python_implementation())`,
      lineByLine: [
        { line: 1, code: 'import sys', explanation: 'கணினி சார்ந்த தகவல்களைப் பெற sys தொகுதியை இணைக்கிறது.' },
        { line: 2, code: 'import platform', explanation: 'கணினி மற்றும் OS விவரங்களை அறிய platform தொகுதியை அழைக்கிறது.' },
        { line: 5, code: 'print("பைதான் பதிப்பு:", ...)', explanation: 'இயங்கும் பைதானின் துல்லியமான பதிப்பைத் திரையில் காட்டுகிறது.' }
      ],
      useCase: {
        title: 'நிறுவன சர்வர் பதிப்பு இணக்கத்தன்மை சரிபார்ப்பு',
        description: 'நிறுவனங்களில் மென்பொருள் இயங்குவதற்கு முன் தேவையான பைதான் பதிப்பு உள்ளதா என சரிபார்க்கப்படுகிறது.',
        code: `import sys\n\nif sys.version_info < (3, 10):\n    raise SystemError("பைதான் 3.10 அல்லது புதியது தேவை!")\nprint("பதிப்பு சரிபார்ப்பு முடிந்தது: தயார் நிலையில் உள்ளது")`
      },
      bestPractices: [
        'நவீன திட்டங்களுக்கு எப்போதும் பைதான் 3.10+ பதிப்பைப் பயன்படுத்துங்கள்.',
        'பழைய பைதான் 2 குறியீட்டு முறைகளைத் தவிருங்கள்.'
      ]
    }
  },

  '1.3': {
    en: {
      title: 'Why Python is Popular?',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.3',
      overview: 'Python has consistently ranked as one of the most widely used programming languages worldwide in developer surveys. Its explosive growth is powered by simplicity, versatility, and dominance in Artificial Intelligence & Data Science.',
      keyPoints: [
        'Extremely Low Barrier to Entry: Reads almost like pseudo-code English.',
        'Batteries Included: Standard library comes packed with modules for JSON, math, networking, and cryptography.',
        'Powerhouse Libraries: NumPy, Pandas, PyTorch, TensorFlow, Django, and FastAPI.',
        'Vibrant Global Community: Endless documentation, open-source packages, and mentor support.'
      ],
      syntaxCode: `# Expressive syntax: single line list comprehension\nnumbers = [1, 2, 3, 4, 5]\nevens = [n for n in numbers if n % 2 == 0]\nprint(evens)  # [2, 4]`,
      defaultEditorCode: `# Calculating total and average revenue in Python\ntransactions = [1200, 3500, 890, 4500, 2100]\n\ntotal_revenue = sum(transactions)\naverage_ticket = total_revenue / len(transactions)\n\nprint("Daily Transaction Ledger:")\nprint(f"Total Revenue: ₹{total_revenue:,.2f}")\nprint(f"Average Ticket: ₹{average_ticket:,.2f}")`,
      lineByLine: [
        { line: 2, code: 'transactions = [1200, ...]', explanation: 'Creates a list of numbers representing revenue transactions.' },
        { line: 4, code: 'total_revenue = sum(...)', explanation: 'Built-in sum() computes the total without manual loops.' },
        { line: 5, code: 'average_ticket = ... / len(...)', explanation: 'Calculates the arithmetic mean using len() for list size.' }
      ],
      useCase: {
        title: 'Real-Time Financial Dashboard Aggregation',
        description: 'Fintech platforms compute metrics across millions of payments in real time using concise Python expressions.',
        code: `payments = [450.00, 120.50, 99.00, 1500.00]\nprint(f"Processed {len(payments)} payments. Total: \${sum(payments):.2f}")`
      },
      bestPractices: [
        'Prefer Python built-in functions like sum(), min(), max() over manual counter loops.',
        'Keep expressions clean and readable.'
      ]
    },
    te: {
      title: 'పైథాన్ ఎందుకు ఇంత ప్రాచుర్యం పొందింది?',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.3',
      overview: 'ప్రపంచంలోని డెవలపర్ సర్వేలలో పైథాన్ అగ్రస్థానంలో నిలుస్తోంది. నేర్చుకోవడానికి సులభంగా ఉండటం, తక్కువ కోడ్‌తో ఎక్కువ పనిని సాధించగలగడం మరియు ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ (AI), డేటా సైన్స్ రంగాలలో దాని ఆధిపత్యం దీనికి ప్రధాన కారణాలు.',
      keyPoints: [
        'సులభమైన కోడింగ్: సాధారణ ఇంగ్లీష్ మాట్లాడినట్లే కోడ్ రాయవచ్చు.',
        'బ్యాటరీస్ ఇంక్లూడెడ్: మ్యాథ్స్, ఫైల్స్, ఇంటర్నెట్ కనెక్టివిటీకి అవసరమైన టూల్స్ ముందే ఉంటాయి.',
        'శక్తివంతమైన లైబ్రరీలు: జాంగో, ఫాస్ట్‌ఏపీఐ, పాండాస్, నంపయ్ మరియు పైటార్చ్.',
        'విస్తృత కమ్యూనిటీ: ఏదైనా సమస్య వస్తే సహాయం చేయడానికి ఆన్‌లైన్‌లో విస్తారమైన సపోర్ట్ లభిస్తుంది.'
      ],
      syntaxCode: `# అతి తక్కువ కోడ్‌తో సరి సంఖ్యలను పొందడం\nnumbers = [1, 2, 3, 4, 5]\nevens = [n for n in numbers if n % 2 == 0]\nprint(evens)  # [2, 4]`,
      defaultEditorCode: `# పైథాన్‌లో ఆదాయం మరియు సగటును లెక్కించడం\ntransactions = [1200, 3500, 890, 4500, 2100]\n\ntotal_revenue = sum(transactions)\naverage_ticket = total_revenue / len(transactions)\n\nprint("రోజువారీ లావాదేవీల లెక్క:")\nprint(f"మొత్తం ఆదాయం: ₹{total_revenue:,.2f}")\nprint(f"సగటు లావాదేవీ: ₹{average_ticket:,.2f}")`,
      lineByLine: [
        { line: 2, code: 'transactions = [...]', explanation: 'లావాదేవీల మొత్తాలను నిల్వ చేసే లిస్ట్‌ను సృష్టిస్తుంది.' },
        { line: 4, code: 'total_revenue = sum(...)', explanation: 'ఎలాంటి ఫర్-లూప్ అవసరం లేకుండా sum() మొత్తం విలువను లెక్కిస్తుంది.' },
        { line: 5, code: 'average_ticket = ...', explanation: 'len() ఉపయోగించి సగటు విలువను లెక్కిస్తుంది.' }
      ],
      useCase: {
        title: 'ఫైనాన్షియల్ డాష్‌బోర్డ్ లెక్కలు',
        description: 'బ్యాంకింగ్ యాప్‌లలో నిమిషానికి వేలాది లావాదేవీల సగటును రియల్ టైమ్‌లో లెక్కించడానికి పైథాన్ వాడతారు.',
        code: `payments = [450.00, 120.50, 99.00, 1500.00]\nprint(f"మొత్తం పేమెంట్లు: {len(payments)}, మొత్తం విలువ: ₹{sum(payments):.2f}")`
      },
      bestPractices: [
        'మాన్యువల్ లూప్‌ల కంటే పైథాన్ బిల్ట్-ఇన్ ఫంక్షన్‌లను (sum, min, max) ఎక్కువగా వాడండి.',
        'కోడ్‌ను సరళంగా, ఇతరులు సులభంగా చదివేలా రాయండి.'
      ]
    },
    ta: {
      title: 'பைதான் ஏன் இவ்வளவு பிரபலமானது?',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.3',
      overview: 'உலகளாவிய நிரலாளர்கள் மத்தியில் பைதான் முதலிடத்தில் உள்ளது. அதன் எளிய தொடரியல், விரைவான வளர்ச்சித்திறன் மற்றும் செயற்கை நுண்ணறிவு (AI), தரவு அறிவியல் துறைகளில் அதன் ஆதிக்கம் இதன் வெற்றிக்குக் காரணமாகும்.',
      keyPoints: [
        'எளிதில் கற்கும் தன்மை: சாதாரண ஆங்கில வாக்கியங்களைப் போல படிக்கவும் எழுதவும் எளிதானது.',
        'முழுமையான நூலகங்கள்: கணிதம், கோப்புகள் மற்றும் இணைய இணைப்புகளுக்கான தொகுப்புகள் முன்பே உள்ளன.',
        'முன்னணி கட்டமைப்பு: Django, FastAPI, Pandas, NumPy, PyTorch போன்றவை.',
        'உலகளாவிய சமூகம்: ஏதேனும் சந்தேகங்கள் எழுந்தால் உதவ உலகெங்கும் லட்சக்கணக்கான நிரலாளர்கள் உள்ளனர்.'
      ],
      syntaxCode: `# குறைந்த வரிகளில் இரட்டை எண்களைப் பிரித்தெடுத்தல்\nnumbers = [1, 2, 3, 4, 5]\nevens = [n for n in numbers if n % 2 == 0]\nprint(evens)  # [2, 4]`,
      defaultEditorCode: `# பைத்தானில் மொத்த வருவாய் மற்றும் சராசரியைக் கணக்கிடுதல்\ntransactions = [1200, 3500, 890, 4500, 2100]\n\ntotal_revenue = sum(transactions)\naverage_ticket = total_revenue / len(transactions)\n\nprint("தினசரி பரிவர்த்தனை பட்டியல்:")\nprint(f"மொத்த வருவாய்: ₹{total_revenue:,.2f}")\nprint(f"சராசரி பரிவர்த்தனை: ₹{average_ticket:,.2f}")`,
      lineByLine: [
        { line: 2, code: 'transactions = [...]', explanation: 'பரிவர்த்தனை மதிப்புகளைக் கொண்ட ஒரு List மாறிலை உருவாக்குகிறது.' },
        { line: 4, code: 'total_revenue = sum(...)', explanation: 'லூப் ஏதுமின்றி sum() மூலம் மொத்த தொகையைக் கணக்கிடுகிறது.' },
        { line: 5, code: 'average_ticket = ...', explanation: 'len() கொண்டு பட்டியலின் அளவைக் கொண்டு சராசரியைக் கணக்கிடுகிறது.' }
      ],
      useCase: {
        title: 'நிகழ்நேர நிதி அறிக்கைத் திரட்டுதல்',
        description: 'வங்கி மற்றும் நிதிப் பயன்பாடுகளில் பரிவர்த்தனைகளைத் தொகுத்து உடனுக்குடன் அறிக்கைகள் உருவாக்க பைதான் பயன்படுகிறது.',
        code: `payments = [450.00, 120.50, 99.00, 1500.00]\nprint(f"மொத்தப் பரிவர்த்தனைகள்: {len(payments)}, மொத்த தொகை: ₹{sum(payments):.2f}")`
      },
      bestPractices: [
        'லூப்களுக்குப் பதிலாக sum(), min(), max() போன்ற உள்ளமைக்கப்பட்ட செயல்பாடுகளைப் பயன்படுத்துங்கள்.',
        'குறியீட்டை சுருக்கமாகவும் தெளிவாகவும் வைத்திருங்கள்.'
      ]
    }
  },

  '1.4': {
    en: {
      title: 'Features of Python',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.4',
      overview: 'Python includes distinctive language features that distinguish it from compiled languages like C++ or Java. Its feature set balances developer productivity, readability, and high runtime expressiveness.',
      keyPoints: [
        'Object-Oriented & Procedural: Write simple scripts or architect enterprise microservices.',
        'Automatic Memory Management: Built-in garbage collector with reference counting.',
        'Extensible: Can interface with high-performance C/C++ libraries (e.g. OpenCV, PyTorch).',
        'Interactive REPL: Test snippets and evaluate expressions instantaneously.'
      ],
      syntaxCode: `# Everything in Python is an object\nnum = 42\nprint(type(num))\nprint(num.bit_length())`,
      defaultEditorCode: `# 1.4 Dynamic Typing & Introspection\ndata = "HAMOTECH"\nprint("Value:", data, "| Type:", type(data))\n\ndata = [10, 20, 30]\nprint("Value:", data, "| Type:", type(data))\n\ndata = None\nprint("Variable cleared, garbage collector handles memory.")`,
      lineByLine: [
        { line: 1, code: 'data = "HAMOTECH"', explanation: 'Variable data holds a string reference.' },
        { line: 2, code: 'print("Value:", ...)', explanation: 'type() returns the runtime class object of the variable.' },
        { line: 4, code: 'data = [10, 20, 30]', explanation: 'Dynamically reassigns data to a list without type errors.' }
      ],
      useCase: {
        title: 'Polymorphic API Request Handler',
        description: 'Handling incoming JSON payloads where attributes may arrive as strings, numbers, or lists dynamically.',
        code: `def inspect_payload(payload):\n    for key, val in payload.items():\n        print(f"Key: {key} -> Type: {type(val).__name__}")\n\ninspect_payload({"user_id": 105, "roles": ["student", "coder"]})`
      },
      bestPractices: [
        'Use Python type hints (e.g. def func(val: int) -> str:) for improved IDE autocompletion.'
      ]
    },
    te: {
      title: 'పైథాన్ ఫీచర్లు & ముఖ్య లక్షణాలు',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.4',
      overview: 'పైథాన్ ఇతర ప్రోగ్రామింగ్ భాషల కంటే భిన్నమైన మరియు ఆధునిక లక్షణాలను కలిగి ఉంది. డెవలపర్ వేగంగా సాఫ్ట్‌వేర్ తయారు చేయడానికి అవసరమైన అన్ని ఆధునిక సౌకర్యాలు ఇందులో ఉన్నాయి.',
      keyPoints: [
        'ఆబ్జెక్ట్ ఓరియెంటెడ్ & ప్రొసీజరల్: చిన్న స్క్రిప్ట్‌ల నుండి పెద్ద ఎంటర్‌ప్రైజ్ యాప్‌ల వరకు సులభంగా రాయవచ్చు.',
        'ఆటోమేటిక్ మెమరీ మేనేజ్‌మెంట్: గార్బేజ్ కలెక్టర్ ద్వారా మెమరీ నిర్వహణ స్వయంచాలకంగా జరుగుతుంది.',
        'ఎక్స్‌టెన్సిబుల్: C మరియు C++ లైబ్రరీలతో సులభంగా కలిసి పనిచేస్తుంది.',
        'ఇంటరాక్టివ్ మోడ్: కోడ్‌ను లైన్ వారీగా రన్ చేసి ఫలితాలను తక్షణమే పరీక్షించవచ్చు.'
      ],
      syntaxCode: `# పైథాన్‌లో ప్రతిదీ ఒక ఆబ్జెక్ట్\nnum = 42\nprint(type(num))\nprint(num.bit_length())`,
      defaultEditorCode: `# 1.4 డైనమిక్ టైపింగ్ & ఇంట్రోస్పెక్షన్\ndata = "హమోటెక్"\nprint("విలువ:", data, "| టైప్:", type(data))\n\ndata = [10, 20, 30]\nprint("విలువ:", data, "| టైప్:", type(data))\n\ndata = None\nprint("వేరియబుల్ క్లియర్ చేయబడింది, గార్బేజ్ కలెక్టర్ మెమరీని ఖాళీ చేస్తుంది.")`,
      lineByLine: [
        { line: 1, code: 'data = "హమోటెక్"', explanation: 'data అనే వేరియబుల్ స్ట్రింగ్ విలువను కలిగి ఉంటుంది.' },
        { line: 2, code: 'print("విలువ:", ...)', explanation: 'type() ఫంక్షన్ వేరియబుల్ యొక్క డేటా టైప్‌ను తెలియజేస్తుంది.' },
        { line: 4, code: 'data = [10, 20, 30]', explanation: 'ఎలాంటి ఎర్రర్ లేకుండా వేరియబుల్‌కు కొత్త లిస్ట్ విలువను కేటాయించవచ్చు.' }
      ],
      useCase: {
        title: 'డైనమిక్ వెబ్ API డేటా హ్యాండ్లర్',
        description: 'సర్వర్‌కు వచ్చే వివిధ రకాల డేటాను డైనమిక్‌గా ప్రాసెస్ చేయడానికి పైథాన్ ఫీచర్లు ఉపయోగపడతాయి.',
        code: `def inspect_payload(payload):\n    for key, val in payload.items():\n        print(f"కీ: {key} -> టైప్: {type(val).__name__}")\n\ninspect_payload({"user_id": 105, "roles": ["student", "coder"]})`
      },
      bestPractices: [
        'కోడ్ అర్థం కావడానికి ఆధునిక పైథాన్ టైప్ హింట్స్ (Type Hints) ఉపయోగించండి.'
      ]
    },
    ta: {
      title: 'பைத்தானின் முக்கிய சிறப்பம்சங்கள்',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.4',
      overview: 'C++ அல்லது Java போன்ற பிற மொழிகளிலிருந்து பைத்தானை தனித்துக்காட்டும் தனித்துவமான அம்சங்கள் இதில் உள்ளன. மென்பொருள் உருவாக்க வேகத்தையும் எளிய குறியீட்டு முறையையும் இது சமன் செய்கிறது.',
      keyPoints: [
        'பொருள் சார்ந்த & நடைமுறை நிரலாக்கம்: சிறிய ஸ்கிரிப்டுகள் முதல் பெரிய நிறுவன பயன்பாடுகள் வரை எழுதலாம்.',
        'தானியங்கி நினைவக மேலாண்மை: Garbage Collection மூலம் கணினி நினைவகத்தை தானாகவே நிர்வகிக்கிறது.',
        'இணைப்புத் திறன்: C மற்றும் C++ மொழிகளின் வேகமான நூலகங்களுடன் எளிதில் இணைகிறது.',
        'ஊடாடும் முறை (REPL): குறியீட்டு வரிகளை உடனுக்குடன் இயக்கி முடிவுகளைச் சோதிக்கலாம்.'
      ],
      syntaxCode: `# பைத்தானில் அனைத்தும் ஒரு பொருளே (Object)\nnum = 42\nprint(type(num))\nprint(num.bit_length())`,
      defaultEditorCode: `# 1.4 டைனமிக் டைப்பிங் நேரடி சோதனை\ndata = "HAMOTECH"\nprint("மதிப்பு:", data, "| வகை:", type(data))\n\ndata = [10, 20, 30]\nprint("மதிப்பு:", data, "| வகை:", type(data))\n\ndata = None\nprint("மாறி அழிக்கப்பட்டது, நினைவகம் விடுவிக்கப்பட்டது.")`,
      lineByLine: [
        { line: 1, code: 'data = "HAMOTECH"', explanation: 'data என்ற மாறி உரை மதிப்பைச் சேமிக்கிறது.' },
        { line: 2, code: 'print("மதிப்பு:", ...)', explanation: 'type() மூலம் மாறியின் தற்போதைய தரவு வகையை அறிகிறோம்.' },
        { line: 4, code: 'data = [10, 20, 30]', explanation: 'பிழையின்றி மாறிக்கு புதிய List மதிப்பை வழங்கலாம்.' }
      ],
      useCase: {
        title: 'பல்வேறு தரவு வடிவங்களை ஏற்கும் API செயலாக்கம்',
        description: 'வலைத்தளங்களில் இருந்து வரும் பல்வேறு வகையான JSON தரவுகளை ஆராய்ந்து கையாள பைதான் பயன்படுகிறது.',
        code: `def inspect_payload(payload):\n    for key, val in payload.items():\n        print(f"சாவி: {key} -> வகை: {type(val).__name__}")\n\ninspect_payload({"user_id": 105, "roles": ["student", "coder"]})`
      },
      bestPractices: [
        'பெரிய திட்டங்களில் Type Hints (def func(val: int) -> str:) பயன்படுத்துவது சிறந்தது.'
      ]
    }
  },

  '1.5': {
    en: {
      title: 'Applications of Python',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.5',
      overview: 'Python powers almost every domain of modern enterprise software engineering: web backends (Django, FastAPI), artificial intelligence & machine learning (PyTorch, TensorFlow), big data analytics (Pandas, NumPy), cloud DevOps automation, and cybersecurity scripting.',
      keyPoints: [
        'Web Development: Scalable REST APIs and microservices with Django and FastAPI.',
        'AI & Machine Learning: Dominates global AI research, neural networks, and generative models.',
        'Data Analytics & BI: De facto standard for data engineering with Pandas, NumPy, and Spark.',
        'Cloud DevOps & Automation: Scripting AWS/Azure cloud resources with Boto3, Ansible, and Terraform.'
      ],
      syntaxCode: `# Python ecosystem domains\ndomains = ["Web Dev", "AI & ML", "Data Science", "Cloud DevOps"]\nfor domain in domains:\n    print(f"Python empowers: {domain}")`,
      defaultEditorCode: `# 1.5 Applications of Python across domains\necosystem = {\n    "Web Development": ["Django", "FastAPI", "Flask"],\n    "AI & Machine Learning": ["PyTorch", "TensorFlow", "HuggingFace"],\n    "Data Analytics": ["Pandas", "NumPy", "Matplotlib"],\n    "Cloud & DevOps": ["Ansible", "Terraform CDK", "Boto3 AWS"]\n}\n\nprint("=== Industry Python Applications ===")\nfor field, tools in ecosystem.items():\n    print(f"• {field}: {', '.join(tools)}")`,
      lineByLine: [
        { line: 2, code: 'ecosystem = { ... }', explanation: 'Defines a dictionary of domains and standard frameworks.' },
        { line: 9, code: 'for field, tools in ecosystem.items():', explanation: 'Iterates through each domain key and list of frameworks.' }
      ],
      useCase: {
        title: 'Enterprise Multi-Cloud Infrastructure Automation',
        description: 'DevOps leads use Python automation scripts to audit and manage cloud instances across AWS, Azure, and GCP.',
        code: `def audit_infrastructure():\n    clusters = ["aws-us-east", "gcp-asia-south", "azure-central"]\n    for c in clusters:\n        print(f"[HEALTH-CHECK] Cluster {c}: ALL SERVICES OPERATIONAL")\n\naudit_infrastructure()`
      },
      bestPractices: [
        'Choose the right tool for the job: FastAPI for lightweight async services, Django for full enterprise suites.'
      ]
    },
    te: {
      title: 'పైథాన్ అప్లికేషన్లు & ఉపయోగాలు',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.5',
      overview: 'ఆధునిక సాఫ్ట్‌వేర్ రంగంలోని దాదాపు ప్రతి విభాగంలోనూ పైథాన్ ప్రధాన పాత్ర పోషిస్తుంది: వెబ్ డెవలప్‌మెంట్ (జాంగో, ఫాస్ట్‌ఏపీఐ), ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ & మెషిన్ లెర్నింగ్ (పైటార్చ్, టెన్సర్‌ఫ్లో), డేటా అనలిటిక్స్, క్లౌడ్ డెవాప్స్ ఆటోమేషన్ మరియు సైబర్ సెక్యూరిటీ.',
      keyPoints: [
        'వెబ్ డెవలప్‌మెంట్: జాంగో మరియు ఫాస్ట్‌ఏపీఐ ద్వారా వేగవంతమైన బ్యాకెండ్ సర్వీసులు.',
        'ఆర్టిఫిషియల్ ఇంటెలిజెన్స్ (AI): ప్రపంచంలోని ప్రముఖ AI మరియు చాట్‌బాట్ మోడల్స్ పైథాన్‌లోనే తయారవుతున్నాయి.',
        'డేటా అనలిటిక్స్: పాండాస్ మరియు నంపయ్ ద్వారా భారీ డేటాను విశ్లేషించడం.',
        'క్లౌడ్ ఆటోమేషన్: AWS మరియు అజూర్ క్లౌడ్ రిసోర్స్‌లను Boto3 ద్వారా నియంత్రించడం.'
      ],
      syntaxCode: `# పైథాన్ ఉపయోగాలు వివిధ రంగాలలో\ndomains = ["వెబ్ డెవలప్‌మెంట్", "AI & ML", "డేటా సైన్స్", "క్లౌడ్ డెవాప్స్"]\nfor domain in domains:\n    print(f"పైథాన్ ఉపయోగం: {domain}")`,
      defaultEditorCode: `# 1.5 వివిధ రంగాలలో పైథాన్ టూల్స్\necosystem = {\n    "వెబ్ డెవలప్‌మెంట్": ["Django", "FastAPI", "Flask"],\n    "ఆర్టిఫిషియల్ ఇంటెలిజెన్స్": ["PyTorch", "TensorFlow", "HuggingFace"],\n    "డేటా అనలిటిక్స్": ["Pandas", "NumPy", "Matplotlib"],\n    "క్లౌడ్ & డెవాప్స్": ["Ansible", "Terraform", "Boto3 AWS"]\n}\n\nprint("=== సాఫ్ట్‌వేర్ రంగంలో పైథాన్ అప్లికేషన్లు ===")\nfor field, tools in ecosystem.items():\n    print(f"• {field}: {', '.join(tools)}")`,
      lineByLine: [
        { line: 2, code: 'ecosystem = { ... }', explanation: 'సాఫ్ట్‌వేర్ రంగాలు మరియు సంబంధిత ఫ్రేమ్‌వర్క్‌ల డిక్షనరీని సృష్టిస్తుంది.' },
        { line: 9, code: 'for field, tools in ...', explanation: 'ప్రతి రంగాన్ని మరియు సంబంధిత టూల్స్‌ను ఫార్మాట్ చేసి కన్సోల్‌లో చూపిస్తుంది.' }
      ],
      useCase: {
        title: 'మల్టీ-క్లౌడ్ సర్వర్ల ఆటోమేటెడ్ ఆడిట్',
        description: 'AWS మరియు Azure సర్వర్లు సక్రమంగా పనిచేస్తున్నాయో లేదో తనిఖీ చేయడానికి పైథాన్ స్క్రిప్ట్‌లు వాడతారు.',
        code: `def audit_infrastructure():\n    clusters = ["aws-mumbai", "gcp-hyderabad", "azure-chennai"]\n    for c in clusters:\n        print(f"[హెల్త్-చెక్] క్లస్టర్ {c}: అన్ని సర్వీసులు సక్రమంగా ఉన్నాయి")\n\naudit_infrastructure()`
      },
      bestPractices: [
        'ప్రాజెక్ట్ అవసరాన్ని బట్టి సరైన ఫ్రేమ్‌వర్క్ ఎంచుకోండి (APIలకు FastAPI, పూర్తి వెబ్‌సైట్లకు Django).'
      ]
    },
    ta: {
      title: 'பைத்தானின் முக்கிய பயன்பாடுகள்',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.5',
      overview: 'நவீன மென்பொருள் துறையின் அனைத்துப் பிரிவுகளிலும் பைதான் ஆதிக்கம் செலுத்துகிறது: வலைத்தள பின்முக சேவைகள் (Django, FastAPI), செயற்கை நுண்ணறிவு & இயந்திரக் கற்றல் (PyTorch, TensorFlow), பெருந்தரவு பகுப்பாய்வு, கிளவுட் ஆட்டோமேஷன் மற்றும் சைபர் பாதுகாப்பு.',
      keyPoints: [
        'வலைத்தள உருவாக்கம்: Django மற்றும் FastAPI மூலம் அளவிடக்கூடிய REST APIகளை உருவாக்குதல்.',
        'செயற்கை நுண்ணறிவு (AI): உலகளாவிய AI ஆராய்ச்சிகள் மற்றும் நரம்பியல் வலைப்பின்னல்களில் ஆதிக்கம்.',
        'தரவு பகுப்பாய்வு: Pandas, NumPy மூலம் மில்லியன் கணக்கான தரவுகளை ஆராய்தல்.',
        'கிளவுட் ஆட்டோமேஷன்: AWS, Azure சர்வர்களை Boto3 மூலம் தானாக இயக்குதல்.'
      ],
      syntaxCode: `# பைதான் இயங்கும் பல்வேறு துறைகள்\ndomains = ["வலைத்தள உருவாக்கம்", "AI & ML", "தரவு அறிவியல்", "கிளவுட் DevOps"]\nfor domain in domains:\n    print(f"பைதான் பயன்பாடு: {domain}")`,
      defaultEditorCode: `# 1.5 பல்வேறு துறைகளில் பைதான் பயன்பாடுகள்\necosystem = {\n    "வலைத்தள உருவாக்கம்": ["Django", "FastAPI", "Flask"],\n    "செயற்கை நுண்ணறிவு": ["PyTorch", "TensorFlow", "HuggingFace"],\n    "தரவு பகுப்பாய்வு": ["Pandas", "NumPy", "Matplotlib"],\n    "கிளவுட் & DevOps": ["Ansible", "Terraform", "Boto3 AWS"]\n}\n\nprint("=== தொழில்துறையில் பைதான் பயன்பாடுகள் ===")\nfor field, tools in ecosystem.items():\n    print(f"• {field}: {', '.join(tools)}")`,
      lineByLine: [
        { line: 2, code: 'ecosystem = { ... }', explanation: 'துறைகள் மற்றும் பிரபலமான கருவிகளைக் கொண்ட Dictionary மாறிலை உருவாக்குகிறது.' },
        { line: 9, code: 'for field, tools in ...', explanation: 'ஒவ்வொரு துறையையும் அதன் கருவிகளையும் பட்டியலிடுகிறது.' }
      ],
      useCase: {
        title: 'நிறுவன கிளவுட் சர்வர்கள் தானியங்கி சோதனை',
        description: 'AWS மற்றும் Azure சர்வர்களின் செயல்பாட்டு நிலையை உடனுக்குடன் சரிபார்க்க பைதான் ஸ்கிரிப்ட்டுகள் பயன்படுகின்றன.',
        code: `def audit_infrastructure():\n    clusters = ["aws-chennai", "gcp-bengaluru", "azure-mumbai"]\n    for c in clusters:\n        print(f"[நிலை அறிக்கை] கிளஸ்டர் {c}: அனைத்து சேவைகளும் இயங்குகின்றன")\n\naudit_infrastructure()`
      },
      bestPractices: [
        'திட்டத்தின் தேவைக்கேற்ப சரியான கருவியைத் தேர்வு செய்யுங்கள் (APIகளுக்கு FastAPI, முழு வலைத்தளங்களுக்கு Django).'
      ]
    }
  },

  '1.6': {
    en: {
      title: 'Installing Python & Setting up VS Code',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.6',
      overview: 'Setting up a professional developer environment involves installing the official Python 3.12+ interpreter, enabling PATH environment variables, creating isolated virtual environments (venv), and configuring Visual Studio Code with Python and Pylance extensions.',
      keyPoints: [
        'Official Installer: Download from python.org and ALWAYS check "Add python.exe to PATH".',
        'VS Code Extensions: Install the official Microsoft Python, Pylance, and Black Formatter extensions.',
        'Virtual Environments: Create isolated project dependencies using "python -m venv .venv".',
        'Terminal Verification: Verify runtime with "python --version" and "pip --version".'
      ],
      syntaxCode: `# Terminal setup verification\n# python --version\n# python -m venv .venv\n# source .venv/bin/activate  (or .venv\\Scripts\\activate on Windows)`,
      defaultEditorCode: `# 1.6 Virtual Environment & PATH Verification\nimport sys\nimport os\n\nprint("=== Python Environment Inspection ===")\nprint("Executable Path:", sys.executable)\nis_venv = sys.prefix != getattr(sys, "base_prefix", sys.prefix)\nprint("Running inside Virtual Environment:", "YES (Optimal)" if is_venv else "System Global")`,
      lineByLine: [
        { line: 2, code: 'import sys, os', explanation: 'Imports built-in system introspection modules.' },
        { line: 6, code: 'print("Executable Path:", sys.executable)', explanation: 'Displays the active Python binary path.' }
      ],
      useCase: {
        title: 'CI/CD Pipeline Build Environment Verification',
        description: 'Deployment pipelines run environment diagnostics before compiling containers.',
        code: `import sys\nif sys.version_info < (3, 10):\n    raise RuntimeError("Python 3.10+ required!")\nprint("Environment verified!")`
      },
      bestPractices: [
        'Always activate project virtual environments before running pip install.'
      ]
    },
    te: {
      title: 'పైథాన్ & VS కోడ్ ఇన్‌స్టాలేషన్',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.6',
      overview: 'పైథాన్ డెవలపర్‌గా మారడానికి సరైన కోడింగ్ వాతావరణం సిద్ధం చేసుకోవడం ముఖ్యం. python.org నుండి అధికారిక పైథాన్‌ను ఇన్‌స్టాల్ చేయడం, PATH వేరియబుల్‌ను ఎనేబుల్ చేయడం, వర్చువల్ ఎన్విరాన్‌మెంట్ (venv) రూపొందించడం మరియు VS కోడ్ ఎడిటర్‌ను సెటప్ చేసుకోవడం ఇందులో భాగం.',
      keyPoints: [
        'అధికారిక ఇన్‌స్టాలర్: python.org నుండి డౌన్‌లోడ్ చేసేటప్పుడు "Add python.exe to PATH" తప్పక టిక్ చేయండి.',
        'VS కోడ్ ఎక్స్‌టెన్షన్లు: మైక్రోసాఫ్ట్ పైథాన్, Pylance మరియు బ్లాక్ ఫార్మాటర్ ఎక్స్‌టెన్షన్‌లను ఇన్‌స్టాల్ చేయండి.',
        'వర్చువల్ ఎన్విరాన్‌మెంట్: "python -m venv .venv" కమాండ్ ద్వారా ప్రాజెక్ట్ లైబ్రరీలను ప్రత్యేకంగా నిర్వహించండి.',
        'టెర్మినల్ తనిఖీ: "python --version" ద్వారా పైథాన్ ఇన్‌స్టాల్ అయిందో లేదో సరిచూసుకోండి.'
      ],
      syntaxCode: `# టెర్మినల్ కమాండ్ల ద్వారా సెటప్ తనిఖీ\n# python --version\n# python -m venv .venv\n# .venv\\Scripts\\activate (విండోస్ లో)`,
      defaultEditorCode: `# 1.6 వర్చువల్ ఎన్విరాన్‌మెంట్ & PATH తనిఖీ\nimport sys\nimport os\n\nprint("=== పైథాన్ ఎన్విరాన్‌మెంట్ వివరాలు ===")\nprint("పైథాన్ ఎగ్జిక్యూటబుల్ పాత్:", sys.executable)\nis_venv = sys.prefix != getattr(sys, "base_prefix", sys.prefix)\nprint("వర్చువల్ ఎన్విరాన్‌మెంట్‌లో ఉందా?:", "అవును (ఉత్తమం)" if is_venv else "గ్లోబల్ సిస్టమ్")`,
      lineByLine: [
        { line: 2, code: 'import sys, os', explanation: 'ఎన్విరాన్‌మెంట్ తనిఖీ కోసం సిస్టమ్ మాడ్యూల్స్‌ను తెస్తుంది.' },
        { line: 6, code: 'print("పైథాన్ ఎగ్జిక్యూటబుల్...", sys.executable)', explanation: 'ప్రస్తుతం కోడ్ రన్ చేస్తున్న పైథాన్ ఫైల్ మార్గాన్ని చూపిస్తుంది.' }
      ],
      useCase: {
        title: 'ప్రాజెక్ట్ డిప్లాయ్‌మెంట్ ఎన్విరాన్‌మెంట్ చెక్',
        description: 'సాఫ్ట్‌వేర్ బిల్డ్ అయ్యే ముందు సరైన డిపెండెన్సీలు మరియు వర్చువల్ ఎన్విరాన్‌మెంట్ ఉందో లేదో పైథాన్ ఆటోమేటిక్‌గా నిర్ధారిస్తుంది.',
        code: `import sys\nif sys.version_info < (3, 10):\n    raise RuntimeError("పైథాన్ 3.10+ తప్పనిసరి!")\nprint("ఎన్విరాన్‌మెంట్ ధృవీకరించబడింది!")`
      },
      bestPractices: [
        'లైబ్రరీలను ఇన్‌స్టాల్ చేసేముందు ఎల్లప్పుడూ వర్చువల్ ఎన్విరాన్‌మెంట్‌ను యాక్టివేట్ చేసుకోండి.'
      ]
    },
    ta: {
      title: 'பைதான் & VS Code நிறுவுதல் மற்றும் அமைத்தல்',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.6',
      overview: 'தொழில்முறை நிரலாளராக பைதான் 3.12+ நிறுவுதல், PATH அமைத்தல், திட்டங்களுக்கான தனித்தனி விர்ச்சுவல் சூழல் (venv) உருவாக்குதல் மற்றும் VS Code செயலியை அமைப்பது மிகவும் அவசியமாகும்.',
      keyPoints: [
        'அதிகாரப்பூர்வ தளம்: python.org தளத்தில் நிறுவும் போது "Add python.exe to PATH" என்பதை கட்டாயம் தேர்ந்தெடுக்கவும்.',
        'VS Code நீட்டிப்புகள்: Microsoft Python மற்றும் Pylance நீட்டிப்புகளை நிறுவவும்.',
        'விர்ச்சுவல் சூழல்: "python -m venv .venv" மூலம் திட்டங்களுக்கான தனித்தனி தொகுப்பு சூழலை உருவாக்கவும்.',
        'சோதனை: முனையத்தில் (Terminal) "python --version" தட்டச்சு செய்து பதிப்பை உறுதிப்படுத்தவும்.'
      ],
      syntaxCode: `# முனைய கட்டளைகள் மூலம் சரிபார்த்தல்\n# python --version\n# python -m venv .venv\n# .venv\\Scripts\\activate`,
      defaultEditorCode: `# 1.6 விர்ச்சுவல் சூழல் மற்றும் PATH சோதனை\nimport sys\nimport os\n\nprint("=== பைதான் இயக்க சூழல் சோதனை ===")\nprint("செயல்பாட்டு பாதை:", sys.executable)\nis_venv = sys.prefix != getattr(sys, "base_prefix", sys.prefix)\nprint("விர்ச்சுவல் சூழலில் இயங்குகிறதா?:", "ஆம் (சிறந்தது)" if is_venv else "பொது சிஸ்டம்")`,
      lineByLine: [
        { line: 2, code: 'import sys, os', explanation: 'கணினி அமைப்புகளை சோதிக்க sys, os தொகுதிகளை இணைக்கிறது.' },
        { line: 6, code: 'print("செயல்பாட்டு பாதை:", sys.executable)', explanation: 'இயங்கும் பைதான் கோப்பின் துல்லியமான பாதையைக் காட்டுகிறது.' }
      ],
      useCase: {
        title: 'பைப்லைன் உருவாக்க சூழல் சரிபார்ப்பு',
        description: 'சர்வர்களில் மென்பொருள் இயங்குவதற்கு முன் சரியான சூழல் உள்ளதா என்பதை ஸ்கிரிப்ட் மூலம் சரிபார்க்கப்படுகிறது.',
        code: `import sys\nif sys.version_info < (3, 10):\n    raise RuntimeError("பைதான் 3.10+ அவசியம்!")\nprint("இயக்க சூழல் உறுதி செய்யப்பட்டது!")`
      },
      bestPractices: [
        'புதிய தொகுப்புகளை நிறுவும் முன் எப்போதும் விர்ச்சுவல் சூழலை இயங்கச் செய்யுங்கள்.'
      ]
    }
  },

  '1.7': {
    en: {
      title: 'Writing the First Python Program',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.7',
      overview: 'Your first Python program demonstrates creating a source file (.py), writing code statements, and executing the program via terminal or IDE run commands. Python executes instructions sequentially from top to bottom.',
      keyPoints: [
        'File Extension: Python source files must always be saved with the .py extension.',
        'Sequential Execution: Instructions run line by line in order from top to bottom.',
        'Case Sensitivity: Python is case-sensitive (print is a built-in function, Print causes NameError).',
        'Execution: Run from terminal using "python app.py".'
      ],
      syntaxCode: `# First Python program\nprint("Hello, World!")\nprint("Welcome to HAMOTECH LMS!")`,
      defaultEditorCode: `# 1.7 First Python Program\nstudent_name = "Alex"\ntraining_center = "HAMOTECH IT Solutions"\ncourse = "Full Stack Python"\n\nprint("====================================")\nprint(f"Congratulations {student_name}!")\nprint(f"You have written your first program at {training_center}!")\nprint(f"Track: {course}")\nprint("====================================")`,
      lineByLine: [
        { line: 2, code: 'student_name = "Alex"', explanation: 'Creates a variable storing the student name.' },
        { line: 3, code: 'training_center = "HAMOTECH..."', explanation: 'Stores training center string literal.' },
        { line: 7, code: 'print(...)', explanation: 'Outputs formatted banner text to console.' }
      ],
      useCase: {
        title: 'Onboarding Greeting Script for New Engineers',
        description: 'DevOps teams use greeting scripts to verify new developer workstation setups.',
        code: `user = "Developer"\nprint(f"Welcome {user}! Workstation initialized successfully.")`
      },
      bestPractices: [
        'Add meaningful comments explaining the script purpose.',
        'Keep variable names self-documenting.'
      ]
    },
    te: {
      title: 'మొదటి పైథాన్ ప్రోగ్రామ్ రాయడం',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.7',
      overview: 'మీ మొదటి పైథాన్ ప్రోగ్రామ్ రాయడం ద్వారా కోడ్ ఫైల్ (.py) ఎలా సృష్టించాలి, కోడ్ ఎలా అమలు చేయాలి మరియు టెర్మినల్ ద్వారా ఫలితాలను ఎలా చూడాలో నేర్చుకుంటారు. పైథాన్ సూచనలను పై నుండి క్రిందికి వరుసగా అమలు చేస్తుంది.',
      keyPoints: [
        'ఫైల్ ఎక్స్‌టెన్షన్: పైథాన్ ప్రోగ్రామ్ ఫైల్స్ ఎల్లప్పుడూ .py ఎక్స్‌టెన్షన్‌తో సేవ్ కావాలి.',
        'వరుస క్రమ అమలు: కోడ్ లైన్లు పైనుండి కిందకు ఒకదాని తర్వాత ఒకటి ఎగ్జిక్యూట్ అవుతాయి.',
        'కేస్ సెన్సిటివ్: పైథాన్‌లో చిన్న అక్షరాలు, పెద్ద అక్షరాలు వేర్వేరు (print సరైనది, Print ఎర్రర్ ఇస్తుంది).',
        'రన్ చేయడం: టెర్మినల్ నుండి "python filename.py" ద్వారా కోడ్ రన్ చేయవచ్చు.'
      ],
      syntaxCode: `# మొదటి పైథాన్ ప్రోగ్రామ్\nprint("హలో వరల్డ్!")\nprint("హమోటెక్ LMS కి స్వాగతం!")`,
      defaultEditorCode: `# 1.7 మొదటి పైథాన్ ప్రోగ్రామ్\nstudent_name = "రవి కుమార్"\ntraining_center = "హమోటెక్ IT సొల్యూషన్స్"\ncourse = "ఫుల్ స్టాక్ పైథాన్ డెవలప్‌మెంట్"\n\nprint("====================================")\nprint(f"అభినందనలు {student_name}!")\nprint(f"మీరు {training_center} వద్ద మొదటి ప్రోగ్రామ్ రాశారు!")\nprint(f"కోర్సు: {course}")\nprint("====================================")`,
      lineByLine: [
        { line: 2, code: 'student_name = "రవి కుమార్"', explanation: 'విద్యార్థి పేరును నిల్వ చేసే వేరియబుల్.' },
        { line: 3, code: 'training_center = "హమోటెక్..."', explanation: 'ఇన్‌స్టిట్యూట్ పేరును స్ట్రింగ్‌గా నిల్వ చేస్తుంది.' },
        { line: 7, code: 'print(...)', explanation: 'ఫార్మాట్ చేసిన శుభాకాంక్షల బ్యానర్‌ను కన్సోల్‌లో ప్రింట్ చేస్తుంది.' }
      ],
      useCase: {
        title: 'కొత్త ఉద్యోగుల వెల్‌కమ్ ఆన్‌బోర్డింగ్ స్క్రిప్ట్',
        description: 'కంపెనీలలో కొత్త ఇంజనీర్ల కంప్యూటర్ సరిగ్గా సెటప్ అయిందో లేదో సరిచూడటానికి ఇలాంటి వెల్‌కమ్ ప్రోగ్రామ్‌లు రన్ చేస్తారు.',
        code: `user = "డెవలపర్"\nprint(f"స్వాగతం {user}! మీ వర్క్‌స్టేషన్ సిద్ధంగా ఉంది.")`
      },
      bestPractices: [
        'స్క్రిప్ట్ ఏం చేస్తుందో తెలియజేసే కామెంట్లను జోడించండి.',
        'వేరియబుల్ పేర్లను స్పష్టంగా ఉంచండి.'
      ]
    },
    ta: {
      title: 'முதல் பைதான் நிரல் எழுதுதல்',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.7',
      overview: 'உங்கள் முதல் பைதான் நிரல் (.py) மூலம் நிரலை எவ்வாறு உருவாக்குவது, இயக்குவது மற்றும் முனையத்தில் வெளியீட்டை எவ்வாறு பார்ப்பது என்பதைக் கற்றுக்கொள்கிறீர்கள். பைதான் குறியீடு மேலிருந்து கீழாக வரிசையாக இயங்குகிறது.',
      keyPoints: [
        'கோப்பு நீட்டிப்பு: பைதான் கோப்புகள் எப்போதும் .py என்ற நீட்டிப்புடன் சேமிக்கப்பட வேண்டும்.',
        'வரிசைமுறை இயக்கம்: கட்டளைகள் மேலிருந்து கீழாக ஒவ்வொன்றாக இயங்கும்.',
        'எழுத்து வகை உணர்திறன் (Case Sensitive): print என்பது சரியான உள்ளமைந்த சொல், Print பிழையைத் தரும்.',
        'இயக்குதல்: முனையத்தில் "python app.py" மூலம் இயக்கலாம்.'
      ],
      syntaxCode: `# முதல் பைதான் நிரல்\nprint("வணக்கம் உலகம்!")\nprint("HAMOTECH LMS-க்கு நல்வரவு!")`,
      defaultEditorCode: `# 1.7 முதல் பைதான் நிரல்\nstudent_name = "கார்த்திக்"\ntraining_center = "HAMOTECH IT Solutions"\ncourse = "Full Stack Python"\n\nprint("====================================")\nprint(f"வாழ்த்துகள் {student_name}!")\nprint(f"நீங்கள் {training_center}-ல் முதல் நிரலை இயக்கிவிட்டீர்கள்!")\nprint(f"படிப்பு: {course}")\nprint("====================================")`,
      lineByLine: [
        { line: 2, code: 'student_name = "கார்த்திக்"', explanation: 'மாணவரின் பெயரைச் சேமிக்கும் மாறி.' },
        { line: 3, code: 'training_center = "HAMOTECH..."', explanation: 'பயிற்சி மையத்தின் பெயரை சேமிக்கிறது.' },
        { line: 7, code: 'print(...)', explanation: 'வாழ்த்துச் செய்தியைத் திரையில் வெளியிடுகிறது.' }
      ],
      useCase: {
        title: 'புதிய பொறியாளர்களுக்கான வரவேற்பு நிரல்',
        description: 'நிறுவனங்களில் புதிய பணியாளர்களின் கணினி அமைப்பு சரியாக உள்ளதா என உறுதி செய்ய வரவேற்பு நிரல்கள் இயக்கப்படுகின்றன.',
        code: `user = "டெவலப்பர்"\nprint(f"நல்வரவு {user}! உங்கள் கணினி பயன்பாட்டிற்கு தயார்.")`
      },
      bestPractices: [
        'குறியீட்டின் நோக்கத்தை விளக்கும் குறிப்புகளை எழுதவும்.',
        'பொருள் பொதிந்த பெயர்களை மாறிகளுக்கு வைக்கவும்.'
      ]
    }
  },

  '1.8': {
    en: {
      title: 'Understanding print()',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.8',
      overview: 'The print() function is the primary way to output data to the standard console. It supports multiple parameters including sep (separator string), end (end-of-line character), and f-string formatting.',
      keyPoints: [
        'sep Parameter: Defines what appears between items (default is space " ").',
        'end Parameter: Defines what character ends the print call (default is newline "\\n").',
        'f-Strings: Embedded expressions inside strings: f"Value is {x}".',
        'Multiple Arguments: print("A", "B", "C") prints "A B C".'
      ],
      syntaxCode: `print("Python", "LMS", sep=" - ", end=" | Finished!\\n")`,
      defaultEditorCode: `# 1.8 print() Function Parameters & Formatting\nname = "Test Student"\nmodule = "Introduction to Python"\nscore = 95.5\n\n# 1. Default print with newline\nprint("Welcome,", name)\n\n# 2. Custom separator\nprint("Python", "Data", "AI", "Cloud", sep=" -> ")\n\n# 3. Custom end parameter (no newline)\nprint("Loading course modules", end="... ")\nprint("100% Complete!")\n\n# 4. Modern f-string formatting\nprint(f"Student: {name} | Module: {module} | Grade: {score}%")`,
      lineByLine: [
        { line: 1, code: 'print("Welcome,", name)', explanation: 'Prints items separated by space with trailing newline.' },
        { line: 3, code: 'print(..., sep=" -> ")', explanation: 'Replaces the default space with the arrow separator.' },
        { line: 5, code: 'print(..., end="... ")', explanation: 'Suppresses newline so the next print call stays on the same line.' }
      ],
      useCase: {
        title: 'Console Progress Bar for Data Importer',
        description: 'Updating terminal output in place during batch migrations without printing new lines.',
        code: `import time\nfor pct in [25, 50, 75, 100]:\n    print(f"Processing database records: {pct}%", end="\\r")\nprint("\\nSync complete!")`
      },
      bestPractices: [
        'Always use f-strings f"{var}" instead of legacy % formatting or string concatenation.',
        'Do not leave debug print() statements in production code; use logging.info() instead.'
      ]
    },
    te: {
      title: 'print() ఫంక్షన్ గురించి తెలుసుకుందాం',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.8',
      overview: 'పైథాన్‌లో కన్సోల్ లేదా స్క్రీన్‌పై సమాచారాన్ని చూపించడానికి print() ఫంక్షన్ ప్రధాన సాధనం. ఇది బహుళ పారామితులను అందిస్తుంది: sep (విభజన గుర్తు), end (ముగింపు అక్షరం), మరియు ఆధునిక f-స్ట్రింగ్ ఫార్మాటింగ్.',
      keyPoints: [
        'sep పారామితి: విలువల మధ్య ఏమి రావాలో నిర్దేశిస్తుంది (డిఫాల్ట్ ఖాళీ స్పేస్ " ").',
        'end పారామితి: ప్రింట్ చివరిలో ఏమి రావాలో నిర్దేశిస్తుంది (డిఫాల్ట్ కొత్త లైన్ "\\n").',
        'f-స్ట్రింగ్స్: స్ట్రింగ్ లోపల వేరియబుల్స్ విలువలను సులభంగా చేర్చడానికి f"విలువ: {x}" వాడతారు.',
        'బహుళ విలువలు: print("A", "B", "C") ఒకే లైన్‌లో "A B C" గా ముద్రిస్తుంది.'
      ],
      syntaxCode: `# print() పారామితుల ఉదాహరణ\nprint("పైథాన్", "LMS", sep=" - ", end=" | పూర్తి!\\n")`,
      defaultEditorCode: `# 1.8 print() ఫంక్షన్ పారామితులు & ఫార్మాటింగ్\nname = "టెస్ట్ స్టూడెంట్"\nmodule = "పైథాన్ పరిచయం"\nscore = 95.5\n\n# 1. సాధారణ ప్రింట్ (కొత్త లైన్‌తో)\nprint("స్వాగతం,", name)\n\n# 2. కస్టమ్ సెపరేటర్ (sep)\nprint("పైథాన్", "డేటా", "AI", "క్లౌడ్", sep=" -> ")\n\n# 3. కస్టమ్ ముగింపు (end)\nprint("మాడ్యూల్స్ లోడ్ అవుతున్నాయి", end="... ")\nprint("100% పూర్తయింది!")\n\n# 4. ఆధునిక f-స్ట్రింగ్ ఫార్మాటింగ్\nprint(f"విద్యార్థి: {name} | మాడ్యూల్: {module} | గ్రేడ్: {score}%")`,
      lineByLine: [
        { line: 1, code: 'print("స్వాగతం,", name)', explanation: 'స్పేస్‌తో వేరు చేయబడిన విలువలను ముద్రించి కొత్త లైన్‌కి వెళుతుంది.' },
        { line: 3, code: 'print(..., sep=" -> ")', explanation: 'సాధారణ స్పేస్‌కు బదులుగా బాణం గుర్తును సెపరేటర్‌గా ఉంచుతుంది.' },
        { line: 5, code: 'print(..., end="... ")', explanation: 'కొత్త లైన్‌కి వెళ్లకుండా తదుపరి ప్రింట్‌ను అదే లైన్‌లో ఉంచుతుంది.' }
      ],
      useCase: {
        title: 'కన్సోల్ ప్రోగ్రెస్ బార్ డిస్‌ప్లే',
        description: 'డేటాబేస్ నుండి రికార్డులను కాపీ చేసేటప్పుడు లైన్ మారకుండా ఒకే చోట ప్రోగ్రెస్ చూపించడానికి end పారామితి వాడతారు.',
        code: `import time\nfor pct in [25, 50, 75, 100]:\n    print(f"డేటా ప్రాసెస్ అవుతోంది: {pct}%", end="\\r")\nprint("\\nపూర్తయింది!")`
      },
      bestPractices: [
        'స్ట్రింగ్స్ కలపడానికి పాత పద్ధతులకు బదులుగా ఎల్లప్పుడూ f-స్ట్రింగ్స్ f"{var}" మాత్రమే వాడండి.',
        'లైవ్ ప్రొడక్షన్ కోడ్‌లో అనవసరమైన డీబగ్ print() స్టేట్‌మెంట్లు ఉంచకండి.'
      ]
    },
    ta: {
      title: 'print() செயல்பாட்டை முழுமையாகப் புரிந்துகொள்ளுதல்',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.8',
      overview: 'திரையில் அல்லது கன்சோலில் தகவலை வெளியிட print() செயல்பாடு முதன்மையானது. இது sep (பிரிப்பான்), end (முடிவுக் குறியீடு), மற்றும் f-strings போன்ற பல வசதிகளைக் கொண்டுள்ளது.',
      keyPoints: [
        'sep அளபுரு: அச்சிடப்படும் பொருட்களுக்கு இடையே என்ன வர வேண்டும் என்பதைத் தீர்மானிக்கிறது (இயல்புநிலை: இடைவெளி " ").',
        'end அளபுரு: அச்சிட்டு முடித்ததும் என்ன செய்ய வேண்டும் என்பதைத் தீர்மானிக்கிறது (இயல்புநிலை: புதிய வரி "\\n").',
        'f-Strings: மாறிகளின் மதிப்புகளை உரையுடன் இணைக்கும் எளிய வடிவம்: f"மதிப்பு: {x}".',
        'பல உறுப்புகள்: print("A", "B", "C") என்பது "A B C" என அச்சிடும்.'
      ],
      syntaxCode: `# print() அளபுருக்கள் மாதிரி\nprint("பைதான்", "LMS", sep=" - ", end=" | முடிந்தது!\\n")`,
      defaultEditorCode: `# 1.8 print() செயல்பாடு மற்றும் வடிவமைப்பு\nname = "மாதிரி மாணவர்"\nmodule = "பைதான் அறிமுகம்"\nscore = 95.5\n\n# 1. இயல்பான அச்சிடுதல்\nprint("நல்வரவு,", name)\n\n# 2. தனிப்பயன் பிரிப்பான் (sep)\nprint("பைதான்", "தரவு", "AI", "கிளவுட்", sep=" -> ")\n\n# 3. தனிப்பயன் முடிவு (end)\nprint("பாடங்கள் பதிவேற்றப்படுகின்றன", end="... ")\nprint("100% முடிந்தது!")\n\n# 4. நவீன f-string வடிவமைப்பு\nprint(f"மாணவர்: {name} | தொகுதி: {module} | மதிப்பெண்: {score}%")`,
      lineByLine: [
        { line: 1, code: 'print("நல்வரவு,", name)', explanation: 'மதிப்புகளை இடைவெளியுடன் அச்சிட்டு அடுத்த வரிக்குச் செல்கிறது.' },
        { line: 3, code: 'print(..., sep=" -> ")', explanation: 'இடைவெளிக்கு பதிலாக அம்புக்குறி கொண்டு பிரித்து அச்சிடுகிறது.' },
        { line: 5, code: 'print(..., end="... ")', explanation: 'புதிய வரிக்குச் செல்லாமல் அடுத்த அச்சிடுதலை அதே வரியில் தொடர்கிறது.' }
      ],
      useCase: {
        title: 'முனைய முன்னேற்றக் காட்டி (Progress Bar)',
        description: 'பெரிய கோப்புகளைப் பதிவேற்றும் போது புதிய வரிகள் தோன்றாமல் ஒரே இடத்தில் சதவீதத்தைக் காட்ட பயன்படுகிறது.',
        code: `import time\nfor pct in [25, 50, 75, 100]:\n    print(f"பதிவேற்றம் நடக்கிறது: {pct}%", end="\\r")\nprint("\\nமுழுமையாக முடிந்தது!")`
      },
      bestPractices: [
        'உரைகளை இணைக்க எப்போது நவீன f-strings f"{var}" முறையையே பின்பற்றுங்கள்.',
        'நிறுவன பயன்பாடுகளில் தேவையின்றி print() வரிகளை விட்டுவிடாதீர்கள்.'
      ]
    }
  },

  '1.9': {
    en: {
      title: 'Comments in Python',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.9',
      overview: 'Comments are notes written for humans reading code that are completely ignored by the Python interpreter during execution. Python supports single-line comments with # and multiline documentation strings (docstrings) enclosed in triple quotes ("""...""").',
      keyPoints: [
        'Single-Line Comments: Begins with # symbol and continues to the end of the line.',
        'Inline Comments: Placed on the same line as a statement, separated by at least 2 spaces.',
        'Docstrings: Triple-quoted strings ("""...""") placed immediately below functions or classes.',
        'Self-Documenting: Python built-in help() function reads and displays docstrings.'
      ],
      syntaxCode: `# Single-line comment\n"""\nMulti-line docstring for modules,\nclasses, and function documentation.\n"""`,
      defaultEditorCode: `# 1.9 Comments in Python - Clean Code Documentation\n\ndef calculate_emi(principal: float, rate_annual: float, tenure_months: int) -> float:\n    """\n    Calculate Equated Monthly Installment (EMI) for course fees.\n    :param principal: Loan amount in INR\n    :param rate_annual: Annual interest rate in percent\n    :param tenure_months: Repayment duration in months\n    :return: Monthly EMI payable rounded to 2 decimals\n    """\n    r = rate_annual / (12 * 100) # Monthly interest rate\n    emi = (principal * r * ((1 + r) ** tenure_months)) / (((1 + r) ** tenure_months) - 1)\n    return round(emi, 2)\n\nmonthly_emi = calculate_emi(principal=25000, rate_annual=10.0, tenure_months=6)\nprint(f"Course Fee EMI: ₹{monthly_emi:,.2f} / month")`,
      lineByLine: [
        { line: 1, code: '# 1.9 Comments in Python', explanation: 'Top-level explanatory comment.' },
        { line: 4, code: '""" Calculate Equated Monthly... """', explanation: 'Multi-line docstring describing function behavior.' },
        { line: 11, code: 'r = ... # Monthly interest rate', explanation: 'Statement with trailing inline comment.' }
      ],
      useCase: {
        title: 'Automated Documentation Generation with Sphinx',
        description: 'Enterprise libraries generate HTML documentation sites automatically by parsing code docstrings.',
        code: `def get_user_status(uid: int) -> str:\n    """Query user operational status."""\n    return "ACTIVE"`
      },
      bestPractices: [
        'Write comments that explain the "WHY", not the obvious "WHAT".',
        'Keep docstrings updated whenever function parameters or return values change.'
      ]
    },
    te: {
      title: 'పైథాన్‌లో కామెంట్స్ (Comments in Python)',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.9',
      overview: 'కోడ్‌ను చదివే మానవులకు అర్థం కావడానికి రాసే వివరణలనే కామెంట్స్ అంటారు. ప్రోగ్రామ్ రన్ అయ్యేటప్పుడు పైథాన్ ఇంటర్‌ప్రెటర్ ఈ కామెంట్లను పూర్తిగా వదిలివేస్తుంది. పైథాన్‌లో # ద్వారా సింగిల్-లైన్ కామెంట్స్ మరియు """...""" ద్వారా మల్టీ-లైన్ డాక్‌స్ట్రింగ్స్ రాయవచ్చు.',
      keyPoints: [
        'సింగిల్-లైన్ కామెంట్స్: # గుర్తుతో ప్రారంభమై ఆ లైన్ చివరి వరకు కొనసాగుతాయి.',
        'ఇన్‌లైన్ కామెంట్స్: కోడ్ లైన్ చివర కనీసం 2 స్పేస్‌లు వదిలి రాయబడతాయి.',
        'డాక్‌స్ట్రింగ్స్ (Docstrings): ఫంక్షన్ లేదా క్లాస్ కింద ట్రిపుల్ కోట్స్ ("""...""") లో రాసే డాక్యుమెంటేషన్.',
        'ఆటోమేటిక్ డాక్యుమెంటేషన్: పైథాన్ help() ఫంక్షన్ ఈ డాక్‌స్ట్రింగ్స్‌ను చదివి డెవలపర్‌కు చూపిస్తుంది.'
      ],
      syntaxCode: `# ఇది సింగిల్-లైన్ కామెంట్\n"""\nఇది మల్టీ-లైన్ డాక్‌స్ట్రింగ్.\nఫంక్షన్ వివరాలను ఇందులో రాస్తారు.\n"""`,
      defaultEditorCode: `# 1.9 పైథాన్‌లో కామెంట్స్ - క్లీన్ కోడ్ పద్ధతి\n\ndef calculate_emi(principal: float, rate_annual: float, tenure_months: int) -> float:\n    """\n    కోర్సు ఫీజు కోసం నెలవారీ EMI ని లెక్కిస్తుంది.\n    :param principal: లోన్ మొత్తం (రూపాయల్లో)\n    :param rate_annual: వార్షిక వడ్డీ రేటు (%)\n    :param tenure_months: కాలవ్యవధి (నెలల్లో)\n    :return: చెల్లించాల్సిన నెలవారీ EMI\n    """\n    r = rate_annual / (12 * 100) # నెలవారీ వడ్డీ రేటు\n    emi = (principal * r * ((1 + r) ** tenure_months)) / (((1 + r) ** tenure_months) - 1)\n    return round(emi, 2)\n\nmonthly_emi = calculate_emi(principal=25000, rate_annual=10.0, tenure_months=6)\nprint(f"నెలవారీ కోర్సు ఫీజు EMI: ₹{monthly_emi:,.2f}")`,
      lineByLine: [
        { line: 1, code: '# 1.9 పైథాన్‌లో కామెంట్స్', explanation: 'కోడ్ పైన వివరణ ఇచ్చే సింగిల్-లైన్ కామెంట్.' },
        { line: 4, code: '""" కోర్సు ఫీజు కోసం... """', explanation: 'ఫంక్షన్ యొక్క ఉపయోగం మరియు పారామితులను తెలిపే మల్టీ-లైన్ డాక్‌స్ట్రింగ్.' },
        { line: 11, code: 'r = ... # నెలవారీ వడ్డీ', explanation: 'కోడ్ పక్కనే ఇచ్చిన చిన్న వివరణ (ఇన్‌లైన్ కామెంట్).' }
      ],
      useCase: {
        title: 'ఆటోమేటెడ్ API డాక్యుమెంటేషన్ ఉత్పత్తి',
        description: 'సాఫ్ట్‌వేర్ సంస్థలు డాక్‌స్ట్రింగ్స్ ఆధారంగా ఆటోమేటిక్‌గా వెబ్‌సైట్ డాక్యుమెంటేషన్‌ను రూపొందిస్తాయి.',
        code: `def get_user_status(uid: int) -> str:\n    """యూజర్ ఖాతా యాక్టివ్‌గా ఉందో లేదో తనిఖీ చేస్తుంది."""\n    return "యాక్టివ్"`
      },
      bestPractices: [
        'కోడ్ "ఏమి చేస్తుంది" అని కాకుండా "ఎందుకు రాశారు" అనేది కామెంట్లలో వివరించండి.',
        'ఫంక్షన్లలో మార్పులు చేసినప్పుడు డాక్‌స్ట్రింగ్స్‌ను కూడా అప్‌డేట్ చేయండి.'
      ]
    },
    ta: {
      title: 'பைத்தானில் குறிப்புகள் (Comments in Python)',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.9',
      overview: 'மனிதர்கள் குறியீட்டை எளிதில் படித்துப் புரிந்துகொள்ள எழுதப்படும் குறிப்புகளே Comments ஆகும். நிரல் இயங்கும் போது பைதான் இவற்றை முற்றிலும் புறக்கணிக்கிறது. ஒற்றை வரிக்கு # குறியீடும், பல வரிகளுக்கு """...""" (Docstrings) குறியீடும் பயன்படுகின்றன.',
      keyPoints: [
        'ஒற்றை வரி குறிப்புகள்: # குறியீட்டுடன் தொடங்கி அந்த வரியின் இறுதி வரை செல்லும்.',
        'உள்வரி குறிப்புகள் (Inline): குறியீட்டு வரியின் இறுதியில் 2 இடைவெளிகளுக்குப் பின் எழுதப்படும்.',
        'ஆவண சரங்கள் (Docstrings): செயல்பாடுகள் அல்லது வகுப்புகளுக்கு கீழே """...""" கொண்டு ஆவணப்படுத்துதல்.',
        'உதவிச் செயல்பாடு: பைத்தானின் help() செயல்பாடு இந்த ஆவணக் குறிப்புகளைப் படித்து பயனருக்குக் காட்டும்.'
      ],
      syntaxCode: `# இது ஒற்றை வரி குறிப்பு\n"""\nஇது பல வரிகள் கொண்ட Docstring ஆகும்.\nசெயல்பாட்டின் விளக்கத்தை இதில் எழுதலாம்.\n"""`,
      defaultEditorCode: `# 1.9 பைத்தானில் குறிப்புகள் எழுதுதல்\n\ndef calculate_emi(principal: float, rate_annual: float, tenure_months: int) -> float:\n    """\n    மாதாந்திர தவணைத் தொகையை (EMI) கணக்கிடுகிறது.\n    :param principal: பயிற்சிக் கட்டணம்\n    :param rate_annual: ஆண்டு வட்டி விகிதம்\n    :param tenure_months: தவணைக் காலம் (மாதங்கள்)\n    :return: செலுத்த வேண்டிய மாதாந்திர EMI\n    """\n    r = rate_annual / (12 * 100) # மாதாந்திர வட்டி விகிதம்\n    emi = (principal * r * ((1 + r) ** tenure_months)) / (((1 + r) ** tenure_months) - 1)\n    return round(emi, 2)\n\nmonthly_emi = calculate_emi(principal=25000, rate_annual=10.0, tenure_months=6)\nprint(f"மாதாந்திர தவணை: ₹{monthly_emi:,.2f}")`,
      lineByLine: [
        { line: 1, code: '# 1.9 பைத்தானில் குறிப்புகள்', explanation: 'நிரலின் தலைப்பை விளக்கும் ஒற்றை வரிக் குறிப்பு.' },
        { line: 4, code: '""" மாதாந்திர தவணைத் தொகையை... """', explanation: 'செயல்பாட்டின் பயனை விளக்கும் பல வரிகள் கொண்ட Docstring.' },
        { line: 11, code: 'r = ... # மாதாந்திர வட்டி', explanation: 'குறியீட்டு வரியின் இறுதியில் எழுதப்பட்ட உள்வரிக் குறிப்பு.' }
      ],
      useCase: {
        title: 'தானியங்கி மென்பொருள் ஆவண உருவாக்கம்',
        description: 'நிறுவனங்களில் குறியீட்டில் உள்ள Docstrings-களைப் படித்து தானாகவே HTML ஆவணங்களை உருவாக்குகின்றனர்.',
        code: `def get_user_status(uid: int) -> str:\n    """பயனர் கணக்கு செயலில் உள்ளதா என அறிய உதவும்."""\n    return "செயலில் உள்ளது"`
      },
      bestPractices: [
        'குறியீடு "என்ன செய்கிறது" என்பதை விட "ஏன் எழுதப்பட்டது" என்பதை விவரியுங்கள்.',
        'குறியீட்டை மாற்றும் போது குறிப்புகளையும் தவறாமல் புதுப்பியுங்கள்.'
      ]
    }
  },

  '1.10': {
    en: {
      title: 'Basic Python Syntax & Indentation',
      moduleName: 'Module 1 · Introduction to Python',
      order: '1.10',
      overview: 'Python does NOT use curly braces {} or keywords like begin/end to define code blocks; instead, it uses significant whitespace and indentation (standard: 4 spaces). Blocks of code (inside if, for, while, def, class) begin with a colon : and must have uniform indentation.',
      keyPoints: [
        '4 Spaces Rule: PEP 8 mandates 4 spaces per indentation level. Never mix tabs and spaces.',
        'Colon (:) Initiator: Colons indicate the start of an indented block suite.',
        'IndentationError: Python strictly raises IndentationError if spaces are inconsistent.',
        'Readability: Code visually reflects logical nesting without syntax clutter.'
      ],
      syntaxCode: `# Syntax & Indentation in conditional blocks\nscore = 85\nif score >= 70:\n    print("Passed Module!")\nelse:\n    print("Retake Assessment")`,
      defaultEditorCode: `# 1.10 Python Indentation & Block Structure\nscore = 85\npass_mark = 70\n\nprint(f"Assessment Score: {score} / 100")\n\nif score >= pass_mark:\n    print("Status: PASSED ✓")\n    print("Badge: Module 1 Master Badge Earned!")\n    if score >= 90:\n        print("Honor: Distinction Award!")\n    else:\n        print("Honor: First Class Standing.")\nelse:\n    print("Status: IN PROGRESS")\n    print(f"Needs {pass_mark - score} more points to pass.")\n\nprint("================================")\nprint("Python indentation blocks cleanly structured!")`,
      lineByLine: [
        { line: 2, code: 'score = 85', explanation: 'Initializes student score variable.' },
        { line: 6, code: 'if score >= pass_mark:', explanation: 'Conditional header ending with colon initiating indented block.' },
        { line: 7, code: '    print("Status: PASSED ✓")', explanation: 'Indented by 4 spaces; executes only when condition is true.' },
        { line: 9, code: '        print("Honor: Distinction...")', explanation: 'Nested block indented by 8 spaces.' },
        { line: 13, code: 'else:', explanation: 'Alternative branch at same base indentation level.' }
      ],
      useCase: {
        title: 'Automated Loan Eligibility Rule Engine',
        description: 'Fintech underwriting engines evaluate multi-condition credit criteria using clean Python branching.',
        code: `credit_score = 750\nincome = 60000\nif credit_score > 700 and income > 50000:\n    print("Pre-approved for instant loan disbursement.")`
      },
      bestPractices: [
        'Configure VS Code: Set "Editor: Tab Size" to 4 and "Editor: Insert Spaces" to true.',
        'Never mix tab characters and space characters in the same source file.'
      ]
    },
    te: {
      title: 'బేసిక్ సింటాక్స్ & ఇండెంటేషన్ (Syntax & Indentation)',
      moduleName: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
      order: '1.10',
      overview: 'పైథాన్ కోడ్ బ్లాకులను గుర్తించడానికి C లేదా Java లాగా కర్లీ బ్రాకెట్లను {} వాడదు; బదులుగా ఖాళీ స్పేస్‌లు (ఇండెంటేషన్ - సాధారణంగా 4 స్పేస్‌లు) ఉపయోగిస్తుంది. నిబంధనలు (if, for, while, def) తర్వాత కోలన్ (:) పెట్టి, తర్వాత లైన్లన్నీ లోపలికి సమానంగా ఇండెంట్ చేయాలి.',
      keyPoints: [
        '4 స్పేస్‌ల నియమం: ప్రతి బ్లాకుకు కచ్చితంగా 4 స్పేస్‌లు వాడాలి. ట్యాబ్ మరియు స్పేస్‌లను కలపవద్దు.',
        'కోలన్ (:) గుర్తు: నిబంధన లేదా లూప్ ముగింపులో కోలన్ రాసి బ్లాక్‌ను ప్రారంభిస్తారు.',
        'IndentationError: స్పేస్‌లు తప్పుగా లేదా అసమానంగా ఉంటే పైథాన్ వెంటనే ఎర్రర్ చూపిస్తుంది.',
        'కోడ్ అందం: బ్రాకెట్లు లేకుండా కోడ్ స్పష్టంగా, చక్కగా కనిపిస్తుంది.'
      ],
      syntaxCode: `# ఇండెంటేషన్ ఉదాహరణ\nscore = 85\nif score >= 70:\n    print("మాడ్యూల్ పాసయ్యారు!")\nelse:\n    print("మళ్లీ ప్రయత్నించండి")`,
      defaultEditorCode: `# 1.10 పైథాన్ ఇండెంటేషన్ & బ్లాక్ స్ట్రక్చర్\nscore = 85\npass_mark = 70\n\nprint(f"పరీక్ష మార్కులు: {score} / 100")\n\nif score >= pass_mark:\n    print("ఫలితం: ఉత్తీర్ణులయ్యారు (PASSED) ✓")\n    print("బ్యాడ్జ్: మాడ్యూల్ 1 మాస్టర్ బ్యాడ్జ్ సాధించారు!")\n    if score >= 90:\n        print("గౌరవం: డిస్టింక్షన్ అవార్డు!")\n    else:\n        print("గౌరవం: ఫస్ట్ క్లాస్ గుర్తింపు.")\nelse:\n    print("ఫలితం: ఇంకా పెండింగ్‌లో ఉంది")\n    print(f"పాస్ కావడానికి ఇంకా {pass_mark - score} మార్కులు కావాలి.")\n\nprint("================================")\nprint("పైథాన్ ఇండెంటేషన్ చాలా స్పష్టంగా ఉంది!")`,
      lineByLine: [
        { line: 2, code: 'score = 85', explanation: 'విద్యార్థి మార్కుల వేరియబుల్‌ను సెట్ చేస్తుంది.' },
        { line: 6, code: 'if score >= pass_mark:', explanation: 'కోలన్‌తో ముగిసే కండిషన్ హెడర్; బ్లాక్‌ను ప్రారంభిస్తుంది.' },
        { line: 7, code: '    print("ఫలితం: ఉత్తీర్ణులయ్యారు...")', explanation: '4 స్పేస్‌లు లోపలికి ఇండెంట్ చేయబడింది; కండిషన్ నిజమైనప్పుడు మాత్రమే రన్ అవుతుంది.' },
        { line: 9, code: '        print("గౌరవం: డిస్టింక్షన్...")', explanation: 'రెండో కండిషన్ కింద 8 స్పేస్‌లతో మరింత లోపలికి ఇండెంట్ అయిన నెస్టెడ్ బ్లాక్.' },
        { line: 13, code: 'else:', explanation: 'కండిషన్ ఫెయిల్ అయినప్పుడు నడిచే ఆల్టర్నేటివ్ బ్రాంచ్.' }
      ],
      useCase: {
        title: 'బ్యాంక్ లోన్ అర్హత నిర్ధారణ ఇంజిన్',
        description: 'సిబిల్ స్కోర్ మరియు ఆదాయం ఆధారంగా లోన్ మంజూరు చేయడానికి కంపెనీలు పైథాన్ ఇండెంటేషన్ బ్లాక్‌లను వాడతాయి.',
        code: `credit_score = 750\nincome = 60000\nif credit_score > 700 and income > 50000:\n    print("తక్షణ లోన్ మంజూరుకు అర్హత సాధించారు.")`
      },
      bestPractices: [
        'VS కోడ్ సెట్టింగ్స్‌లో "Editor: Tab Size" ను 4 గా మరియు "Insert Spaces" ను true గా ఉంచండి.',
        'ఒకే ఫైల్‌లో ట్యాబ్‌లు (Tabs) మరియు స్పేస్‌లు (Spaces) ఎప్పుడూ కలిపి వాడవద్దు.'
      ]
    },
    ta: {
      title: 'அடிப்படை தொடரியல் மற்றும் உள்தள்ளல் (Syntax & Indentation)',
      moduleName: 'தொகுதி 1 · பைதான் அறிமுகம்',
      order: '1.10',
      overview: 'பைதான் குறியீட்டு தொகுதிகளை உருவாக்க C அல்லது Java போல அடைப்புக்குறிகளை {} பயன்படுத்துவதில்லை; மாறாக வெற்று இடைவெளிகளை (Indentation - பொதுவாக 4 இடைவெளிகள்) பயன்படுத்துகிறது. if, for, def போன்ற கட்டளைகளுக்குப் பின் முக்கால்புள்ளி (:) வைத்து, அடுத்த வரிகளை உள்தள்ளி எழுத வேண்டும்.',
      keyPoints: [
        '4 இடைவெளிகள் விதி: ஒவ்வொரு தொகுதிக்கும் 4 இடைவெளிகள் விட வேண்டும். Tab மற்றும் Space-களைக் கலக்கக் கூடாது.',
        'முக்கால்புள்ளி (:) குறி: தொகுதி தொடங்குவதை உணர்த்தும் குறியீடு.',
        'IndentationError: இடைவெளிகள் தவறாக இருந்தால் பைதான் உடனடியாக பிழையைக் காட்டும்.',
        'வாசிப்புத்திறன்: தேவையற்ற அடைப்புக்குறிகளின்றி குறியீடு நேர்த்தியாக இருக்கும்.'
      ],
      syntaxCode: `# உள்தள்ளல் மாதிரி\nscore = 85\nif score >= 70:\n    print("தேர்ச்சி பெற்றீர்கள்!")\nelse:\n    print("மீண்டும் முயற்சிக்கவும்")`,
      defaultEditorCode: `# 1.10 பைதான் உள்தள்ளல் அமைப்பு\nscore = 85\npass_mark = 70\n\nprint(f"தேர்வு மதிப்பெண்: {score} / 100")\n\nif score >= pass_mark:\n    print("நிலை: தேர்ச்சி பெற்றீர்கள் (PASSED) ✓")\n    print("விருது: தொகுதி 1 மாஸ்டர் பேட்ஜ் கிடைத்தது!")\n    if score >= 90:\n        print("சிறப்பு: Distinction விருது!")\n    else:\n        print("சிறப்பு: முதல் வகுப்பு தேர்ச்சி.")\nelse:\n    print("நிலை: தேர்ச்சி பெறவில்லை")\n    print(f"தேர்ச்சிக்கு இன்னும் {pass_mark - score} மதிப்பெண்கள் தேவை.")\n\nprint("================================")\nprint("பைதான் உள்தள்ளல் முறையான வடிவம் பெற்றது!")`,
      lineByLine: [
        { line: 2, code: 'score = 85', explanation: 'மதிப்பெண் மாறியை அமைக்கிறது.' },
        { line: 6, code: 'if score >= pass_mark:', explanation: 'முக்கால்புள்ளியுடன் முடிவடையும் நிபந்தனைத் தொடக்கம்.' },
        { line: 7, code: '    print("நிலை: தேர்ச்சி...")', explanation: '4 இடைவெளிகள் உள்தள்ளப்பட்டு நிபந்தனை மெய்யானால் இயங்கும் வரி.' },
        { line: 9, code: '        print("சிறப்பு: Distinction...")', explanation: '8 இடைவெளிகள் உள்தள்ளப்பட்ட உட்-தொகுதி (Nested block).' },
        { line: 13, code: 'else:', explanation: 'நிபந்தனை தவறானால் இயங்கும் மாற்றுப் பிரிவு.' }
      ],
      useCase: {
        title: 'தானியங்கி கடன் தகுதி சரிபார்ப்பு பொறிமுறை',
        description: 'வாடிக்கையாளரின் கிரெடிட் மதிப்பெண்ணைக் கொண்டு கடன் வழங்க பைதான் நிபந்தனைத் தொகுதிகள் பயன்படுகின்றன.',
        code: `credit_score = 750\nincome = 60000\nif credit_score > 700 and income > 50000:\n    print("உடனடி கடன் ஒப்புதல் வழங்கப்பட்டது.")`
      },
      bestPractices: [
        'VS Code அமைப்பில் "Editor: Tab Size" என்பதை 4 ஆகவும், "Insert Spaces" என்பதை இயக்கவும்.',
        'ஒரு கோப்பில் Tab மற்றும் Space-களை ஒருபோதும் கலந்து பயன்படுத்தாதீர்கள்.'
      ]
    }
  }
};

export const SIDEBAR_MODULES_I18N: Record<LanguageCode, { mod1: string; mod2: string; mod3: string }> = {
  en: {
    mod1: 'Module 1 · Introduction to Python',
    mod2: 'Module 2 · Variables and Data Types',
    mod3: 'Module 3 · Operators',
  },
  te: {
    mod1: 'మాడ్యూల్ 1 · పైథాన్ పరిచయం',
    mod2: 'మాడ్యూల్ 2 · వేరియబుల్స్ మరియు డేటా రకాలు',
    mod3: 'మాడ్యూల్ 3 · ఆపరేటర్లు',
  },
  ta: {
    mod1: 'தொகுதி 1 · பைதான் அறிமுகம்',
    mod2: 'தொகுதி 2 · மாறிகள் மற்றும் தரவு வகைகள்',
    mod3: 'தொகுதி 3 · செயல்பாட்டுக் குறிகள்',
  },
  ms: {
    mod1: 'Modul 1 · Pengenalan kepada Python',
    mod2: 'Modul 2 · Pembolehubah dan Jenis Data',
    mod3: 'Modul 3 · Operator',
  },
};

export const COURSE_TITLES_I18N: Record<string, Record<LanguageCode, string>> = {
  'python basics': {
    en: 'Python Basics',
    te: 'పైథాన్ బేసిక్స్',
    ta: 'பைதான் அடிப்படைகள்',
    ms: 'Asas Python',
  },
  'full stack development': {
    en: 'Full Stack Development',
    te: 'ఫుల్ స్టాక్ డెవలప్‌మెంట్',
    ta: 'முழு அடுக்கு மேம்பாடு',
    ms: 'Pembangunan Full Stack',
  },
  'java full stack': {
    en: 'Java Full Stack',
    te: 'జావా ఫుల్ స్టాక్',
    ta: 'ஜாவா முழு அடுக்கு',
    ms: 'Java Full Stack',
  },
  'software testing': {
    en: 'Software Testing',
    te: 'సాఫ్ట్‌వేర్ టెస్టింగ్',
    ta: 'மென்பொருள் சோதனை',
    ms: 'Pengujian Perisian',
  },
};

export const SIDEBAR_TOPICS_I18N: Record<string, Record<LanguageCode, string>> = {
  '1.1': { en: 'What is Python?', te: 'పైథాన్ అంటే ఏమిటి?', ta: 'பைதான் என்றால் என்ன?', ms: 'Apakah Python?' },
  '1.2': { en: 'History and development of Python.', te: 'పైథాన్ చరిత్ర మరియు అభివృద్ధి', ta: 'பைத்தானின் வரலாறு மற்றும் வளர்ச்சி', ms: 'Sejarah dan perkembangan Python' },
  '1.3': { en: 'Why Python is popular?', te: 'పైథాన్ ఎందుకు ప్రసిద్ధి చెందింది?', ta: 'பைதான் ஏன் பிரபலமானது?', ms: 'Mengapa Python popular?' },
  '1.4': { en: 'Features of Python', te: 'పైథాన్ యొక్క లక్షణాలు', ta: 'பைத்தானின் அம்சங்கள்', ms: 'Ciri-ciri Python' },
  '1.5': { en: 'Applications of Python', te: 'పైథాన్ అప్లికేషన్లు', ta: 'பைத்தானின் பயன்பாடுகள்', ms: 'Aplikasi Python' },
  '1.6': { en: 'Installing Python and setting up VS Code', te: 'పైథాన్ ఇన్‌స్టాలేషన్ మరియు విఎస్ కోడ్ సెటప్', ta: 'பைதான் நிறுவல் மற்றும் விஎஸ் கோடு அமைப்பு', ms: 'Memasang Python dan Kod VS' },
  '1.7': { en: 'Writing the first Python program', te: 'మొదటి పైథాన్ ప్రోగ్రామ్ రాయడం', ta: 'முதல் பைதான் நிரலை எழுதுதல்', ms: 'Menulis program Python pertama' },
  '1.8': { en: 'Understanding print()', te: 'ప్రింట్ ఫంక్షన్ అవగాహన', ta: 'அச்சிடும் செயல்பாட்டைப் புரிந்துகொள்ளுதல்', ms: 'Memahami Fungsi Cetak' },
  '1.9': { en: 'Comments in Python', te: 'పైథాన్‌లో కామెంట్లు', ta: 'பைத்தானில் குறிப்புகள்', ms: 'Komen dalam Python' },
  '1.10': { en: 'Basic Python syntax and indentation', te: 'ప్రాథమిక పైథాన్ సింటాక్స్ మరియు ఇండెంటేషన్', ta: 'அடிப்படை பைதான் தொடரியல் மற்றும் உள்தள்ளல்', ms: 'Sintaks dan lekukan Python asas' },
  '1.11': { en: 'Python Operators', te: 'పైథాన్ ఆపరేటర్లు', ta: 'பைதான் செயல்பாட்டுக் குறிகள்', ms: 'Operator Python' },

  // Module 2
  '2.1': { en: 'Introduction to Variables', te: 'వేరియబుల్స్ పరిచయం', ta: 'மாறிகள் அறிமுகம்', ms: 'Pengenalan kepada Pembolehubah' },
  '2.2': { en: 'Creating and Assigning Variables', te: 'వేరియబుల్స్ సృష్టించడం మరియు కేటాయించడం', ta: 'மாறிகளை உருவாக்குதல் மற்றும் ஒதுக்குதல்', ms: 'Mencipta dan Menetapkan Pembolehubah' },
  '2.3': { en: 'Variable Names and Naming Rules', te: 'వేరియబుల్ పేర్లు మరియు నామకరణ నియమాలు', ta: 'மாறி பெயர்கள் மற்றும் பெயரிடும் விதிகள்', ms: 'Nama Pembolehubah dan Peraturan Penamaan' },
  '2.4': { en: 'Integer and Float Data Types', te: 'పూర్ణాంకం మరియు ఫ్లోట్ డేటా రకాలు', ta: 'முழு எண் மற்றும் மிதவை தரவு வகைகள்', ms: 'Jenis Data Integer dan Terapung' },
  '2.5': { en: 'String Data Type', te: 'స్ట్రింగ్ డేటా రకం', ta: 'சரம் தரவு வகை', ms: 'Jenis Data Rentetan' },
  '2.6': { en: 'Boolean Data Type', te: 'బూలియన్ డేటా రకం', ta: 'பூலியன் தரவு வகை', ms: 'Jenis Data Boolean' },

  // Module 3
  '3.1': { en: 'Python Operators', te: 'పైథాన్ ఆపరేటర్లు', ta: 'பைதான் செயல்பாட்டுக் குறிகள்', ms: 'Operator Python' },
};

const EXACT_TITLE_MAP: Record<string, Record<LanguageCode, string>> = Object.fromEntries(
  Object.values(SIDEBAR_TOPICS_I18N).map((entry) => [entry.en.toLowerCase(), entry])
);
EXACT_TITLE_MAP['history & development'] = SIDEBAR_TOPICS_I18N['1.2'];
EXACT_TITLE_MAP['installing python & vs code'] = SIDEBAR_TOPICS_I18N['1.6'];
EXACT_TITLE_MAP['first python program'] = SIDEBAR_TOPICS_I18N['1.7'];
EXACT_TITLE_MAP['syntax & indentation'] = SIDEBAR_TOPICS_I18N['1.10'];
EXACT_TITLE_MAP['operators in python'] = SIDEBAR_TOPICS_I18N['1.11'];
EXACT_TITLE_MAP['string data type (str)'] = SIDEBAR_TOPICS_I18N['2.5'];
EXACT_TITLE_MAP['boolean data type (bool)'] = SIDEBAR_TOPICS_I18N['2.6'];

const BILINGUAL_PAREN_RE = /\s*\((?:Variable|Variables|Data Types?|Syntax|Introduction|Integer|Float|String|Boolean|str|bool|int|float)\)/gi;
const ENGLISH_MIXED_IN_INDIC_RE = /\b(?:the|and|to|of|for|with|creating|assigning|names|naming|rules|operators|introduction|history|development|features|applications|installing|setting|writing|first|understanding|comments|indentation|variables|variable|integer|float|string|boolean|data|types?)\b/i;
const ENGLISH_MIXED_IN_MS_RE = /\b(?:the|and|to|of|for|with|creating|assigning|variables|variable|names|naming|rules|operators|introduction|history|development|features|applications|installing|setting|writing|first|understanding|comments|indentation|string|float|types?)\b/i;

export function cleanLocalizedTitleText(text: string, lang: LanguageCode): string {
  if (!text) return '';
  let out = text.trim();
  if (lang !== 'en') {
    out = out.replace(BILINGUAL_PAREN_RE, '');
    if (lang === 'te' || lang === 'ta') {
      out = out.replace(/([\u0B80-\u0CFF])\s*\([A-Za-z][A-Za-z0-9\s\-_]{1,28}\)/g, '$1');
    }
  }
  return out.replace(/\s*[·•]\s*$/, '').replace(/\s{2,}/g, ' ').trim();
}

export function isMixedOrUntranslatedTitle(text: string | undefined, lang: LanguageCode): boolean {
  if (!text || !text.trim()) return true;
  if (lang === 'en') return false;
  if (BILINGUAL_PAREN_RE.test(text)) {
    BILINGUAL_PAREN_RE.lastIndex = 0;
    return true;
  }
  BILINGUAL_PAREN_RE.lastIndex = 0;
  if (lang === 'te' || lang === 'ta') {
    const hasNative = lang === 'te' ? /[\u0C00-\u0C7F]/.test(text) : /[\u0B80-\u0BFF]/.test(text);
    if (!hasNative) return true;
    return ENGLISH_MIXED_IN_INDIC_RE.test(text);
  }
  if (lang === 'ms') {
    return ENGLISH_MIXED_IN_MS_RE.test(text);
  }
  return false;
}

export function translateCourseTitle(title: string | undefined, lang: LanguageCode): string {
  if (!title) return '';
  if (lang === 'en') return title;
  const mapped = COURSE_TITLES_I18N[title.trim().toLowerCase()];
  return mapped ? mapped[lang] : title;
}

export function translateCurriculumTitle(rawTitle: string | undefined, lang: LanguageCode, topicKey?: string): string {
  const cleanedRaw = (rawTitle || '').replace(/\s*[·•]\s*$/, '').trim();
  if (lang === 'en') return cleanedRaw;
  const byExact = EXACT_TITLE_MAP[cleanedRaw.toLowerCase()];
  if (byExact?.[lang]) return byExact[lang];
  if (topicKey && SIDEBAR_TOPICS_I18N[topicKey]?.[lang]) {
    return SIDEBAR_TOPICS_I18N[topicKey][lang];
  }
  return cleanLocalizedTitleText(cleanedRaw, lang);
}

/**
 * Smart multilingual content resolver that provides seamless language modulation
 * for current curriculum topics and any upcoming/custom module topics across all courses.
 */
export function getLocalizedTopic(
  topicKey: string,
  lang: LanguageCode,
  topicMeta?: { id?: string; title?: string; summary?: string },
  courseTitle?: string,
  courseId?: string
): LocalizedTopicContent {
  const isPythonCourse =
    courseId === '1' ||
    courseId === 'crs_py_101' ||
    (courseTitle && courseTitle.toLowerCase().includes('python')) ||
    (!courseId && !courseTitle);

  // If this is Python Basics and we have indexed translations, return native Python translation
  if (isPythonCourse) {
    const byKey = TOPIC_TRANSLATIONS[topicKey];
    if (byKey && byKey[lang]) {
      return byKey[lang];
    }
    if (byKey && byKey.en) {
      const en = byKey.en;
      const localizedStaticTitle = SIDEBAR_TOPICS_I18N[topicKey]?.[lang] || en.title;
      if (lang === 'te') {
        return {
          ...en,
          moduleName: `మాడ్యూల్ · పైథాన్ బేసిక్స్`,
          title: localizedStaticTitle,
          overview: `${localizedStaticTitle} గురించి సమగ్ర వివరణ మరియు ప్రత్యక్ష కోడ్ ఉదాహరణలు క్రింద ఉన్నాయి.`,
        };
      }
      if (lang === 'ta') {
        return {
          ...en,
          moduleName: `தொகுதி · பைதான் அடிப்படைகள்`,
          title: localizedStaticTitle,
          overview: `${localizedStaticTitle} குறித்த விரிவான விளக்கம் மற்றும் நேரடி குறியீட்டுப் பயிற்சி கீழே கொடுக்கப்பட்டுள்ளது.`,
        };
      }
      if (lang === 'ms') {
        return {
          ...en,
          moduleName: `Modul · Asas Python`,
          title: localizedStaticTitle,
          overview: `Penerangan terperinci dan contoh kod interaktif bagi topik ${localizedStaticTitle} disediakan di bawah.`,
        };
      }
      return en;
    }
  }

  // Dynamic Content for other courses (Full Stack Development, Java, Software Testing, etc.)
  const effectiveTitle = topicMeta?.title || `Topic ${topicKey}`;
  const effectiveCourse = courseTitle || 'Learning Track';
  const isFullStack = effectiveCourse.toLowerCase().includes('full stack');
  const isJava = effectiveCourse.toLowerCase().includes('java');
  const isQA = effectiveCourse.toLowerCase().includes('testing');

  // Syntax and Sandbox defaults per track
  let syntaxCode = `// ${effectiveCourse} - ${effectiveTitle}\nconsole.log("Learning ${effectiveTitle} on HAMOTECH LMS");`;
  let defaultEditorCode = `// ${effectiveCourse} Interactive Code Sandbox\nfunction executeTopic() {\n    console.log("Executing ${effectiveTitle}...");\n}\nexecuteTopic();`;

  if (isJava) {
    syntaxCode = `// Java 21 - ${effectiveTitle}\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Java: ${effectiveTitle}");\n    }\n}`;
    defaultEditorCode = `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Java Sandbox: ${effectiveTitle} running!");\n    }\n}`;
  } else if (isFullStack) {
    syntaxCode = `// Full Stack Web - ${effectiveTitle}\nconst topic = "${effectiveTitle}";\nconsole.log(\`Running Full Stack Module: \${topic}\`);`;
    defaultEditorCode = `// Full Stack Interactive Sandbox\nfunction handleRequest() {\n    const response = { status: 200, message: "OK", topic: "${effectiveTitle}" };\n    console.log("API Response:", JSON.stringify(response));\n}\nhandleRequest();`;
  } else if (isQA) {
    syntaxCode = `// Software Testing QA Suite - ${effectiveTitle}\nfunction testSuite() {\n    console.log("Asserting test cases for: ${effectiveTitle}");\n}\ntestSuite();`;
    defaultEditorCode = `// QA Automation Sandbox\nfunction runTests() {\n    console.log("Running automated validation for ${effectiveTitle}...");\n    console.log("Tests Passed: 100%");\n}\nrunTests();`;
  }

  if (lang === 'te') {
    const safeSummary =
      topicMeta?.summary && /[\u0C00-\u0C7F]/.test(topicMeta.summary) ? topicMeta.summary : '';
    const safeTitle = SIDEBAR_TOPICS_I18N[topicKey]?.te || effectiveTitle;
    return {
      title: safeTitle,
      moduleName: `మాడ్యూల్ · ${effectiveCourse}`,
      order: topicKey,
      overview: safeSummary || `${safeTitle} కోసం సమగ్ర అధ్యయనం మరియు ప్రత్యక్ష కోడ్ శిక్షణ.`,
      keyPoints: [
        `${effectiveTitle} యొక్క ప్రాథమిక సూత్రాలు మరియు వాడకాన్ని అర్థం చేసుకోండి.`,
        `రియల్-టైమ్ వెబ్ మరియు సాఫ్ట్‌వేర్ అభివృద్ధిలో దీని పాత్రను తెలుసుకోండి.`,
        `శాండ్‌బాక్స్ ఎడిటర్‌లో కోడ్‌ను రన్ చేసి ఫలితాలను నేరుగా పరిశీలించండి.`
      ],
      syntaxCode,
      defaultEditorCode,
      lineByLine: [
        { line: 1, code: syntaxCode.split('\n')[0] || '// Code', explanation: 'టాపిక్ కాన్ఫిగరేషన్ ప్రారంభం' },
        { line: 2, code: syntaxCode.split('\n')[1] || '// Execution', explanation: 'కన్సోల్ అవుట్‌పుట్ మరియు ఫలితం' }
      ],
      useCase: {
        title: `ఇండస్ట్రీ అప్లికేషన్ - ${effectiveTitle}`,
        description: `సాఫ్ట్‌వేర్ పరిశ్రమలో ${effectiveTitle} కాన్సెప్ట్‌ను ఎలా అమలు చేస్తారో ఇక్కడ చూపబడింది.`,
        code: syntaxCode
      },
      bestPractices: [
        'పరిశ్రమ ప్రమాణాల ప్రకారం క్లీన్ మరియు రీడబుల్ కోడ్ రాయండి.',
        'వివిధ ఇన్పుట్లతో ఎడిటర్‌లో పరీక్షించండి.'
      ]
    };
  }

  if (lang === 'ta') {
    const safeSummary =
      topicMeta?.summary && /[\u0B80-\u0BFF]/.test(topicMeta.summary) ? topicMeta.summary : '';
    const safeTitle = SIDEBAR_TOPICS_I18N[topicKey]?.ta || effectiveTitle;
    return {
      title: safeTitle,
      moduleName: `தொகுதி · ${effectiveCourse}`,
      order: topicKey,
      overview: safeSummary || `${safeTitle} தலைப்பிற்கான விரிவான விளக்கம் மற்றும் நேரடி குறியீட்டு பயிற்சி.`,
      keyPoints: [
        `${effectiveTitle} இன் அடிப்படைக் கருத்துக்கள் மற்றும் தொடரியல் விதிகளை அறியவும்.`,
        `நிறுவன மென்பொருள் மற்றும் இணைய பயன்பாட்டில் இதன் தேவையை உணரவும்.`,
        `நேரடி பயிற்சி அரங்கில் குறியீட்டை இயக்கி உடனடி வெளியீட்டைப் பெறவும்.`
      ],
      syntaxCode,
      defaultEditorCode,
      lineByLine: [
        { line: 1, code: syntaxCode.split('\n')[0] || '// Code', explanation: 'தலைப்பின் தொடக்கக் கட்டமைப்பு' },
        { line: 2, code: syntaxCode.split('\n')[1] || '// Output', explanation: 'வெளியீடு மற்றும் செயலாக்கம்' }
      ],
      useCase: {
        title: `நிறுவன பயன்பாட்டு வடிவம் - ${effectiveTitle}`,
        description: `நிறுவனங்களில் ${effectiveTitle} எவ்வாறு செயல்படுத்தப்படுகிறது என்பதை அறிக.`,
        code: syntaxCode
      },
      bestPractices: [
        'தெளிவான மற்றும் முறைப்படுத்தப்பட்ட குறியீட்டு முறைகளைப் பின்பற்றவும்.',
        'பல்வேறு உள்ளீடுகளுடன் குறியீட்டைச் சோதிக்கவும்.'
      ]
    };
  }

  if (lang === 'ms') {
    const looksEnglish =
      topicMeta?.summary &&
      /\b(the|and|with|learn|before|objectives|module|variables|how|you)\b/i.test(topicMeta.summary);
    const safeSummary = topicMeta?.summary && !looksEnglish ? topicMeta.summary : '';
    const safeTitle = SIDEBAR_TOPICS_I18N[topicKey]?.ms || effectiveTitle;
    return {
      title: safeTitle,
      moduleName: `Modul · ${effectiveCourse}`,
      order: topicKey,
      overview: safeSummary || `Konsep pembelajaran terperinci, kod langsung dan bimbingan praktikal untuk ${safeTitle} dalam ${effectiveCourse}.`,
      keyPoints: [
        `Kuasai konsep teras dan prinsip asas bagi ${effectiveTitle}.`,
        `Fahami seni bina dan corak reka bentuk perisian moden yang digunakan dalam pengeluaran industri.`,
        `Jalankan, nyahpepijat dan ubah suai coretan kod dalam editor kotak pasir interaktif langsung.`
      ],
      syntaxCode,
      defaultEditorCode,
      lineByLine: [
        { line: 1, code: syntaxCode.split('\n')[0] || '// Code', explanation: 'Memulakan dan menetapkan konfigurasi kod topik.' },
        { line: 2, code: syntaxCode.split('\n')[1] || '// Output', explanation: 'Melaksanakan logik dan memaparkan hasil ke konsol.' }
      ],
      useCase: {
        title: `Senario Pengeluaran Industri: ${effectiveTitle}`,
        description: `Bagaimana ${effectiveTitle} diaplikasikan dalam sistem perisian perusahaan.`,
        code: syntaxCode
      },
      bestPractices: [
        'Patuhi amalan pengaturcaraan bersih dan seni bina modular.',
        'Sahkan logik anda dengan kes sempadan dalam editor langsung.'
      ]
    };
  }

  return {
    title: effectiveTitle,
    moduleName: `Module · ${effectiveCourse}`,
    order: topicKey,
    overview: topicMeta?.summary || `Comprehensive learning concepts, live code, and hands-on guidance for ${effectiveTitle} in ${effectiveCourse}.`,
    keyPoints: [
      `Master core concepts and foundational principles for ${effectiveTitle}.`,
      `Examine enterprise patterns and architecture deployed in modern software production.`,
      `Run, debug, and modify the code snippet in the interactive live editor.`
    ],
    syntaxCode,
    defaultEditorCode,
    lineByLine: [
      { line: 1, code: syntaxCode.split('\n')[0] || '// Code', explanation: 'Initializes and configures the topic code.' },
      { line: 2, code: syntaxCode.split('\n')[1] || '// Output', explanation: 'Executes the logic and streams results to console.' }
    ],
    useCase: {
      title: `Industry Production Scenario: ${effectiveTitle}`,
      description: `How ${effectiveTitle} is utilized in enterprise software applications.`,
      code: syntaxCode
    },
    bestPractices: [
      'Adhere to clean coding conventions and modular architecture.',
      'Validate logic with edge cases in the live sandbox editor.'
    ]
  };
}
