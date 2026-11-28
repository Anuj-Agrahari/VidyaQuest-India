export function analyzeStudentPerformance(student, progressList = [], attendanceList = []) {
  const studentProgress = progressList.filter((p) => p.studentId === student.studentId);
  const studentAttendance = attendanceList.filter((a) => a.studentId === student.studentId && a.status === 'present');

  const chapterStats = {};
  for (const p of studentProgress) {
    const ch = p.chapter || 'General';
    if (!chapterStats[ch]) {
      chapterStats[ch] = { chapter: ch, subjectId: p.subjectId, totalAcc: 0, count: 0, totalTime: 0, mistakes: [] };
    }
    chapterStats[ch].totalAcc += Number(p.accuracy || 0);
    chapterStats[ch].count += 1;
    chapterStats[ch].totalTime += Number(p.avgResponseSec || 12);
    if (Array.isArray(p.mistakes)) {
      chapterStats[ch].mistakes.push(...p.mistakes);
    }
  }

  const chapterBreakdown = Object.values(chapterStats).map((c) => ({
    chapter: c.chapter,
    subjectId: c.subjectId,
    avgAccuracy: Math.round(c.totalAcc / c.count),
    avgResponseSec: Math.round(c.totalTime / c.count),
    attempts: c.count,
    mistakes: [...new Set(c.mistakes)]
  }));

  const weakChapters = chapterBreakdown
    .filter((c) => c.avgAccuracy < 65)
    .map((c) => c.chapter);

  const mergedWeak = [...new Set([...(student.weakChapters || []), ...weakChapters])].filter(
    (ch) => !chapterBreakdown.some((c) => c.chapter === ch && c.avgAccuracy >= 80)
  );

  const strongChapters = [
    ...new Set([
      ...(student.strongChapters || []),
      ...chapterBreakdown.filter((c) => c.avgAccuracy >= 80).map((c) => c.chapter)
    ])
  ].filter((ch) => !mergedWeak.includes(ch));

  const overallAccuracy =
    studentProgress.length > 0
      ? Math.round(studentProgress.reduce((acc, p) => acc + (p.accuracy || 0), 0) / studentProgress.length)
      : 75;

  const avgSpeed =
    studentProgress.length > 0
      ? Math.round(studentProgress.reduce((acc, p) => acc + (p.avgResponseSec || 10), 0) / studentProgress.length)
      : 10;

  const engagementScore = Math.min(
    100,
    Math.round(
      Math.min(40, (student.streakDays || 0) * 3) +
      Math.min(35, overallAccuracy * 0.35) +
      Math.min(25, (student.learningHours || 5) * 1.1)
    )
  );

  let failureRisk = 'Low';
  if (overallAccuracy < 50 || engagementScore < 45 || mergedWeak.length >= 3) {
    failureRisk = 'High';
  } else if (overallAccuracy < 70 || engagementScore < 70 || mergedWeak.length >= 2) {
    failureRisk = 'Medium';
  }

  const learningSpeed = avgSpeed <= 9 ? 'Fast' : avgSpeed <= 16 ? 'Steady' : 'Needs Guided Pacing';
  const focusChapter = mergedWeak[0] || 'Fractions';

  const personalizedPath = [
    { step: 1, title: `Learn ${focusChapter}`, actionType: 'lesson', targetId: focusChapter === 'Fractions' ? 'LES-MATH-FRAC' : 'LES-SCI-PHOTO', status: 'recommended', reason: `Low accuracy detected in ${focusChapter}` },
    { step: 2, title: 'Easy Practice', actionType: 'voice', targetId: 'voice-practice', status: 'next', reason: 'Build confidence with guided hints' },
    { step: 3, title: 'Mini Game (Math Runner)', actionType: 'game', targetId: 'math-runner', status: 'next', reason: 'Reinforce speed through play' },
    { step: 4, title: 'Adaptive Quiz', actionType: 'quiz', targetId: 'QZ-MATH-FRAC', status: 'next', reason: 'Verify mastery across formats' },
    { step: 5, title: 'Smart Revision', actionType: 'revision', targetId: 'ai-tutor', status: 'locked', reason: 'Lock in long-term retention' }
  ];

  const recommendations = [
    {
      type: 'lesson',
      title: `Interactive Lesson: ${focusChapter}`,
      reason: `Recommended because ${focusChapter} needs reinforcement.`,
      targetTab: 'learn',
      targetId: focusChapter === 'Fractions' ? 'LES-MATH-FRAC' : 'LES-SCI-PHOTO'
    },
    {
      type: 'game',
      title: 'Play Math Runner',
      reason: 'Improves quick mental calculation speed.',
      targetTab: 'games',
      targetId: 'math-runner'
    },
    {
      type: 'quiz',
      title: 'Adaptive Fractions Quiz',
      reason: 'Starts with Easy questions and adapts as you score.',
      targetTab: 'quiz',
      targetId: 'QZ-MATH-FRAC'
    },
    {
      type: 'story',
      title: 'Village Adventure Story',
      reason: 'Apply addition & fractions in a real village farm story.',
      targetTab: 'stories',
      targetId: 'story-village'
    }
  ];

  const improvementSuggestions = [
    `Spend 10 mins daily on ${focusChapter} visual slice exercises before attempting timed quizzes.`,
    avgSpeed > 14 ? 'Use the Math Runner mini-game to improve response speed under 10 seconds.' : 'Great response speed! Keep double-checking denominator values.',
    'Practice 3 voice-tutor questions in Odia or English to strengthen conceptual clarity.'
  ];

  return {
    studentId: student.studentId,
    studentName: student.name,
    overallAccuracy,
    avgResponseSec: avgSpeed,
    engagementScore,
    failureRisk,
    needsRevision: mergedWeak.length > 0,
    learningSpeed,
    attendanceDaysRecorded: studentAttendance.length,
    weakChapters: mergedWeak,
    strongChapters,
    chapterBreakdown,
    personalizedPath,
    recommendations,
    improvementSuggestions
  };
}

export function selectAdaptiveQuestions(allQuestions, quizId, recentAccuracy = 70) {
  const pool = allQuestions.filter((q) => q.quizId === quizId);
  if (pool.length === 0) return [];
  const preferredOrder =
    recentAccuracy < 55
      ? ['easy', 'medium', 'hard']
      : recentAccuracy < 80
        ? ['medium', 'easy', 'hard']
        : ['hard', 'medium', 'easy'];

  return [...pool].sort((a, b) => preferredOrder.indexOf(a.difficulty) - preferredOrder.indexOf(b.difficulty));
}

const KNOWLEDGE_BASE = [
  {
    keywords: ['photosynthesis', 'plant', 'leaf', 'chlorophyll', 'प्रकाश संश्लेषण', 'ଆଲୋକଶ୍ଳେଷଣ', 'সালোকসংশ্লেষ', 'కిరణజన్య', 'प्रकाशसंश्लेषण', 'ஒளிச்சேர்க்கை'],
    diagram: 'photosynthesis',
    en: {
      title: 'Photosynthesis — How Green Plants Make Food',
      answer:
        'Photosynthesis is the process where green plants make their own food (glucose) using Sunlight, Water from soil, and Carbon Dioxide (CO2) from air. A green pigment called Chlorophyll inside leaves captures sunlight and releases fresh Oxygen (O2) for us to breathe!',
      example: 'Indian Village Example: Just like a paddy or wheat plant uses morning sun and canal water to grow grains, every green tulsi or neem leaf cooks food inside its green cells.'
    },
    hi: {
      title: 'प्रकाश संश्लेषण (Photosynthesis)',
      answer:
        'प्रकाश संश्लेषण वह प्रक्रिया है जिससे हरे पौधे सूरज की रोशनी, जड़ों से पानी और हवा से कार्बन डाइऑक्साइड लेकर अपना भोजन (ग्लूकोज़) बनाते हैं और हमें ऑक्सीजन देते हैं। पत्तियों का हरा रंग क्लोरोफिल के कारण होता है।',
      example: 'उदाहरण: जैसे धान या गेहूँ का पौधा धूप और पानी से दाने बनाता है, वैसे ही हर हरी पत्ती अपनी रसोई में भोजन बनाती है।'
    },
    or: {
      title: 'ଆଲୋକଶ୍ଳେଷଣ (Photosynthesis)',
      answer:
        'ସବୁଜ ଉଦ୍ଭିଦ ସୂର୍ଯ୍ୟାଲୋକ, ଚେର ଦ୍ୱାରା ଜଳ ଏବଂ ବାୟୁରୁ ଅଙ୍ଗାରକାମ୍ଳ ଗ୍ରହଣ କରି ପତ୍ରର କ୍ଲୋରୋଫିଲ୍ ସାହାଯ୍ୟରେ ନିଜର ଖାଦ୍ୟ (ଗ୍ଲୁକୋଜ୍) ପ୍ରସ୍ତୁତ କରେ ଏବଂ ଅମ୍ଳଜାନ ବାହାର କରେ।',
      example: 'ଉଦାହରଣ: ଗାଁର ଧାନ ଗଛ ସୂର୍ଯ୍ୟ କିରଣ ଓ ପାଣି ପାଇ ଧାନ ଅମଳ କରେ — ଏହା ଆଲୋକଶ୍ଳେଷଣର ଶକ୍ତି!'
    },
    bn: {
      title: 'সালোকসংশ্লেষ (Photosynthesis)',
      answer:
        'সালোকসংশ্লেষ হলো এমন প্রক্রিয়া যেখানে সবুজ উদ্ভিদ সূর্যের আলো, মাটি থেকে জল এবং বাতাস থেকে কার্বন ডাই অক্সাইড নিয়ে পাতার ক্লোরোফিলের সাহায্যে নিজের খাদ্য (গ্লুকোজ) তৈরি করে এবং অক্সিজেন ছাড়ে।',
      example: 'উদাহরণ: গ্রামের ধান গাছ রোদ ও জল পেয়ে ফসল তৈরি করে — এটাই সালোকসংশ্লেষ!'
    },
    te: {
      title: 'కిరణజన్య సంయోగక్రియ (Photosynthesis)',
      answer:
        'కిరణజన్య సంయోగక్రియ ద్వారా ఆకుపచ్చని మొక్కలు సూర్యరశ్మి, నేలలోని నీరు మరియు గాలిలోని కార్బన్ డయాక్సైడ్ ఉపయోగించి ఆకులలోని క్లోరోఫిల్ సహాయంతో ఆహారం (గ్లూకోజ్) తయారు చేసి ఆక్సిజన్ విడుదల చేస్తాయి.',
      example: 'ఉదాహరణ: పొలంలోని వరి మొక్క ఎండ మరియు నీటితో ధాన్యం పండించడం లాంటిదే ఇది!'
    },
    mr: {
      title: 'प्रकाशसंश्लेषण (Photosynthesis)',
      answer:
        'प्रकाशसंश्लेषण ही अशी प्रक्रिया आहे ज्याद्वारे हिरवी झाडे सूर्यप्रकाश, मुळांपासून पाणी आणि हवेतून कार्बन डायऑक्साइड घेऊन पानांमधील हरितद्रव्याच्या (क्लोरॉफिल) मदतीने अन्न तयार करतात व ऑक्सिजन सोडतात.',
      example: 'उदाहरण: शेतातील पिके उन्हात आणि पाण्यात वाढतात, तसेच प्रत्येक हिरवे पान स्वतःचे अन्न बनवते!'
    },
    ta: {
      title: 'ஒளிச்சேர்க்கை (Photosynthesis)',
      answer:
        'பச்சை தாவரங்கள் சூரிய ஒளி, மண்ணிலிருந்து நீர் மற்றும் காற்றிலிருந்து கார்பன் டை ஆக்சைடு ஆகியவற்றைப் பயன்படுத்தி இலைகளில் உள்ள பச்சையம் (Chlorophyll) மூலம் உணவு தயாரித்து ஆக்ஸிஜனை வெளியிடுவதே ஒளிச்சேர்க்கை ஆகும்.',
      example: 'உதாரணம்: வயலில் உள்ள நெல் பயிர் வெயில் மற்றும் தண்ணீரில் வளர்வது போல, ஒவ்வொரு இலையும் உணவு தயாரிக்கிறது!'
    }
  },
  {
    keywords: ['fraction', 'numerator', 'denominator', 'half', 'quarter', 'भिन्न', 'ଭଗ୍ନାଂଶ', 'ভগ্নাংশ', 'భిన్నం', 'अपूर्णांक', 'பின்னம்'],
    diagram: 'fractions',
    en: {
      title: 'Fractions Made Super Easy',
      answer:
        'A fraction shows equal parts of a whole! It has two numbers: the top number is the Numerator (how many parts you take), and the bottom number is the Denominator (total equal parts). Example: 1/4 means 1 piece out of 4 equal pieces.',
      example: 'Village Example: If 1 roti is cut into 4 equal slices and you eat 3 slices, you ate 3/4 of the roti! When denominators match, just add the top numbers: 1/4 + 2/4 = 3/4.'
    },
    hi: {
      title: 'भिन्न (Fractions) आसानी से समझें',
      answer:
        'भिन्न किसी पूरी चीज़ के बराबर हिस्सों को दिखाता है। ऊपर की संख्या को अंश (Numerator) और नीचे की संख्या को हर (Denominator) कहते हैं। जैसे 4 टुकड़ों में से 1 टुकड़ा = 1/4।',
      example: 'उदाहरण: एक रोटी के 4 बराबर हिस्से करें और 2 खा लें, तो 2/4 यानी आधी (1/2) रोटी खाई।'
    },
    or: {
      title: 'ଭଗ୍ନାଂଶ (Fractions) ସହଜ ବୁଝାମଣା',
      answer:
        'ଭଗ୍ନାଂଶ ଗୋଟିଏ ସମ୍ପୂର୍ଣ୍ଣ ବସ୍ତୁର ସମାନ ଭାଗକୁ ଦେଖାଏ। ଉପର ସଂଖ୍ୟା ହେଉଛି ଲବ (Numerator) ଏବଂ ତଳ ସଂଖ୍ୟା ହେଉଛି ହର (Denominator)। ଯେପରି 4 ଭାଗରୁ 1 ଭାଗ = 1/4।',
      example: 'ଉଦାହରଣ: ଗୋଟିଏ ରୁଟିକୁ 4 ସମାନ ଭାଗ କରି 2 ଭାଗ ଖାଇଲେ 2/4 ବା ଅଧା (1/2) ହେବ।'
    },
    bn: {
      title: 'ভগ্নাংশ (Fractions) সহজ বোঝা',
      answer:
        'ভগ্নাংশ কোনো সম্পূর্ণ বস্তুর সমান অংশ দেখায়। উপরের সংখ্যা লব (Numerator) এবং নিচের সংখ্যা হর (Denominator)। যেমন ৪ টুকরোর মধ্যে ১ টুকরো = ১/৪।',
      example: 'উদাহরণ: একটি রুটি ৪ সমান ভাগে ভাগ করে ২ ভাগ খেলে ২/৪ বা অর্ধেক (১/২) হয়।'
    },
    te: {
      title: 'భిన్నాలు (Fractions) సులభంగా నేర్చుకోండి',
      answer:
        'భిన్నం ఒక పూర్తి వస్తువులోని సమాన భాగాలను చూపిస్తుంది. పై సంఖ్య లవం (Numerator), క్రింది సంఖ్య హారం (Denominator). ఉదాహరణ: 4 సమాన భాగాలలో 1 భాగం = 1/4.',
      example: 'ఉదాహరణ: ఒక రొట్టెను 4 సమాన భాగాలు చేసి 2 ముక్కలు తింటే, 2/4 లేదా సగం (1/2) తిన్నట్లు!'
    },
    mr: {
      title: 'अपूर्णांक (Fractions) सोप्या भाषेत',
      answer:
        'अपूर्णांक पूर्ण वस्तूचे समान भाग दाखवतो. वरच्या संख्येला अंश (Numerator) आणि खालच्या संख्येला छेद (Denominator) म्हणतात. उदा. ४ भागांपैकी १ भाग = १/४.',
      example: 'उदाहरण: एका भाकरीचे ४ समान तुकडे करून २ तुकडे खाल्ले तर २/४ म्हणजेच अर्धी (१/२) भाकरी खाल्ली!'
    },
    ta: {
      title: 'பின்னங்கள் (Fractions) எளிய விளக்கம்',
      answer:
        'பின்னம் என்பது ஒரு முழுப் பொருளின் சம பாகங்களைக் குறிக்கிறது. மேலே உள்ள எண் தொகுதி (Numerator), கீழே உள்ள எண் பகுதி (Denominator). எ.கா: 4 சம பாகங்களில் 1 பாகம் = 1/4.',
      example: 'உதாரணம்: ஒரு ரொட்டியை 4 சம துண்டுகளாக வெட்டி 2 துண்டுகள் சாப்பிட்டால், 2/4 அல்லது அரை (1/2) சாப்பிட்டீர்கள்!'
    }
  },
  {
    keywords: ['computer', 'cpu', 'input', 'output', 'ram', 'कंप्यूटर', 'କମ୍ପ୍ୟୁଟର', 'কম্পিউটার', 'కంప్యూటర్', 'संगणक', 'கணினி'],
    diagram: 'computer',
    en: {
      title: 'How a Computer Works (IPO Cycle)',
      answer:
        'A computer works in 3 steps called IPO: Input (Keyboard/Mouse gives data) -> Process (CPU is the brain that calculates) -> Output (Monitor/Speaker shows the result).',
      example: 'Example: Typing "2+2" on the keyboard is Input, the CPU adds it to get 4, and the screen shows 4 as Output!'
    },
    hi: {
      title: 'कंप्यूटर कैसे काम करता है (IPO चक्र)',
      answer:
        'कंप्यूटर 3 चरणों में काम करता है: इनपुट (कीबोर्ड/माउस), प्रोसेसिंग (सीपीयू यानी दिमाग) और आउटपुट (मॉनिटर/स्पीकर)।',
      example: 'उदाहरण: कीबोर्ड से 2+2 लिखना इनपुट है, सीपीयू जोड़ता है और स्क्रीन पर 4 आउटपुट दिखता है।'
    },
    or: {
      title: 'କମ୍ପ୍ୟୁଟର କିପରି କାମ କରେ (IPO ଚକ୍ର)',
      answer:
        'କମ୍ପ୍ୟୁଟର 3ଟି ସୋପାନରେ କାମ କରେ: ଇନପୁଟ୍ (କିବୋର୍ଡ/ମାଉସ୍), ପ୍ରୋସେସିଂ (ସିପିୟୁ - ମସ୍ତିଷ୍କ) ଏବଂ ଆଉଟପୁଟ୍ (ମନିଟର)।',
      example: 'ଉଦାହରଣ: କିବୋର୍ଡରେ 2+2 ଲେଖିବା ଇନପୁଟ୍, ସିପିୟୁ ହିସାବ କରେ ଏବଂ ସ୍କ୍ରିନରେ 4 ଆଉଟପୁଟ୍ ଦେଖାଏ।'
    },
    bn: {
      title: 'কম্পিউটার কীভাবে কাজ করে (IPO চক্র)',
      answer:
        'কম্পিউটার ৩ ধাপে কাজ করে: ইনপুট (কীবোর্ড/মাউস), প্রসেসিং (সিপিইউ হলো মস্তিষ্ক) এবং আউটপুট (মনিটর/স্পিকার)।',
      example: 'উদাহরণ: কীবোর্ডে ২+২ লেখা ইনপুট, সিপিইউ যোগ করে এবং স্ক্রিনে ৪ আউটপুট দেখায়!'
    },
    te: {
      title: 'కంప్యూటర్ ఎలా పనిచేస్తుంది (IPO చక్రం)',
      answer:
        'కంప్యూటర్ 3 దశలలో పనిచేస్తుంది: ఇన్‌పుట్ (కీబోర్డ్/మౌస్), ప్రాసెసింగ్ (CPU మెదడు) మరియు అవుట్‌పుట్ (మానిటర్/స్పీకర్).',
      example: 'ఉదాహరణ: కీబోర్డ్‌లో 2+2 టైప్ చేయడం ఇన్‌పుట్, CPU లెక్కించి స్క్రీన్‌పై 4 అవుట్‌పుట్ చూపిస్తుంది!'
    },
    mr: {
      title: 'संगणक कसा काम करतो (IPO चक्र)',
      answer:
        'संगणक ३ टप्प्यांत काम करतो: इनपुट (कीबोर्ड/माउस), प्रोसेसिंग (CPU म्हणजे मेंदू) आणि आउटपुट (मॉनिटर/स्पीकर).',
      example: 'उदाहरण: कीबोर्डवर 2+2 टाइप करणे इनपुट आहे, CPU बेरीज करतो आणि स्क्रीनवर 4 आउटपुट दिसते!'
    },
    ta: {
      title: 'கணினி எவ்வாறு செயல்படுகிறது (IPO சுழற்சி)',
      answer:
        'கணினி 3 படிகளில் செயல்படுகிறது: உள்ளீடு (Keyboard/Mouse), செயலாக்கம் (CPU மூளை) மற்றும் வெளியீடு (Monitor/Speaker).',
      example: 'உதாரணம்: கீபோர்டில் 2+2 தட்டச்சு செய்வது உள்ளீடு, CPU கூட்டித் திரையில் 4 என வெளியீடு காட்டும்!'
    }
  },
  {
    keywords: ['water', 'rain', 'evaporation', 'cycle', 'जल', 'ଜଳ', 'জল', 'నీరు', 'पाणी', 'நீர்'],
    diagram: 'watercycle',
    en: {
      title: 'The Water Cycle Explained',
      answer:
        'The sun heats river and pond water into invisible vapor (Evaporation). High up, vapor cools into droplets to form clouds (Condensation), and falls back to Earth as rain (Precipitation)!',
      example: 'Indian Village Example: Water from rivers and seas evaporates in summer heat and brings monsoon rain to nourish farms across India.'
    },
    hi: {
      title: 'जल चक्र (Water Cycle)',
      answer:
        'सूरज की गर्मी से पानी भाप बनता है (वाष्पीकरण), ऊपर ठंडा होकर बादल बनता है (संघनन) और बारिश के रूप में धरती पर लौटता है।',
      example: 'उदाहरण: नदियों और समुद्र का पानी भाप बनकर मानसून की बारिश लाता है।'
    },
    or: {
      title: 'ଜଳ ଚକ୍ର (Water Cycle)',
      answer:
        'ସୂର୍ଯ୍ୟ ତାପରେ ନଦୀ ଓ ପୋଖରୀ ପାଣି ବାଷ୍ପ ହୋଇ ଉପରକୁ ଯାଏ, ଥଣ୍ଡା ହୋଇ ମେଘ ହୁଏ ଏବଂ ବର୍ଷା ରୂପରେ ପୁଣି ଭୂମିକୁ ଫେରିଆସେ।',
      example: 'ଉଦାହରଣ: ନଦୀ ଓ ସମୁଦ୍ରର ଜଳ ବାଷ୍ପୀଭୂତ ହୋଇ ଆମ କ୍ଷେତରେ ମୌସୁମୀ ବର୍ଷା ଦିଏ।'
    },
    bn: {
      title: 'জল চক্র (Water Cycle)',
      answer:
        'সূর্যের তাপে নদী ও পুকুরের জল বাষ্প হয়ে উপরে ওঠে (বাষ্পীভবন), ঠান্ডা হয়ে মেঘ হয় (ঘনীভবন) এবং বৃষ্টির আকারে ফিরে আসে।',
      example: 'উদাহরণ: নদী ও সাগরের জল বাষ্প হয়ে বর্ষার বৃষ্টি এনে দেয়।'
    },
    te: {
      title: 'జల చక్రం (Water Cycle)',
      answer:
        'సూర్యుని వేడికి నదులు, చెరువుల నీరు ఆవిరై పైకి వెళ్లి (భాష్పీభవనం), చల్లబడి మేఘాలుగా మారి (సాంద్రీకరణం) వర్షంగా తిరిగి వస్తుంది.',
      example: 'ఉదాహరణ: నదులు మరియు సముద్రాల నీరు ఆవిరై వర్షాకాలం వర్షాలను తెస్తుంది!'
    },
    mr: {
      title: 'जलचक्र (Water Cycle)',
      answer:
        'सूर्याच्या उष्णतेने नदी व तलावातील पाण्याची वाफ होते (बाष्पीभवन), वर थंड होऊन ढग बनतात (संघनन) आणि पावसाच्या रूपात पाणी परत येते.',
      example: 'उदाहरण: नद्या आणि समुद्राच्या पाण्याची वाफ होऊन मान्सूनचा पाऊस पडतो!'
    },
    ta: {
      title: 'நீர் சுழற்சி (Water Cycle)',
      answer:
        'சூரிய வெப்பத்தால் ஆறு மற்றும் குளத்து நீர் ஆவியாகி மேலே சென்று (ஆவியாதல்), குளிர்ந்து மேகமாகி (குளிர்தல்) மழையாக மீண்டும் பூமிக்கு வருகிறது.',
      example: 'உதாரணம்: ஆறுகள் மற்றும் கடல் நீர் ஆவியாகி பருவமழையாகப் பொழிகிறது!'
    }
  }
];

const SUPPORTED_LANGS = ['en', 'hi', 'or', 'bn', 'te', 'mr', 'ta'];
const LANG_NAMES = {
  en: 'Simple English',
  hi: 'Hindi',
  or: 'Odia',
  bn: 'Bengali',
  te: 'Telugu',
  mr: 'Marathi',
  ta: 'Tamil'
};

export async function generateTutorReply({ question = '', language = 'en', studentName = 'Student' }) {
  const qLower = question.toLowerCase();
  const lang = SUPPORTED_LANGS.includes(language) ? language : 'en';

  if (process.env.GEMINI_API_KEY) {
    try {
      const langName = LANG_NAMES[lang] || 'Simple English';
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: `You are VidyaQuest AI Tutor for a rural Indian Grade 6 student named ${studentName}. Answer clearly in ${langName} using simple sentences and one relatable rural India village example. Question: ${question}`
              }]
            }]
          })
        }
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          return {
            title: 'VidyaQuest AI Live Tutor',
            answer: text,
            example: 'Live Gemini AI Explanation',
            diagram: qLower.includes('photo') ? 'photosynthesis' : qLower.includes('frac') ? 'fractions' : 'general',
            language: lang,
            followUp: 'Would you like a 2-question quick practice on this topic?'
          };
        }
      }
    } catch {
      // Fallback seamlessly to built-in offline AI tutor
    }
  }

  const followUps = {
    en: 'Ready to try a quick practice question on this topic?',
    hi: 'क्या आप इस विषय पर एक छोटा क्विज़ खेलना चाहेंगे?',
    or: 'ଆପଣ ଏହି ବିଷୟରେ ଏକ ଛୋଟ କୁଇଜ୍ ଖେଳିବାକୁ ଚାହିଁବେ କି?',
    bn: 'আপনি কি এই বিষয়ে একটি ছোট কুইজ খেলতে চান?',
    te: 'మీరు ఈ అంశంపై చిన్న క్విజ్ ప్రయత్నించాలనుకుంటున్నారా?',
    mr: 'तुम्हाला या विषयावर एक छोटी क्विझ खेळायची आहे का?',
    ta: 'இந்தத் தலைப்பில் ஒரு சிறிய வினாடி வினா விளையாடத் தயாரா?'
  };

  const matched = KNOWLEDGE_BASE.find((entry) => entry.keywords.some((kw) => qLower.includes(kw)));
  if (matched) {
    const localized = matched[lang] || matched.en;
    return {
      title: localized.title,
      answer: localized.answer,
      example: localized.example,
      diagram: matched.diagram,
      language: lang,
      followUp: followUps[lang] || followUps.en
    };
  }

  const generic = {
    en: {
      title: `Great Question, ${studentName}!`,
      answer: `Let's break down "${question}" step by step: Start by identifying the core rule or definition, link it to something you see in your village or school, and test yourself with a 1-minute example.`,
      example: 'Tip: Ask me about "Photosynthesis", "Fractions", "Computer CPU", or "Water Cycle" for visual diagrams + multi-language voice explanations!'
    },
    hi: {
      title: `बहुत अच्छा सवाल, ${studentName}!`,
      answer: `"${question}" को आसानी से समझने के लिए पहले मुख्य नियम को पहचानें, फिर उसे अपने गाँव या स्कूल के उदाहरण से जोड़ें।`,
      example: 'सुझाव: चित्र के साथ समझने के लिए "Photosynthesis", "Fractions", "Computer", या "Water Cycle" पूछें!'
    },
    or: {
      title: `ବହୁତ ଭଲ ପ୍ରଶ୍ନ, ${studentName}!`,
      answer: `"${question}" କୁ ସହଜରେ ବୁଝିବା ପାଇଁ ପ୍ରଥମେ ମୂଳ ନିୟମକୁ ଚିହ୍ନଟ କରନ୍ତୁ ଏବଂ ତାହାକୁ ନିଜ ଗାଁ କିମ୍ବା ବିଦ୍ୟାଳୟର ଉଦାହରଣ ସହ ଯୋଡ଼ନ୍ତୁ।`,
      example: 'ଟିପ୍ସ: ଚିତ୍ର ସହିତ ଶିଖିବା ପାଇଁ "Photosynthesis", "Fractions", "Computer", କିମ୍ବା "Water Cycle" ପଚାରନ୍ତୁ!'
    },
    bn: {
      title: `চমৎকার প্রশ্ন, ${studentName}!`,
      answer: `"${question}" সহজে বুঝতে প্রথমে মূল নিয়মটি চিহ্নিত করুন এবং নিজের গ্রাম বা স্কুলের একটি উদাহরণের সাথে মিলিয়ে দেখুন।`,
      example: 'টিপস: ছবিসহ বুঝতে "Photosynthesis", "Fractions", "Computer", বা "Water Cycle" জিজ্ঞাসা করুন!'
    },
    te: {
      title: `చక్కని ప్రశ్న, ${studentName}!`,
      answer: `"${question}" ను సులభంగా అర్థం చేసుకోవడానికి ముందుగా ముఖ్య నియమాన్ని గుర్తించి, మీ గ్రామం లేదా పాఠశాలలోని ఉదాహరణతో పోల్చి చూడండి.`,
      example: 'సూచన: బొమ్మలతో నేర్చుకోవడానికి "Photosynthesis", "Fractions", "Computer", లేదా "Water Cycle" అడగండి!'
    },
    mr: {
      title: `छान प्रश्न, ${studentName}!`,
      answer: `"${question}" सोप्या पद्धतीने समजून घेण्यासाठी आधी मूळ नियम ओळखा आणि तो तुमच्या गावातील किंवा शाळेतील उदाहरणाशी जोडून पहा.`,
      example: 'टीप: चित्रासह शिकण्यासाठी "Photosynthesis", "Fractions", "Computer", किंवा "Water Cycle" विचारा!'
    },
    ta: {
      title: `சிறந்த கேள்வி, ${studentName}!`,
      answer: `"${question}" என்பதை எளிதாகப் புரிந்துகொள்ள முதலில் அடிப்படை விதியைக் கண்டறிந்து, உங்கள் கிராமம் அல்லது பள்ளியின் உதாரணத்துடன் இணைத்துப் பாருங்கள்.`,
      example: 'குறிப்பு: படங்களுடன் கற்க "Photosynthesis", "Fractions", "Computer", அல்லது "Water Cycle" எனக் கேளுங்கள்!'
    }
  }[lang];

  return {
    ...generic,
    diagram: 'general',
    language: lang,
    followUp: followUps[lang] || followUps.en
  };
}
