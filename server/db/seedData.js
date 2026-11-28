export function createInitialSeedData() {
  const today = new Date().toISOString().slice(0, 10);

  return {
    Users: [
      {
        userId: 'USR-STU-101',
        name: 'Sandeep Mohanty',
        role: 'student',
        phone: '9861012345',
        aadhaarLast4: '4829',
        studentCode: 'STU-OD-101',
        schoolId: 'SCH-PURI-01',
        village: 'Pipili',
        district: 'Puri',
        state: 'Odisha',
        preferredLanguage: 'en'
      },
      {
        userId: 'USR-STU-102',
        name: 'Ananya Sahoo',
        role: 'student',
        phone: '9861022222',
        aadhaarLast4: '3104',
        studentCode: 'STU-OD-102',
        schoolId: 'SCH-PURI-01',
        village: 'Pipili',
        district: 'Puri',
        state: 'Odisha',
        preferredLanguage: 'or'
      },
      {
        userId: 'USR-STU-103',
        name: 'Bikash Naik',
        role: 'student',
        phone: '9861033333',
        aadhaarLast4: '7712',
        studentCode: 'STU-OD-103',
        schoolId: 'SCH-KOR-01',
        village: 'Jeypore',
        district: 'Koraput',
        state: 'Odisha',
        preferredLanguage: 'hi'
      },
      {
        userId: 'USR-TCH-01',
        name: 'Meera Patnaik',
        role: 'teacher',
        phone: '9437011223',
        teacherCode: 'TCH-OD-01',
        schoolId: 'SCH-PURI-01',
        village: 'Pipili',
        district: 'Puri',
        state: 'Odisha',
        preferredLanguage: 'en'
      },
      {
        userId: 'USR-PAR-01',
        name: 'Ramesh Mohanty',
        role: 'parent',
        phone: '9437099887',
        schoolId: 'SCH-PURI-01',
        village: 'Pipili',
        district: 'Puri',
        state: 'Odisha',
        preferredLanguage: 'or',
        linkedStudentIds: ['STU-OD-101']
      },
      {
        userId: 'USR-ADM-01',
        name: 'Dr. Subrat Panda (National Education Officer)',
        role: 'admin',
        phone: '9437000001',
        schoolId: 'ALL',
        village: 'New Delhi',
        district: 'New Delhi',
        state: 'India',
        preferredLanguage: 'en'
      }
    ],

    Schools: [
      {
        schoolId: 'SCH-PURI-01',
        name: 'Govt. Nodal Rural High School, Pipili',
        village: 'Pipili',
        district: 'Puri',
        state: 'Odisha',
        studentCount: 240,
        teacherCount: 12,
        avgEngagement: 88
      },
      {
        schoolId: 'SCH-KOR-01',
        name: 'Adarsha Gram Vidyalaya, Danapur',
        village: 'Danapur',
        district: 'Patna',
        state: 'Bihar',
        studentCount: 185,
        teacherCount: 9,
        avgEngagement: 84
      },
      {
        schoolId: 'SCH-CTC-01',
        name: 'Pragati Rural Vidyapitha, Baramati',
        village: 'Baramati',
        district: 'Pune',
        state: 'Maharashtra',
        studentCount: 310,
        teacherCount: 15,
        avgEngagement: 91
      }
    ],

    Students: [
      {
        studentId: 'STU-OD-101',
        userId: 'USR-STU-101',
        name: 'Sandeep Mohanty',
        grade: 6,
        schoolId: 'SCH-PURI-01',
        village: 'Pipili',
        district: 'Puri',
        level: 8,
        xp: 1200,
        coins: 520,
        diamonds: 14,
        stars: 38,
        streakDays: 12,
        learningHours: 24.5,
        equippedAvatar: 'avatar-explorer',
        equippedTheme: 'theme-konark',
        equippedCharacter: 'char-kalia',
        unlockedRewards: ['avatar-explorer', 'theme-konark', 'char-kalia'],
        badges: ['bdg-math-master', 'bdg-fast-learner', 'bdg-attendance'],
        weakChapters: ['Fractions', 'Decimals'],
        strongChapters: ['Addition & Subtraction', 'Photosynthesis', 'Vocabulary'],
        dailyMission: [
          { id: 'm1', title: 'Math Quiz (Fractions)', type: 'quiz', completed: false, rewardXp: 25, rewardCoins: 20 },
          { id: 'm2', title: 'English Story Adventure', type: 'story', completed: true, rewardXp: 30, rewardCoins: 20 },
          { id: 'm3', title: 'Science Puzzle', type: 'puzzle', completed: false, rewardXp: 20, rewardCoins: 15 }
        ],
        dailyChallengeProgress: {
          challengeId: `CHG-${today}`,
          solved: 6,
          target: 10,
          claimed: false
        }
      },
      {
        studentId: 'STU-OD-102',
        userId: 'USR-STU-102',
        name: 'Ananya Sahoo',
        grade: 6,
        schoolId: 'SCH-PURI-01',
        village: 'Pipili',
        district: 'Puri',
        level: 9,
        xp: 1480,
        coins: 640,
        diamonds: 19,
        stars: 44,
        streakDays: 15,
        learningHours: 28.0,
        equippedAvatar: 'avatar-scientist',
        equippedTheme: 'theme-chilika',
        equippedCharacter: 'char-tara',
        unlockedRewards: ['avatar-explorer', 'avatar-scientist', 'theme-konark', 'theme-chilika', 'char-tara'],
        badges: ['bdg-science-hero', 'bdg-quiz-champ', 'bdg-reading-star'],
        weakChapters: ['Geometry Angles'],
        strongChapters: ['Fractions', 'Plant Biology', 'Computer Basics'],
        dailyMission: [
          { id: 'm1', title: 'Math Quiz', type: 'quiz', completed: true, rewardXp: 25, rewardCoins: 20 },
          { id: 'm2', title: 'English Story', type: 'story', completed: true, rewardXp: 30, rewardCoins: 20 },
          { id: 'm3', title: 'Science Puzzle', type: 'puzzle', completed: true, rewardXp: 20, rewardCoins: 15 }
        ],
        dailyChallengeProgress: { challengeId: `CHG-${today}`, solved: 10, target: 10, claimed: true }
      },
      {
        studentId: 'STU-OD-103',
        userId: 'USR-STU-103',
        name: 'Bikash Naik',
        grade: 6,
        schoolId: 'SCH-KOR-01',
        village: 'Jeypore',
        district: 'Koraput',
        level: 6,
        xp: 890,
        coins: 310,
        diamonds: 8,
        stars: 22,
        streakDays: 4,
        learningHours: 14.2,
        equippedAvatar: 'avatar-coder',
        equippedTheme: 'theme-konark',
        equippedCharacter: 'char-kalia',
        unlockedRewards: ['avatar-explorer', 'avatar-coder', 'theme-konark'],
        badges: ['bdg-coding-ninja'],
        weakChapters: ['Fractions', 'English Grammar', 'Electricity'],
        strongChapters: ['Computer Basics', 'Odisha GK'],
        dailyMission: [
          { id: 'm1', title: 'Math Quiz', type: 'quiz', completed: false, rewardXp: 25, rewardCoins: 20 },
          { id: 'm2', title: 'English Story', type: 'story', completed: false, rewardXp: 30, rewardCoins: 20 },
          { id: 'm3', title: 'Science Puzzle', type: 'puzzle', completed: false, rewardXp: 20, rewardCoins: 15 }
        ],
        dailyChallengeProgress: { challengeId: `CHG-${today}`, solved: 3, target: 10, claimed: false }
      }
    ],

    Teachers: [
      {
        teacherId: 'TCH-OD-01',
        userId: 'USR-TCH-01',
        name: 'Meera Patnaik',
        schoolId: 'SCH-PURI-01',
        subjects: ['math', 'science', 'english'],
        classes: [
          {
            classId: 'CLS-6A',
            name: 'Class 6 - Section A (Pipili)',
            grade: 6,
            studentIds: ['STU-OD-101', 'STU-OD-102']
          }
        ]
      }
    ],

    Subjects: [
      {
        subjectId: 'math',
        name: 'Mathematics',
        nameHi: 'गणित',
        nameOr: 'ଗଣିତ',
        nameBn: 'গণিত',
        nameTe: 'గణితం',
        nameMr: 'गणित',
        nameTa: 'கணிதம்',
        icon: 'Calculator',
        color: '#f97316',
        description: 'Fractions, Arithmetic, Shapes & Rural Problem Solving'
      },
      {
        subjectId: 'english',
        name: 'English',
        nameHi: 'अंग्रेज़ी',
        nameOr: 'ଇଂରାଜୀ',
        nameBn: 'ইংরেজি',
        nameTe: 'ఇంగ్లీష్',
        nameMr: 'इंग्रजी',
        nameTa: 'ஆங்கிலம்',
        icon: 'BookOpen',
        color: '#2563eb',
        description: 'Stories, Grammar, Spelling & Spoken Vocabulary'
      },
      {
        subjectId: 'science',
        name: 'Science',
        nameHi: 'विज्ञान',
        nameOr: 'ବିଜ୍ଞାନ',
        nameBn: 'বিজ্ঞান',
        nameTe: 'సైన్స్',
        nameMr: 'विज्ञान',
        nameTa: 'அறிவியல்',
        icon: 'FlaskConical',
        color: '#10b981',
        description: 'Photosynthesis, Water Cycle, Energy & Experiments'
      },
      {
        subjectId: 'evs',
        name: 'EVS',
        nameHi: 'पर्यावरण अध्ययन',
        nameOr: 'ପରିବେଶ ବିଜ୍ଞାନ',
        nameBn: 'পরিবেশ বিজ্ঞান',
        nameTe: 'పర్యావరణ విద్య',
        nameMr: 'परिसर अभ्यास',
        nameTa: 'சுற்றுச்சூழல் கல்வி',
        icon: 'Leaf',
        color: '#16a34a',
        description: 'Indian Ecology, Farming, Clean Water & Nature'
      },
      {
        subjectId: 'computer',
        name: 'Computer',
        nameHi: 'कंप्यूटर',
        nameOr: 'କମ୍ପ୍ୟୁଟର',
        nameBn: 'কম্পিউটার',
        nameTe: 'కంప్యూటర్',
        nameMr: 'संगणक',
        nameTa: 'கணினி',
        icon: 'Cpu',
        color: '#8b5cf6',
        description: 'Digital Literacy, Logic, Hardware & Safe Internet'
      },
      {
        subjectId: 'gk',
        name: 'General Knowledge',
        nameHi: 'सामान्य ज्ञान',
        nameOr: 'ସାଧାରଣ ଜ୍ଞାନ',
        nameBn: 'সাধারণ জ্ঞান',
        nameTe: 'జనరల్ నాలెడ్జ్',
        nameMr: 'सामान्य ज्ञान',
        nameTa: 'பொது அறிவு',
        icon: 'Globe',
        color: '#eab308',
        description: 'Indian Heritage, Geography, Science Facts & Civic Sense'
      }
    ],

    Lessons: [
      {
        lessonId: 'LES-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        title: 'Understanding Fractions with Village Rotis',
        titleHi: 'गाँव की रोटी से भिन्न समझें',
        titleOr: 'ଗାଁ ରୁଟି ମାଧ୍ୟମରେ ଭଗ୍ନାଂଶ ଶିଖନ୍ତୁ',
        titleBn: 'রুটি দিয়ে ভগ্নাংশ শিখুন',
        titleTe: 'రొట్టెలతో భిన్నాలు నేర్చుకోండి',
        titleMr: 'भाकरीतून अपूर्णांक शिका',
        titleTa: 'ரொட்டி மூலம் பின்னங்களை கற்கவும்',
        difficulty: 'easy',
        durationMins: 7,
        sizeKb: 28,
        summary: 'Learn numerator, denominator, and equal parts by dividing rotis and farmland equally.',
        summaryHi: 'रोटी और खेत को बराबर हिस्सों में बाँटकर अंश और हर को आसानी से समझें।',
        summaryOr: 'ରୁଟି ଏବଂ ଜମିକୁ ସମାନ ଭାଗରେ ବାଣ୍ଟି ଲବ ଓ ହର ବିଷୟରେ ସହଜରେ ଶିଖନ୍ତୁ।',
        summaryBn: 'রুটি ও জমি সমান ভাগে ভাগ করে লব এবং হর সহজে শিখুন।',
        summaryTe: 'రొట్టెను సమాన భాగాలుగా విభజించి లవం, హారం సులభంగా నేర్చుకోండి.',
        summaryMr: 'भाकरी व शेतीचे समान भाग करून अंश आणि छेद सोप्या पद्धतीने शिका.',
        summaryTa: 'ரொட்டியை சம பாகங்களாகப் பிரித்து தொகுதி மற்றும் பகுதியை எளிதாகக் கற்கவும்.',
        voiceScript: 'Imagine sharing one whole roti equally between two friends. Each friend gets one out of two equal pieces, which we write as 1 by 2!',
        voiceScriptHi: 'सोचिए एक पूरी रोटी दो दोस्तों में बराबर बाँटी जाती है। हर दोस्त को 2 में से 1 हिस्सा मिलता है, जिसे 1/2 लिखते हैं।',
        voiceScriptOr: 'ମନେକର ଗୋଟିଏ ପୁରା ରୁଟିକୁ ଦୁଇ ସାଙ୍ଗଙ୍କ ମଧ୍ୟରେ ସମାନ ଭାବରେ ବଣ୍ଟାଗଲା। ପ୍ରତ୍ୟେକେ 1/2 ଭାଗ ପାଇବେ।',
        voiceScriptBn: 'মনে করুন একটি সম্পূর্ণ রুটি দুই বন্ধুর মধ্যে সমানভাবে ভাগ করা হলো। প্রত্যেকে ১/২ অংশ পাবে!',
        voiceScriptTe: 'ఒక పూర్తి రొట్టెను ఇద్దరు స్నేహితుల మధ్య సమానంగా పంచితే, ప్రతి ఒక్కరికి 1/2 భాగం వస్తుంది!',
        voiceScriptMr: 'एक पूर्ण भाकरी दोन मित्रांमध्ये समान वाटली तर प्रत्येकाला १/२ भाग मिळतो!',
        voiceScriptTa: 'ஒரு முழு ரொட்டியை இரண்டு நண்பர்களுக்கு சமமாகப் பகிர்ந்தால், ஒவ்வொருவருக்கும் 1/2 பங்கு கிடைக்கும்!',
        visualDiagramType: 'fractions',
        slides: [
          { title: '1. What is a Whole?', content: 'A whole means 1 complete object — like 1 full chapati or 1 paddy field.', visualHint: 'whole-circle' },
          { title: '2. Half (1/2) & Quarter (1/4)', content: 'Cut into 2 equal parts: each is 1/2. Cut into 4 equal parts: each is 1/4.', visualHint: 'split-circle' },
          { title: '3. Top & Bottom Numbers', content: 'Top = Numerator (parts taken). Bottom = Denominator (total equal parts).', visualHint: 'fraction-parts' }
        ],
        lowBandwidthText: 'FRACTIONS SUMMARY: Fraction = Part / Whole. Example: 1 roti split in 4 parts -> 1 piece = 1/4. 2 pieces = 2/4 = 1/2. Adding same denominator: 1/4 + 2/4 = 3/4.',
        xpReward: 25,
        coinReward: 20
      },
      {
        lessonId: 'LES-MATH-ADD',
        subjectId: 'math',
        chapter: 'Addition & Subtraction',
        title: 'Harvest Market Calculations',
        titleHi: 'फसल बाज़ार की गणना',
        titleOr: 'ଫସଲ ବଜାର ହିସାବ',
        difficulty: 'easy',
        durationMins: 6,
        sizeKb: 22,
        summary: 'Practice fast mental addition and subtraction using Odisha mandi weights and rupees.',
        summaryHi: 'मंडी के वजन और रुपयों के साथ तेज़ जोड़ और घटाव का अभ्यास करें।',
        summaryOr: 'ମଣ୍ଡିର ଓଜନ ଓ ଟଙ୍କା ହିସାବରେ ଦ୍ରୁତ ଯୋଗ ଏବଂ ବିୟୋଗ ଶିଖନ୍ତୁ।',
        voiceScript: 'When a farmer sells 45 kg of rice in the morning and 35 kg in the afternoon, 45 plus 35 equals 80 kg total!',
        voiceScriptHi: 'जब किसान सुबह 45 किलो और दोपहर में 35 किलो धान बेचता है, तो कुल 80 किलो होता है।',
        voiceScriptOr: 'ଜଣେ ଚାଷୀ ସକାଳେ 45 କିଲୋ ଏବଂ ଅପରାହ୍ନରେ 35 କିଲୋ ଧାନ ବିକ୍ରି କଲେ, ମୋଟ 80 କିଲୋ ହେବ।',
        visualDiagramType: 'addition',
        slides: [
          { title: '1. Place Value', content: 'Line up Tens and Ones vertically before adding.', visualHint: 'place-value' },
          { title: '2. Carrying Over', content: 'If ones sum to 10 or more, carry 1 to the tens column.', visualHint: 'carry-over' }
        ],
        lowBandwidthText: 'ADDITION TIP: Break numbers into tens + ones. 45 + 35 = (40+30) + (5+5) = 70 + 10 = 80.',
        xpReward: 20,
        coinReward: 15
      },
      {
        lessonId: 'LES-SCI-PHOTO',
        subjectId: 'science',
        chapter: 'Photosynthesis',
        title: 'How Plants Cook Food (Photosynthesis)',
        titleHi: 'पौधे अपना भोजन कैसे बनाते हैं',
        titleOr: 'ଉଦ୍ଭିଦ କିପରି ଖାଦ୍ୟ ପ୍ରସ୍ତୁତ କରେ (ଆଲୋକଶ୍ଳେଷଣ)',
        titleBn: 'উদ্ভিদ কীভাবে খাদ্য তৈরি করে (সালোকসংশ্লেষ)',
        titleTe: 'మొక్కలు ఆహారాన్ని ఎలా తయారు చేస్తాయి',
        titleMr: 'झाडे अन्न कसे तयार करतात (प्रकाशसंश्लेषण)',
        titleTa: 'தாவரங்கள் எவ்வாறு உணவு தயாரிக்கின்றன',
        difficulty: 'easy',
        durationMins: 8,
        sizeKb: 31,
        summary: 'Discover how green leaves use sunlight, water, and carbon dioxide to make glucose and oxygen.',
        summaryHi: 'जानें कि हरी पत्तियाँ सूरज की रोशनी, पानी और हवा से भोजन और ऑक्सीजन कैसे बनाती हैं।',
        summaryOr: 'ସବୁଜ ପତ୍ର ସୂର୍ଯ୍ୟାଲୋକ, ଜଳ ଏବଂ ଅଙ୍ଗାରକାମ୍ଳ ବ୍ୟବହାର କରି କିପରି ଖାଦ୍ୟ ଓ ଅମ୍ଳଜାନ ତିଆରି କରେ ଜାଣନ୍ତୁ।',
        summaryBn: 'জানুন কীভাবে সবুজ পাতা সূর্যালোক, জল এবং বাতাস থেকে খাদ্য ও অক্সিজেন তৈরি করে।',
        summaryTe: 'ఆకుపచ్చని ఆకులు సూర్యరశ్మి, నీరు, కార్బన్ డయాక్సైడ్‌తో ఆహారం ఎలా తయారు చేస్తాయో తెలుసుకోండి.',
        summaryMr: 'हिरवी पाने सूर्यप्रकाश, पाणी आणि हवेपासून अन्न व ऑक्सिजन कसे बनवतात ते शिका.',
        summaryTa: 'பச்சை இலைகள் சூரிய ஒளி, நீர் மற்றும் காற்றிலிருந்து உணவு தயாரிக்கும் விதத்தை அறியுங்கள்.',
        voiceScript: 'Plants are nature’s kitchens! Green chlorophyll inside leaves traps sunlight, mixes water from roots and carbon dioxide from air, and produces food plus fresh oxygen.',
        voiceScriptHi: 'पौधे प्रकृति की रसोई हैं! पत्तियों का क्लोरोफिल धूप, पानी और कार्बन डाइऑक्साइड से भोजन और ऑक्सीजन बनाता है।',
        voiceScriptOr: 'ଉଦ୍ଭିଦର ସବୁଜ ପତ୍ର ସୂର୍ଯ୍ୟ କିରଣ, ଜଳ ଏବଂ ଅଙ୍ଗାରକାମ୍ଳ ସାହାଯ୍ୟରେ ଖାଦ୍ୟ ଏବଂ ଅମ୍ଳଜାନ ପ୍ରସ୍ତୁତ କରେ।',
        voiceScriptBn: 'গাছ হলো প্রকৃতির রান্নাঘর! পাতার ক্লোরোফিল সূর্যালোক, জল ও বাতাস থেকে খাদ্য এবং তাজা অক্সিজেন তৈরি করে।',
        voiceScriptTe: 'మొక్కలు ప్రకృతి వంటశాలలు! ఆకులలోని క్లోరోఫిల్ సూర్యరశ్మి, నీరు, గాలితో ఆహారం మరియు ఆక్సిజన్ ఉత్పత్తి చేస్తుంది.',
        voiceScriptMr: 'झाडे निसर्गाचे स्वयंपाकघर आहेत! पानांतील हरितद्रव्य सूर्यप्रकाश, पाणी व हवेपासून अन्न आणि ऑक्सिजन बनवते.',
        voiceScriptTa: 'தாவரங்கள் இயற்கையின் சமையலறைகள்! இலைகளில் உள்ள பச்சையம் சூரிய ஒளி, நீர் மற்றும் காற்றால் உணவு தயாரிக்கிறது.',
        visualDiagramType: 'photosynthesis',
        slides: [
          { title: '1. Sunlight + Chlorophyll', content: 'Green pigment chlorophyll in leaves captures solar energy.', visualHint: 'sun-leaf' },
          { title: '2. Water + CO2', content: 'Roots absorb water; stomata pores breathe in carbon dioxide.', visualHint: 'roots-air' },
          { title: '3. Food + Oxygen', content: 'Plants store glucose and release life-giving oxygen!', visualHint: 'oxygen-out' }
        ],
        lowBandwidthText: 'PHOTOSYNTHESIS: Sunlight + Water (H2O) + Carbon Dioxide (CO2) --[Chlorophyll]--> Glucose (Food) + Oxygen (O2).',
        xpReward: 25,
        coinReward: 20
      },
      {
        lessonId: 'LES-ENG-VOCAB',
        subjectId: 'english',
        chapter: 'Vocabulary & Grammar',
        title: 'Action Verbs & Village Sentences',
        titleHi: 'क्रिया शब्द और सरल वाक्य',
        titleOr: 'କ୍ରିୟା ପଦ ଏବଂ ସରଳ ଇଂରାଜୀ ବାକ୍ୟ',
        difficulty: 'easy',
        durationMins: 6,
        sizeKb: 20,
        summary: 'Build confident English sentences using everyday rural actions and vivid nouns.',
        summaryHi: 'दैनिक जीवन के शब्दों से आत्मविश्वास के साथ अंग्रेज़ी वाक्य बनाना सीखें।',
        summaryOr: 'ଦୈନନ୍ଦିନ ଜୀବନର ଶବ୍ଦ ବ୍ୟବହାର କରି ଇଂରାଜୀ ବାକ୍ୟ ଗଠନ ଶିଖନ୍ତୁ।',
        voiceScript: 'A verb is an action word like run, read, plant, or sing. Subject plus verb makes a strong sentence: Farmers grow crops!',
        voiceScriptHi: 'क्रिया वह शब्द है जो काम बताता है जैसे पढ़ना, दौड़ना, उगाना।',
        voiceScriptOr: 'କ୍ରିୟା ହେଉଛି କାମକୁ ବୁଝାଉଥିବା ଶବ୍ଦ, ଯେପରି ପଢ଼ିବା, ଦୌଡ଼ିବା, ଚାଷ କରିବା।',
        visualDiagramType: 'grammar',
        slides: [
          { title: '1. What is a Verb?', content: 'Verbs show action: read, write, harvest, swim.', visualHint: 'verb-action' },
          { title: '2. Subject + Verb + Object', content: 'Example: "Sandeep reads a science book."', visualHint: 'svo-blocks' }
        ],
        lowBandwidthText: 'ENGLISH GRAMMAR: Noun = person/place/thing (School, River). Verb = action (Reads, Grows). Sentence = Subject + Verb + Object.',
        xpReward: 20,
        coinReward: 15
      },
      {
        lessonId: 'LES-EVS-WATER',
        subjectId: 'evs',
        chapter: 'Water & Conservation',
        title: 'Indian Rivers Water Cycle & Clean Villages',
        titleHi: 'जल चक्र और स्वच्छ गाँव',
        titleOr: 'ଜଳ ଚକ୍ର ଏବଂ ସ୍ୱଚ୍ଛ ଗ୍ରାମ',
        titleBn: 'নদীর জল চক্র ও পরিচ্ছন্ন গ্রাম',
        titleTe: 'నదుల జల చక్రం & పరిశుభ్ర గ్రామాలు',
        titleMr: 'जलचक्र आणि स्वच्छ गावे',
        titleTa: 'ஆறுகளின் நீர் சுழற்சி & தூய கிராமங்கள்',
        difficulty: 'easy',
        durationMins: 7,
        sizeKb: 25,
        summary: 'Understand evaporation, condensation, rain harvesting, and keeping village ponds clean.',
        summaryHi: 'वाष्पीकरण, वर्षा जल संचयन और गाँव के तालाबों को स्वच्छ रखने के तरीके सीखें।',
        summaryOr: 'ବାଷ୍ପୀଭବନ, ବର୍ଷାଜଳ ସଂରକ୍ଷଣ ଏବଂ ପୋଖରୀ ପରିଷ୍କାର ରଖିବାର ଉପାୟ ଶିଖନ୍ତୁ।',
        voiceScript: 'Heat from the sun turns river water into vapor. High in the sky it cools into clouds and falls back as rain to nourish Indian farms.',
        voiceScriptHi: 'सूरज की गर्मी से पानी भाप बनकर ऊपर जाता है, बादल बनता है और बारिश बनकर लौटता है।',
        voiceScriptOr: 'ସୂର୍ଯ୍ୟ ତାପରେ ଜଳ ବାଷ୍ପ ହୋଇ ଆକାଶକୁ ଯାଏ ଏବଂ ମେଘ ହୋଇ ବର୍ଷା ରୂପରେ ଫେରିଆସେ।',
        visualDiagramType: 'watercycle',
        slides: [
          { title: '1. Evaporation', content: 'Sun heats rivers and ponds into water vapor.', visualHint: 'evaporation' },
          { title: '2. Condensation & Rain', content: 'Vapor cools into clouds and falls as rain.', visualHint: 'rain' }
        ],
        lowBandwidthText: 'WATER CYCLE: Evaporation (Sun heats water) -> Condensation (Clouds form) -> Precipitation (Rain) -> Collection (Rivers/Ponds).',
        xpReward: 20,
        coinReward: 15
      },
      {
        lessonId: 'LES-COMP-BASICS',
        subjectId: 'computer',
        chapter: 'Computer Basics',
        title: 'Inside a Computer: Input, CPU & Output',
        titleHi: 'कंप्यूटर के भाग: इनपुट, सीपीयू और आउटपुट',
        titleOr: 'କମ୍ପ୍ୟୁଟରର ଅଂଶ: ଇନପୁଟ୍, ସିପିୟୁ ଏବଂ ଆଉଟପୁଟ୍',
        difficulty: 'medium',
        durationMins: 7,
        sizeKb: 24,
        summary: 'Learn how keyboard/mic input reaches the CPU brain and displays results on screen.',
        summaryHi: 'कीबोर्ड से लेकर सीपीयू और स्क्रीन तक डेटा कैसे काम करता है, समझें।',
        summaryOr: 'କିବୋର୍ଡରୁ ସିପିୟୁ ଏବଂ ସ୍କ୍ରିନକୁ ତଥ୍ୟ କିପରି ଯାଏ ଶିଖନ୍ତୁ।',
        voiceScript: 'Just like our eyes take in information and our brain thinks, a computer uses Keyboard and Mouse for Input, CPU as the Brain, and Monitor for Output.',
        voiceScriptHi: 'कीबोर्ड और माउस इनपुट हैं, सीपीयू कंप्यूटर का दिमाग है और मॉनिटर आउटपुट दिखाता है।',
        voiceScriptOr: 'କିବୋର୍ଡ ଓ ମାଉସ୍ ଇନପୁଟ୍, ସିପିୟୁ ମସ୍ତିଷ୍କ ଏବଂ ମନିଟର ଆଉଟପୁଟ୍ ଅଟେ।',
        visualDiagramType: 'computer',
        slides: [
          { title: '1. Input Devices', content: 'Keyboard, Mouse, Microphone send instructions in.', visualHint: 'input' },
          { title: '2. CPU (Brain)', content: 'Central Processing Unit calculates and decides.', visualHint: 'cpu' },
          { title: '3. Output Devices', content: 'Monitor, Speaker, Printer show results.', visualHint: 'output' }
        ],
        lowBandwidthText: 'COMPUTER IPO CYCLE: Input (Keyboard/Mouse) -> Process (CPU) -> Output (Monitor/Printer). RAM is temporary memory; Storage keeps files saved.',
        xpReward: 25,
        coinReward: 20
      },
      {
        lessonId: 'LES-GK-INDIA',
        subjectId: 'gk',
        chapter: 'India Heritage',
        title: 'Wonders of India: Taj Mahal, Konark, Hampi & Hirakud',
        titleHi: 'भारत की धरोहर: ताजमहल, कोणार्क, हम्पी और हीराकुद',
        titleOr: 'ଭାରତର ଗୌରବ: ତାଜମହଲ, କୋଣାର୍କ, ହାମ୍ପି ଏବଂ ହୀରାକୁଦ',
        titleBn: 'ভারতের ঐতিহ্য: তাজমহল, কোণার্ক, হাম্পি ও হীরাকুঁদ',
        titleTe: 'భారతదేశ వైభవం: తాజ్ మహల్, కోణార్క్, హంపి & హీరాకుడ్',
        titleMr: 'भारताचा वारसा: ताजमहाल, कोणार्क, हम्पी आणि हिराकुड',
        titleTa: 'இந்தியப் பெருமைகள்: தாஜ்மஹால், கோனார்க், ஹம்பி & ஹிராகுட்',
        difficulty: 'easy',
        durationMins: 6,
        sizeKb: 26,
        summary: 'Explore India’s famous landmarks, great rivers, national symbols, and scientific achievements.',
        summaryHi: 'भारत के प्रसिद्ध स्थलों, नदियों और प्रतीकों के बारे में रोचक तथ्य जानें।',
        summaryOr: 'ଭାରତର ପ୍ରସିଦ୍ଧ ସ୍ଥାନ, ନଦୀ ଏବଂ ପ୍ରତୀକ ବିଷୟରେ ଜାଣନ୍ତୁ।',
        voiceScript: 'India has incredible heritage from the Taj Mahal in Agra and Hampi in Karnataka to the Konark Sun Temple and Hirakud Dam across the Mahanadi river!',
        voiceScriptHi: 'भारत में आगरा के ताजमहल और कर्नाटक के हम्पी से लेकर कोणार्क सूर्य मंदिर और हीराकुद बांध तक अद्भुत धरोहर हैं!',
        voiceScriptOr: 'ଭାରତରେ ତାଜମହଲ ଓ ହାମ୍ପିଠାରୁ ଆରମ୍ଭ କରି କୋଣାର୍କ ସୂର୍ଯ୍ୟ ମନ୍ଦିର ଓ ହୀରାକୁଦ ବନ୍ଧ ପର୍ଯ୍ୟନ୍ତ ଅନେକ ଗୌରବମୟ ସ୍ଥାନ ଅଛି!',
        visualDiagramType: 'india',
        slides: [
          { title: '1. Cultural Landmarks', content: 'Taj Mahal, Hampi, Ellora Caves, and Konark Sun Temple showcase India’s timeless architecture.', visualHint: 'heritage' },
          { title: '2. Rivers & Engineering', content: 'The Ganga, Godavari, Mahanadi, and Kaveri nourish farms, while dams like Hirakud & Bhakra generate clean energy.', visualHint: 'rivers' }
        ],
        lowBandwidthText: 'INDIA GK: Capital = New Delhi. National River = Ganga. Hirakud Dam is on Mahanadi. ISRO HQ = Bengaluru. India has 28 States & 8 Union Territories.',
        xpReward: 20,
        coinReward: 20
      }
    ],

    Videos: [
      {
        videoId: 'VID-01',
        lessonId: 'LES-MATH-FRAC',
        subjectId: 'math',
        title: 'Animated Story: Dividing Village Harvest Using Fractions',
        durationSec: 180,
        lowBandwidthSizeKb: 38,
        storyboard: [
          { timestamp: '0:00', caption: 'Farmer Hari brings 1 giant watermelon from his field.', scene: 'farm' },
          { timestamp: '0:45', caption: 'He cuts it into 4 equal slices: each slice is 1/4.', scene: 'slice' },
          { timestamp: '1:30', caption: 'Sandeep takes 2 slices (2/4 = 1/2)!', scene: 'half' }
        ]
      },
      {
        videoId: 'VID-02',
        lessonId: 'LES-SCI-PHOTO',
        subjectId: 'science',
        title: 'Visual Lab: Inside a Green Leaf Factory',
        durationSec: 210,
        lowBandwidthSizeKb: 44,
        storyboard: [
          { timestamp: '0:00', caption: 'Sun rays hit the green chlorophyll cells.', scene: 'sun' },
          { timestamp: '1:00', caption: 'Roots pump water up the stem like tiny pipes.', scene: 'roots' },
          { timestamp: '2:00', caption: 'Fresh oxygen bubbles out into the village air!', scene: 'oxygen' }
        ]
      }
    ],

    Quizzes: [
      {
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        lessonId: 'LES-MATH-FRAC',
        chapter: 'Fractions',
        title: 'Fractions Mastery Challenge (Adaptive)',
        difficulty: 'adaptive',
        xpReward: 20,
        coinReward: 50,
        createdBy: 'TCH-OD-01'
      },
      {
        quizId: 'QZ-SCI-PHOTO',
        subjectId: 'science',
        lessonId: 'LES-SCI-PHOTO',
        chapter: 'Photosynthesis',
        title: 'Plant Science & Nature Quiz',
        difficulty: 'adaptive',
        xpReward: 20,
        coinReward: 40,
        createdBy: 'TCH-OD-01'
      },
      {
        quizId: 'QZ-ALL-MIX',
        subjectId: 'gk',
        lessonId: 'LES-GK-INDIA',
        chapter: 'India Heritage & Digital Basics',
        title: 'India Smart Explorer Multi-Format Quiz',
        difficulty: 'adaptive',
        xpReward: 25,
        coinReward: 45,
        createdBy: 'TCH-OD-01'
      }
    ],

    Questions: [
      {
        questionId: 'Q1',
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        type: 'mcq',
        difficulty: 'easy',
        prompt: 'A roti is cut into 4 equal pieces. You eat 1 piece. What fraction did you eat?',
        promptHi: 'एक रोटी के 4 बराबर टुकड़े किए गए। आपने 1 टुकड़ा खाया। आपने कितना भिन्न खाया?',
        promptOr: 'ଗୋଟିଏ ରୁଟିକୁ 4 ସମାନ ଭାଗ କରାଗଲା। ତୁମେ 1 ଭାଗ ଖାଇଲ। କେତେ ଭଗ୍ନାଂଶ ଖାଇଲ?',
        options: ['1/2', '1/4', '3/4', '4/1'],
        correctAnswer: '1/4',
        explanation: '1 piece out of 4 equal pieces is 1/4.',
        hint: 'Denominator is total equal pieces (4).'
      },
      {
        questionId: 'Q2',
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        type: 'true_false',
        difficulty: 'easy',
        prompt: 'True or False: 2/4 is equal to 1/2.',
        promptHi: 'सही या गलत: 2/4 और 1/2 बराबर हैं।',
        promptOr: 'ସତ ନା ମିଛ: 2/4 ଏବଂ 1/2 ସମାନ ଅଟେ।',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Dividing numerator and denominator of 2/4 by 2 gives 1/2.',
        hint: '2 pieces out of 4 is half of the whole.'
      },
      {
        questionId: 'Q3',
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        type: 'fill_blank',
        difficulty: 'medium',
        prompt: 'In the fraction 3/5, the denominator is ____.',
        promptHi: 'भिन्न 3/5 में हर (denominator) ____ है।',
        promptOr: '3/5 ଭଗ୍ନାଂଶରେ ହର (denominator) ____ ଅଟେ।',
        correctAnswer: '5',
        explanation: 'The bottom number in a fraction is the denominator (5).',
        hint: 'Look at the bottom number.'
      },
      {
        questionId: 'Q4',
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        type: 'drag_drop',
        difficulty: 'medium',
        prompt: 'Arrange these fractions from SMALLEST to LARGEST:',
        options: ['3/4', '1/4', '1/2'],
        correctOrder: ['1/4', '1/2', '3/4'],
        correctAnswer: ['1/4', '1/2', '3/4'],
        explanation: '1/4 (0.25) < 1/2 (0.50) < 3/4 (0.75).',
        hint: 'Compare parts out of 4: 1/4, 2/4, 3/4.'
      },
      {
        questionId: 'Q5',
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        type: 'image',
        difficulty: 'easy',
        imageSvgType: 'shaded-half',
        prompt: 'Look at the shaded circle diagram. Which fraction represents the colored area?',
        options: ['1/2', '1/3', '1/4', '2/3'],
        correctAnswer: '1/2',
        explanation: 'Half of the circle (2 of 4 quadrants) is shaded, which is 1/2.',
        hint: 'Count shaded parts vs total parts.'
      },
      {
        questionId: 'Q6',
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        type: 'match',
        difficulty: 'hard',
        prompt: 'Match each fraction with its equivalent form:',
        pairs: [
          { left: '2/4', right: '1/2' },
          { left: '2/6', right: '1/3' },
          { left: '6/8', right: '3/4' }
        ],
        correctAnswer: { '2/4': '1/2', '2/6': '1/3', '6/8': '3/4' },
        explanation: 'Simplify each fraction by dividing top and bottom by the common factor.',
        hint: 'Divide numerator and denominator by 2 or 3.'
      },
      {
        questionId: 'Q7',
        quizId: 'QZ-MATH-FRAC',
        subjectId: 'math',
        chapter: 'Fractions',
        type: 'voice',
        difficulty: 'medium',
        prompt: 'Voice Question: What is 1/4 + 2/4? Say or type the fraction (example: 3/4).',
        correctAnswer: '3/4',
        explanation: 'With the same denominator 4, add numerators: 1 + 2 = 3, giving 3/4.',
        hint: 'Add the top numbers, keep 4 at the bottom.'
      },
      {
        questionId: 'Q8',
        quizId: 'QZ-SCI-PHOTO',
        subjectId: 'science',
        chapter: 'Photosynthesis',
        type: 'mcq',
        difficulty: 'easy',
        prompt: 'Which gas do green plants release during photosynthesis that humans breathe?',
        options: ['Oxygen', 'Nitrogen', 'Carbon Monoxide', 'Helium'],
        correctAnswer: 'Oxygen',
        explanation: 'Plants release Oxygen (O2) while making glucose.',
        hint: 'It is essential for human breathing.'
      },
      {
        questionId: 'Q9',
        quizId: 'QZ-SCI-PHOTO',
        subjectId: 'science',
        chapter: 'Photosynthesis',
        type: 'fill_blank',
        difficulty: 'medium',
        prompt: 'The green pigment in leaves that traps sunlight is called ____.',
        correctAnswer: 'chlorophyll',
        explanation: 'Chlorophyll gives leaves their green color and absorbs solar energy.',
        hint: 'Starts with C-h-l-o...'
      },
      {
        questionId: 'Q10',
        quizId: 'QZ-SCI-PHOTO',
        subjectId: 'science',
        chapter: 'Photosynthesis',
        type: 'true_false',
        difficulty: 'easy',
        prompt: 'True or False: Roots absorb water and minerals from the soil.',
        options: ['True', 'False'],
        correctAnswer: 'True',
        explanation: 'Roots anchor the plant and absorb water/minerals.',
        hint: 'Think about why we water soil.'
      },
      {
        questionId: 'Q11',
        quizId: 'QZ-ALL-MIX',
        subjectId: 'gk',
        chapter: 'Odisha Heritage',
        type: 'mcq',
        difficulty: 'easy',
        prompt: 'Which dam in Odisha is built across the Mahanadi River?',
        options: ['Hirakud Dam', 'Bhakra Dam', 'Tehri Dam', 'Mettur Dam'],
        correctAnswer: 'Hirakud Dam',
        explanation: 'Hirakud Dam near Sambalpur is built on the Mahanadi River.',
        hint: 'Located near Sambalpur.'
      },
      {
        questionId: 'Q12',
        quizId: 'QZ-ALL-MIX',
        subjectId: 'computer',
        chapter: 'Computer Basics',
        type: 'match',
        difficulty: 'medium',
        prompt: 'Match each computer part to its role:',
        pairs: [
          { left: 'Keyboard', right: 'Input' },
          { left: 'CPU', right: 'Processing' },
          { left: 'Monitor', right: 'Output' }
        ],
        correctAnswer: { Keyboard: 'Input', CPU: 'Processing', Monitor: 'Output' },
        explanation: 'Input sends data, CPU processes it, Output displays it.',
        hint: 'IPO = Input, Process, Output.'
      }
    ],

    Badges: [
      { badgeId: 'bdg-math-master', name: 'Math Master', description: 'Score 80%+ on 3 Math activities', icon: 'Calculator', criteriaType: 'xp', threshold: 500, color: 'amber' },
      { badgeId: 'bdg-science-hero', name: 'Science Hero', description: 'Complete Photosynthesis & Science Challenges', icon: 'FlaskConical', criteriaType: 'science', threshold: 2, color: 'emerald' },
      { badgeId: 'bdg-quiz-champ', name: 'Quiz Champion', description: 'Get a 100% Perfect Score on any quiz', icon: 'Trophy', criteriaType: 'perfect_quiz', threshold: 1, color: 'yellow' },
      { badgeId: 'bdg-fast-learner', name: 'Fast Learner', description: 'Answer quiz questions under 8s average', icon: 'Zap', criteriaType: 'speed', threshold: 1, color: 'blue' },
      { badgeId: 'bdg-reading-star', name: 'Reading Star', description: 'Finish 2 Story-Based Adventures', icon: 'BookOpen', criteriaType: 'story', threshold: 2, color: 'purple' },
      { badgeId: 'bdg-attendance', name: 'Perfect Attendance', description: 'Maintain a 7+ Day Learning Streak', icon: 'Flame', criteriaType: 'streak', threshold: 7, color: 'rose' },
      { badgeId: 'bdg-coding-ninja', name: 'Coding Ninja', description: 'Master Computer & Logic Puzzles', icon: 'Cpu', criteriaType: 'computer', threshold: 1, color: 'indigo' }
    ],

    Rewards: [
      { rewardId: 'avatar-explorer', name: 'Rural Scholar', category: 'avatar', costCoins: 0, previewIcon: '🧭', description: 'Default Rural Scholar Avatar' },
      { rewardId: 'avatar-scientist', name: 'ISRO Junior Scientist', category: 'avatar', costCoins: 150, previewIcon: '👩‍🚀', description: 'Space & Science Hero Avatar' },
      { rewardId: 'avatar-coder', name: 'Bharat Cyber Ninja', category: 'avatar', costCoins: 200, previewIcon: '🥷', description: 'Computer Wizard Avatar' },
      { rewardId: 'avatar-royal', name: 'National Scholar Crown', category: 'avatar', costCoins: 350, previewIcon: '👑', description: 'Golden Crown Scholar Avatar' },
      { rewardId: 'theme-konark', name: 'Sunrise Heritage Theme', category: 'theme', costCoins: 0, previewIcon: '🌅', description: 'Warm Terracotta & Amber Glow' },
      { rewardId: 'theme-chilika', name: 'Coastal Breeze Theme', category: 'theme', costCoins: 120, previewIcon: '🌊', description: 'Calm Teal & Sky Gradient' },
      { rewardId: 'theme-similipal', name: 'Himalayan Forest Theme', category: 'theme', costCoins: 180, previewIcon: '🌿', description: 'Lush Emerald Green Theme' },
      { rewardId: 'char-kalia', name: 'Kalia the Wise Owl', category: 'character', costCoins: 0, previewIcon: '🦉', description: 'Your friendly study buddy' },
      { rewardId: 'char-tara', name: 'Tara the River Dolphin', category: 'character', costCoins: 140, previewIcon: '🐬', description: 'Ganga & River Dolphin buddy' },
      { rewardId: 'cert-gold-frame', name: 'Gold Seal Certificate Frame', category: 'certificate', costCoins: 250, previewIcon: '📜', description: 'Unlocks gold border on PDF Certificates' }
    ],

    Leaderboard: [
      { studentId: 'STU-OD-102', name: 'Ananya Sahoo', village: 'Pipili', schoolId: 'SCH-PURI-01', schoolName: 'Govt. Nodal Rural High School, Pipili', district: 'Puri', state: 'Odisha', xpWeekly: 420, xpMonthly: 1120, xpOverall: 1480, level: 9, avatar: '👩‍🚀' },
      { studentId: 'STU-OD-101', name: 'Sandeep Mohanty', village: 'Pipili', schoolId: 'SCH-PURI-01', schoolName: 'Govt. Nodal Rural High School, Pipili', district: 'Puri', state: 'Odisha', xpWeekly: 365, xpMonthly: 940, xpOverall: 1200, level: 8, avatar: '🧭' },
      { studentId: 'STU-OD-104', name: 'Priya Deshmukh', village: 'Baramati', schoolId: 'SCH-CTC-01', schoolName: 'Pragati Rural Vidyapitha, Baramati', district: 'Pune', state: 'Maharashtra', xpWeekly: 350, xpMonthly: 890, xpOverall: 1150, level: 7, avatar: '🦉' },
      { studentId: 'STU-OD-103', name: 'Bikash Kumar', village: 'Danapur', schoolId: 'SCH-KOR-01', schoolName: 'Adarsha Gram Vidyalaya, Danapur', district: 'Patna', state: 'Bihar', xpWeekly: 210, xpMonthly: 610, xpOverall: 890, level: 6, avatar: '🥷' },
      { studentId: 'STU-OD-105', name: 'Rohan Behera', village: 'Pipili', schoolId: 'SCH-PURI-01', schoolName: 'Govt. Nodal Rural High School, Pipili', district: 'Puri', state: 'Odisha', xpWeekly: 190, xpMonthly: 540, xpOverall: 760, level: 5, avatar: '🧭' }
    ],

    Attendance: [
      { attendanceId: 'ATT-01', sessionCode: 'PIPILI-6A-TODAY', schoolId: 'SCH-PURI-01', classId: 'CLS-6A', teacherId: 'TCH-OD-01', studentId: 'STU-OD-101', studentName: 'Sandeep Mohanty', method: 'qr', date: today, status: 'present' },
      { attendanceId: 'ATT-02', sessionCode: 'PIPILI-6A-TODAY', schoolId: 'SCH-PURI-01', classId: 'CLS-6A', teacherId: 'TCH-OD-01', studentId: 'STU-OD-102', studentName: 'Ananya Sahoo', method: 'qr', date: today, status: 'present' }
    ],

    Homework: [
      {
        homeworkId: 'HW-01',
        classId: 'CLS-6A',
        teacherId: 'TCH-OD-01',
        subjectId: 'math',
        title: 'Fractions in Daily Life (5 Real Examples)',
        description: 'Write 5 examples of fractions you see at home or farm (e.g., 1/2 glass of milk, 1/4 roti) and add 1/4 + 2/4.',
        deadline: '2026-12-05',
        maxMarks: 20,
        submissions: [
          {
            studentId: 'STU-OD-102',
            studentName: 'Ananya Sahoo',
            answerText: '1) Half glass milk = 1/2. 2) Quarter kg sugar = 1/4. Sum 1/4 + 2/4 = 3/4.',
            submittedAt: today,
            marks: 19,
            feedback: 'Excellent real-life examples, Ananya!',
            status: 'graded'
          }
        ]
      },
      {
        homeworkId: 'HW-02',
        classId: 'CLS-6A',
        teacherId: 'TCH-OD-01',
        subjectId: 'science',
        title: 'Photosynthesis Observation Log',
        description: 'Observe a tulsi or paddy leaf in your courtyard and list the 3 things it needs to prepare food.',
        deadline: '2026-12-07',
        maxMarks: 15,
        submissions: []
      }
    ],

    Progress: [
      { progressId: 'PRG-01', studentId: 'STU-OD-101', subjectId: 'math', chapter: 'Fractions', quizId: 'QZ-MATH-FRAC', activityType: 'quiz', score: 2, maxScore: 5, accuracy: 40, avgResponseSec: 18, mistakes: ['1/4 + 2/4', 'Fraction simplification'], completedAt: new Date(Date.now() - 86400000 * 2).toISOString(), syncedFromOffline: false },
      { progressId: 'PRG-02', studentId: 'STU-OD-101', subjectId: 'science', chapter: 'Photosynthesis', quizId: 'QZ-SCI-PHOTO', activityType: 'quiz', score: 5, maxScore: 5, accuracy: 100, avgResponseSec: 7, mistakes: [], completedAt: new Date(Date.now() - 86400000).toISOString(), syncedFromOffline: false },
      { progressId: 'PRG-03', studentId: 'STU-OD-101', subjectId: 'english', chapter: 'Vocabulary & Grammar', lessonId: 'LES-ENG-VOCAB', activityType: 'story', score: 10, maxScore: 10, accuracy: 100, avgResponseSec: 6, mistakes: [], completedAt: new Date(Date.now() - 3600000 * 4).toISOString(), syncedFromOffline: true },
      { progressId: 'PRG-04', studentId: 'STU-OD-101', subjectId: 'math', chapter: 'Addition & Subtraction', lessonId: 'LES-MATH-ADD', activityType: 'game', score: 9, maxScore: 10, accuracy: 90, avgResponseSec: 5, mistakes: [], completedAt: new Date(Date.now() - 3600000 * 12).toISOString(), syncedFromOffline: false },
      { progressId: 'PRG-05', studentId: 'STU-OD-103', subjectId: 'math', chapter: 'Fractions', quizId: 'QZ-MATH-FRAC', activityType: 'quiz', score: 1, maxScore: 5, accuracy: 20, avgResponseSec: 22, mistakes: ['Denominator meaning', 'Equivalent fractions'], completedAt: new Date(Date.now() - 86400000 * 3).toISOString(), syncedFromOffline: false }
    ],

    Coins: [
      { txId: 'CN-01', studentId: 'STU-OD-101', amount: 50, type: 'earn', reason: 'Perfect Score in Science Quiz', createdAt: new Date(Date.now() - 86400000).toISOString() },
      { txId: 'CN-02', studentId: 'STU-OD-101', amount: 20, type: 'earn', reason: 'English Story Adventure Completed', createdAt: new Date(Date.now() - 3600000 * 4).toISOString() }
    ],

    XP: [
      { txId: 'XP-01', studentId: 'STU-OD-101', amount: 100, reason: '5-Day Learning Streak Bonus', createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
      { txId: 'XP-02', studentId: 'STU-OD-101', amount: 20, reason: 'Completed Science Quiz', createdAt: new Date(Date.now() - 86400000).toISOString() }
    ],

    Achievements: [
      { achievementId: 'ACH-01', studentId: 'STU-OD-101', studentName: 'Sandeep Mohanty', village: 'Pipili', title: '12-Day Streak Legend!', description: 'Completed 12 consecutive days of offline & online study.', cheers: 14, createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
      { achievementId: 'ACH-02', studentId: 'STU-OD-102', studentName: 'Ananya Sahoo', village: 'Pipili', title: 'Topped Puri District Science Quiz!', description: 'Scored 100% in Photosynthesis challenge in 32 seconds.', cheers: 21, createdAt: new Date(Date.now() - 3600000 * 9).toISOString() },
      { achievementId: 'ACH-03', studentId: 'STU-OD-103', studentName: 'Bikash Naik', village: 'Jeypore', title: 'Unlocked Coding Ninja Badge', description: 'Completed Computer IPO Logic Puzzle without hints.', cheers: 9, createdAt: new Date(Date.now() - 86400000).toISOString() }
    ],

    Certificates: [
      {
        certificateId: 'CERT-OD-2026-001',
        verificationCode: 'INDIA-VQ-88421',
        studentId: 'STU-OD-101',
        studentName: 'Sandeep Mohanty',
        schoolName: 'Govt. Nodal Rural High School, Pipili',
        district: 'Puri',
        courseTitle: 'Foundational Science & Environmental Studies (Class 6)',
        scorePercent: 92,
        issuedDate: today
      }
    ],

    Notifications: [
      { notificationId: 'NOT-01', targetRole: 'student', userId: 'USR-STU-101', category: 'challenge', title: 'Daily Challenge Active!', message: 'Solve 10 Maths Questions today to win 100 Coins + 50 XP.', read: false, createdAt: new Date().toISOString() },
      { notificationId: 'NOT-02', targetRole: 'student', userId: 'USR-STU-101', category: 'homework', title: 'New Homework Assigned', message: 'Meera Ma’am posted "Fractions in Daily Life (5 Real Examples)".', read: false, createdAt: new Date().toISOString() },
      { notificationId: 'NOT-03', targetRole: 'student', userId: 'USR-STU-101', category: 'achievement', title: 'AI Tutor Tip', message: 'You are 1 lesson away from mastering Fractions! Try Easy Practice next.', read: false, createdAt: new Date().toISOString() },
      { notificationId: 'NOT-04', targetRole: 'parent', userId: 'USR-PAR-01', category: 'reminder', title: 'Weekly Parent Summary Ready', message: 'Sandeep maintained a 12-day learning streak with 92% Science accuracy.', read: false, createdAt: new Date().toISOString() }
    ]
  };
}
