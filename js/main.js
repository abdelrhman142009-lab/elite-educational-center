/**
 * ELITE EDUCATIONAL CENTER - MAIN DATA MODULE
 * Contains mock data for subjects, videos, exams, and utility functions
 */

// ============================================================================
// SUBJECTS & COURSES DATA
// ============================================================================

const SUBJECTS = [
    {
        id: 1,
        name: 'Mathematics',
        description: 'Complete mathematics curriculum covering algebra, geometry, and calculus',
        educationLevel: 'Secondary',
        grade: '10',
        teacher: 'Fatima Teacher',
        icon: '📐',
        price: 99,
        videoCount: 24,
        examCount: 4,
        students: 45
    },
    {
        id: 2,
        name: 'English Language',
        description: 'English literature, grammar, and communication skills',
        educationLevel: 'Secondary',
        grade: '10',
        teacher: 'John Teacher',
        icon: '📚',
        price: 79,
        videoCount: 20,
        examCount: 3,
        students: 52
    },
    {
        id: 3,
        name: 'Science',
        description: 'Physics, Chemistry, and Biology for secondary students',
        educationLevel: 'Secondary',
        grade: '10',
        teacher: 'Fatima Teacher',
        icon: '🔬',
        price: 129,
        videoCount: 32,
        examCount: 5,
        students: 38
    },
    {
        id: 4,
        name: 'History',
        description: 'Modern and ancient history with cultural insights',
        educationLevel: 'Preparatory',
        grade: '8',
        teacher: 'Sara Teacher',
        icon: '📜',
        price: 69,
        videoCount: 18,
        examCount: 3,
        students: 30
    },
    {
        id: 5,
        name: 'Arabic Language',
        description: 'Arabic grammar, literature, and composition',
        educationLevel: 'Secondary',
        grade: '10',
        teacher: 'Ahmed Teacher',
        icon: '✍️',
        price: 89,
        videoCount: 22,
        examCount: 4,
        students: 48
    },
    {
        id: 6,
        name: 'Computer Science',
        description: 'Programming fundamentals and computer applications',
        educationLevel: 'Secondary',
        grade: '11',
        teacher: 'Ali Teacher',
        icon: '💻',
        price: 149,
        videoCount: 28,
        examCount: 4,
        students: 36
    },
    {
        id: 7,
        name: 'Biology',
        description: 'Life sciences and human anatomy',
        educationLevel: 'Secondary',
        grade: '11',
        teacher: 'Maryam Teacher',
        icon: '🧬',
        price: 119,
        videoCount: 26,
        examCount: 4,
        students: 40
    },
    {
        id: 8,
        name: 'Physics',
        description: 'Mechanics, electricity, and modern physics',
        educationLevel: 'Secondary',
        grade: '11',
        teacher: 'Dr. Hassan',
        icon: '⚛️',
        price: 139,
        videoCount: 30,
        examCount: 5,
        students: 35
    }
];

// ============================================================================
// VIDEOS DATA
// ============================================================================

const VIDEOS = {
    1: [ // Mathematics videos
        { id: 1, subjectId: 1, title: 'Introduction to Algebra', duration: '15:32', videoUrl: 'https://www.youtube.com/embed/NybHckSEQBI', viewCount: 1205 },
        { id: 2, subjectId: 1, title: 'Quadratic Equations', duration: '22:15', videoUrl: 'https://www.youtube.com/embed/EWxcqKUXcJc', viewCount: 987 },
        { id: 3, subjectId: 1, title: 'Functions and Graphs', duration: '18:45', videoUrl: 'https://www.youtube.com/embed/AuA2EQwySUQ', viewCount: 856 },
        { id: 4, subjectId: 1, title: 'Trigonometry Basics', duration: '25:10', videoUrl: 'https://www.youtube.com/embed/0_fMcP_5-Q0', viewCount: 743 }
    ],
    2: [ // English videos
        { id: 5, subjectId: 2, title: 'English Grammar Fundamentals', duration: '20:00', videoUrl: 'https://www.youtube.com/embed/Ft8B5XU3GNw', viewCount: 1456 },
        { id: 6, subjectId: 2, title: 'Writing Essays', duration: '19:30', videoUrl: 'https://www.youtube.com/embed/N1rwAaKVMFA', viewCount: 891 },
        { id: 7, subjectId: 2, title: 'Literature Analysis', duration: '23:15', videoUrl: 'https://www.youtube.com/embed/1PWxWwEJMHA', viewCount: 654 },
        { id: 8, subjectId: 2, title: 'Public Speaking Tips', duration: '17:45', videoUrl: 'https://www.youtube.com/embed/Ks-_Mh1QhMc', viewCount: 1123 }
    ],
    3: [ // Science videos
        { id: 9, subjectId: 3, title: 'Motion and Forces', duration: '24:20', videoUrl: 'https://www.youtube.com/embed/9l6zqooYgKw', viewCount: 1034 },
        { id: 10, subjectId: 3, title: 'Atomic Structure', duration: '21:10', videoUrl: 'https://www.youtube.com/embed/FiKrAo-HN-8', viewCount: 876 },
        { id: 11, subjectId: 3, title: 'Organic Chemistry', duration: '26:45', videoUrl: 'https://www.youtube.com/embed/3nBuXKHy2Oc', viewCount: 712 },
        { id: 12, subjectId: 3, title: 'Cell Biology', duration: '20:30', videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8', viewCount: 945 }
    ],
    4: [ // History videos
        { id: 13, subjectId: 4, title: 'Ancient Civilizations', duration: '28:00', videoUrl: 'https://www.youtube.com/embed/G9wdDY35yj8', viewCount: 567 },
        { id: 14, subjectId: 4, title: 'Medieval Period', duration: '25:30', videoUrl: 'https://www.youtube.com/embed/G0q28g3dQDQ', viewCount: 423 },
        { id: 15, subjectId: 4, title: 'Modern History', duration: '22:15', videoUrl: 'https://www.youtube.com/embed/Kv9M7dEeH5E', viewCount: 789 }
    ],
    5: [ // Arabic videos
        { id: 16, subjectId: 5, title: 'Arabic Grammar Rules', duration: '19:00', videoUrl: 'https://www.youtube.com/embed/xTddqKkCF1w', viewCount: 643 },
        { id: 17, subjectId: 5, title: 'Arabic Poetry', duration: '23:45', videoUrl: 'https://www.youtube.com/embed/5oDy9dqMy4M', viewCount: 534 },
        { id: 18, subjectId: 5, title: 'Arabic Composition', duration: '21:30', videoUrl: 'https://www.youtube.com/embed/2OL0hZ_HfHI', viewCount: 456 }
    ],
    6: [ // Computer Science videos
        { id: 19, subjectId: 6, title: 'Introduction to Programming', duration: '27:00', videoUrl: 'https://www.youtube.com/embed/QJHd3AMJ88I', viewCount: 2134 },
        { id: 20, subjectId: 6, title: 'Data Structures', duration: '29:15', videoUrl: 'https://www.youtube.com/embed/Ky9KTd9VU6c', viewCount: 1876 },
        { id: 21, subjectId: 6, title: 'Web Development Basics', duration: '25:30', videoUrl: 'https://www.youtube.com/embed/qNifU_aQRio', viewCount: 1654 },
        { id: 22, subjectId: 6, title: 'Databases and SQL', duration: '31:00', videoUrl: 'https://www.youtube.com/embed/HXV3zeQKqGY', viewCount: 1234 }
    ],
    7: [ // Biology videos
        { id: 23, subjectId: 7, title: 'Cell Structure and Function', duration: '20:45', videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8', viewCount: 1567 },
        { id: 24, subjectId: 7, title: 'Photosynthesis', duration: '18:30', videoUrl: 'https://www.youtube.com/embed/3nBuXKHy2Oc', viewCount: 987 },
        { id: 25, subjectId: 7, title: 'Human Anatomy', duration: '24:15', videoUrl: 'https://www.youtube.com/embed/8D6sTfXKBRc', viewCount: 1456 },
        { id: 26, subjectId: 7, title: 'Genetics and Evolution', duration: '22:00', videoUrl: 'https://www.youtube.com/embed/LJ1hmuqZc60', viewCount: 876 }
    ],
    8: [ // Physics videos
        { id: 27, subjectId: 8, title: 'Mechanics Fundamentals', duration: '26:30', videoUrl: 'https://www.youtube.com/embed/XEdYQ40g9Cc', viewCount: 1345 },
        { id: 28, subjectId: 8, title: 'Electricity and Magnetism', duration: '28:45', videoUrl: 'https://www.youtube.com/embed/qixo_I29fWQ', viewCount: 987 },
        { id: 29, subjectId: 8, title: 'Wave and Sound', duration: '24:00', videoUrl: 'https://www.youtube.com/embed/qYY-xNKTq2M', viewCount: 654 },
        { id: 30, subjectId: 8, title: 'Quantum Mechanics', duration: '32:15', videoUrl: 'https://www.youtube.com/embed/MzRCDLCdv1o', viewCount: 543 }
    ]
};

// ============================================================================
// EXAMS DATA
// ============================================================================

const EXAMS = {
    1: { // Mathematics Exam
        id: 1,
        subjectId: 1,
        title: 'Mathematics Final Exam',
        description: 'Comprehensive exam covering all topics',
        duration: 120,
        totalQuestions: 10,
        passingScore: 60,
        questions: [
            {
                id: 1,
                question: 'What is the value of x in the equation: 2x + 5 = 13?',
                options: ['3', '4', '5', '6'],
                correctAnswer: 1,
                explanation: 'Subtract 5 from both sides: 2x = 8, then divide by 2: x = 4'
            },
            {
                id: 2,
                question: 'Which of the following is a prime number?',
                options: ['4', '9', '15', '17'],
                correctAnswer: 3,
                explanation: '17 is only divisible by 1 and itself'
            },
            {
                id: 3,
                question: 'What is the derivative of f(x) = 3x²?',
                options: ['3x', '6x', '3x³', '6x²'],
                correctAnswer: 1,
                explanation: 'Using the power rule: d/dx(x^n) = n·x^(n-1)'
            },
            {
                id: 4,
                question: 'Find the area of a circle with radius 5 cm',
                options: ['25π cm²', '50π cm²', '10π cm²', '100π cm²'],
                correctAnswer: 0,
                explanation: 'Area = πr² = π(5)² = 25π cm²'
            },
            {
                id: 5,
                question: 'What is the sum of angles in a triangle?',
                options: ['90°', '180°', '270°', '360°'],
                correctAnswer: 1,
                explanation: 'The sum of all interior angles in any triangle is always 180°'
            },
            {
                id: 6,
                question: 'Solve: 3x - 7 = 2x + 4',
                options: ['x = 11', 'x = -11', 'x = 1', 'x = -1'],
                correctAnswer: 0,
                explanation: '3x - 2x = 4 + 7, therefore x = 11'
            },
            {
                id: 7,
                question: 'What is 15% of 200?',
                options: ['20', '25', '30', '35'],
                correctAnswer: 2,
                explanation: '15% × 200 = 0.15 × 200 = 30'
            },
            {
                id: 8,
                question: 'Find the slope of the line passing through (2,3) and (4,7)',
                options: ['1', '2', '3', '4'],
                correctAnswer: 1,
                explanation: 'Slope = (7-3)/(4-2) = 4/2 = 2'
            },
            {
                id: 9,
                question: 'What is √144?',
                options: ['10', '11', '12', '13'],
                correctAnswer: 2,
                explanation: '12 × 12 = 144'
            },
            {
                id: 10,
                question: 'Which is the largest number?',
                options: ['0.5', '1/3', '2/5', '3/4'],
                correctAnswer: 3,
                explanation: '3/4 = 0.75 which is larger than 0.5, 0.333..., and 0.4'
            }
        ]
    },
    2: { // English Exam
        id: 2,
        subjectId: 2,
        title: 'English Language Exam',
        description: 'Test your English grammar and literature knowledge',
        duration: 90,
        totalQuestions: 8,
        passingScore: 60,
        questions: [
            {
                id: 1,
                question: 'Which sentence is grammatically correct?',
                options: [
                    'She don\'t like apples',
                    'She does not like apples',
                    'She do not like apples',
                    'She doesn\'t likes apples'
                ],
                correctAnswer: 1,
                explanation: 'The correct form uses "does not" with third person singular'
            },
            {
                id: 2,
                question: 'What is the main theme of Romeo and Juliet?',
                options: [
                    'Revenge and vengeance',
                    'Star-crossed lovers and the conflict between families',
                    'Political power and ambition',
                    'Death and dying'
                ],
                correctAnswer: 1,
                explanation: 'The play focuses on young lovers from rival families'
            },
            {
                id: 3,
                question: 'Choose the correct verb form: "If I _____ him, I would tell him"',
                options: ['see', 'saw', 'have seen', 'will see'],
                correctAnswer: 1,
                explanation: 'In conditional sentences, past tense is used in the if-clause'
            },
            {
                id: 4,
                question: 'What does "eloquent" mean?',
                options: [
                    'Angry and frustrated',
                    'Fluent and persuasive in speech or writing',
                    'Confused and uncertain',
                    'Bold and courageous'
                ],
                correctAnswer: 1,
                explanation: 'Eloquent means expressing ideas fluently and persuasively'
            },
            {
                id: 5,
                question: 'Which word is a synonym for "diligent"?',
                options: ['lazy', 'careful', 'intelligent', 'brave'],
                correctAnswer: 1,
                explanation: 'Diligent means careful and thorough in work'
            },
            {
                id: 6,
                question: 'Who wrote "Hamlet"?',
                options: ['Jane Austen', 'William Shakespeare', 'Charles Dickens', 'Mark Twain'],
                correctAnswer: 1,
                explanation: 'William Shakespeare is the author of Hamlet'
            },
            {
                id: 7,
                question: 'What is the correct spelling?',
                options: ['recieve', 'recieve', 'receive', 'recieve'],
                correctAnswer: 2,
                explanation: 'Receive is spelled with "ei" not "ie"'
            },
            {
                id: 8,
                question: 'Which sentence uses the active voice?',
                options: [
                    'The book was read by Sarah',
                    'Sarah read the book',
                    'The book is being read',
                    'The book has been read'
                ],
                correctAnswer: 1,
                explanation: 'Active voice has the subject performing the action'
            }
        ]
    },
    3: { // Science Exam
        id: 3,
        subjectId: 3,
        title: 'Science Exam',
        description: 'Physics, Chemistry, and Biology questions',
        duration: 120,
        totalQuestions: 8,
        passingScore: 60,
        questions: [
            {
                id: 1,
                question: 'What is the SI unit of force?',
                options: ['Kilogram', 'Newton', 'Pascal', 'Joule'],
                correctAnswer: 1,
                explanation: 'Newton (N) is the SI unit of force'
            },
            {
                id: 2,
                question: 'How many protons are in a carbon atom?',
                options: ['6', '8', '12', '14'],
                correctAnswer: 0,
                explanation: 'Carbon has atomic number 6, meaning 6 protons'
            },
            {
                id: 3,
                question: 'What is the powerhouse of the cell?',
                options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Chloroplast'],
                correctAnswer: 2,
                explanation: 'Mitochondria produce energy (ATP) for the cell'
            },
            {
                id: 4,
                question: 'What is the speed of light in vacuum?',
                options: ['300,000 m/s', '3,000,000 m/s', '300,000,000 m/s', '30,000,000 m/s'],
                correctAnswer: 2,
                explanation: 'The speed of light is approximately 3 × 10⁸ m/s'
            },
            {
                id: 5,
                question: 'Which organ is responsible for oxygen exchange?',
                options: ['Heart', 'Lungs', 'Liver', 'Pancreas'],
                correctAnswer: 1,
                explanation: 'Lungs perform gas exchange between air and blood'
            },
            {
                id: 6,
                question: 'What is the formula for calculating velocity?',
                options: ['v = a/t', 'v = d/t', 'v = f×λ', 'v = √(a²+b²)'],
                correctAnswer: 1,
                explanation: 'Velocity = distance / time'
            },
            {
                id: 7,
                question: 'What is the pH of a neutral solution?',
                options: ['0', '7', '14', '10'],
                correctAnswer: 1,
                explanation: 'A pH of 7 is neutral (neither acidic nor basic)'
            },
            {
                id: 8,
                question: 'What does photosynthesis produce?',
                options: ['Carbon dioxide and water', 'Glucose and oxygen', 'Oxygen and carbon dioxide', 'Water and glucose'],
                correctAnswer: 1,
                explanation: 'Photosynthesis produces glucose (food) and oxygen'
            }
        ]
    },
    4: { // History Exam
        id: 4,
        subjectId: 4,
        title: 'History Exam',
        description: 'Questions about ancient and modern history',
        duration: 90,
        totalQuestions: 8,
        passingScore: 60,
        questions: [
            {
                id: 1,
                question: 'In which year did World War II end?',
                options: ['1943', '1944', '1945', '1946'],
                correctAnswer: 2,
                explanation: 'World War II ended on September 2, 1945'
            },
            {
                id: 2,
                question: 'Who was the first President of the United States?',
                options: ['Thomas Jefferson', 'George Washington', 'John Adams', 'Benjamin Franklin'],
                correctAnswer: 1,
                explanation: 'George Washington served as the first U.S. President from 1789-1797'
            },
            {
                id: 3,
                question: 'Which ancient wonder is still standing today?',
                options: ['Hanging Gardens', 'Great Pyramid of Giza', 'Colossus of Rhodes', 'Statue of Zeus'],
                correctAnswer: 1,
                explanation: 'The Great Pyramid of Giza is the only surviving ancient wonder'
            },
            {
                id: 4,
                question: 'In what year did the Titanic sink?',
                options: ['1910', '1911', '1912', '1913'],
                correctAnswer: 2,
                explanation: 'The Titanic sank on April 15, 1912'
            },
            {
                id: 5,
                question: 'Which empire built the Great Wall of China?',
                options: ['Han Dynasty', 'Ming Dynasty', 'Qin Dynasty', 'Tang Dynasty'],
                correctAnswer: 1,
                explanation: 'The Ming Dynasty built most of the Great Wall we see today'
            },
            {
                id: 6,
                question: 'When did the Renaissance begin?',
                options: ['13th century', '14th century', '15th century', '16th century'],
                correctAnswer: 1,
                explanation: 'The Renaissance began in Italy during the 14th century'
            },
            {
                id: 7,
                question: 'Who wrote the Declaration of Independence?',
                options: ['George Washington', 'Thomas Jefferson', 'Benjamin Franklin', 'John Hancock'],
                correctAnswer: 1,
                explanation: 'Thomas Jefferson was the primary author'
            },
            {
                id: 8,
                question: 'What was the main cause of World War I?',
                options: ['Economic depression', 'Assassination of Archduke Franz Ferdinand', 'Colonial conflicts', 'Religious disputes'],
                correctAnswer: 1,
                explanation: 'The assassination triggered the alliance system, starting the war'
            }
        ]
    }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Get subject by ID
 */
function getSubjectById(id) {
    return SUBJECTS.find(s => s.id === parseInt(id));
}

/**
 * Get all subjects for an education level
 */
function getSubjectsByLevel(level) {
    return SUBJECTS.filter(s => s.educationLevel === level);
}

/**
 * Get videos for a subject
 */
function getSubjectVideos(subjectId) {
    return VIDEOS[subjectId] || [];
}

/**
 * Get video by ID
 */
function getVideoById(videoId) {
    for (let subjectId in VIDEOS) {
        const video = VIDEOS[subjectId].find(v => v.id === parseInt(videoId));
        if (video) return video;
    }
    return null;
}

/**
 * Get exam for subject
 */
function getExamBySubject(subjectId) {
    return EXAMS[subjectId] || null;
}

/**
 * Calculate exam score
 */
function calculateExamScore(exam, answers) {
    let correctCount = 0;
    const results = [];

    exam.questions.forEach((question, index) => {
        const userAnswerIndex = parseInt(answers[question.id]);
        const userAnswer = !isNaN(userAnswerIndex) && question.options[userAnswerIndex] 
            ? question.options[userAnswerIndex] 
            : null;
        const isCorrect = userAnswerIndex === question.correctAnswer;
        
        if (isCorrect) correctCount++;

        results.push({
            questionId: question.id,
            question: question.question,
            userAnswer: userAnswer,
            correctAnswer: question.options[question.correctAnswer],
            isCorrect: isCorrect,
            explanation: question.explanation
        });
    });

    const percentage = Math.round((correctCount / exam.questions.length) * 100);
    const passed = percentage >= exam.passingScore;

    return {
        score: correctCount,
        totalQuestions: exam.questions.length,
        percentage: percentage,
        passed: passed,
        results: results
    };
}

/**
 * Save exam result to localStorage
 */
function saveExamResult(subjectId, result) {
    const key = `exam_result_${subjectId}`;
    localStorage.setItem(key, JSON.stringify({
        ...result,
        date: new Date().toISOString(),
        userId: auth.getCurrentUser().id
    }));
}

/**
 * Get exam result
 */
function getExamResult(subjectId) {
    const key = `exam_result_${subjectId}`;
    const result = localStorage.getItem(key);
    return result ? JSON.parse(result) : null;
}

/**
 * Format time from seconds to HH:MM:SS
 */
function formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Format date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

/**
 * Format time to HH:MM
 */
function formatDuration(minuteString) {
    return minuteString;
}

/**
 * Mark video as completed
 */
function markVideoCompleted(videoId, subjectId) {
    const user = auth.getCurrentUser();
    if (!user) return;

    const key = `completed_videos_${user.id}`;
    const completed = JSON.parse(localStorage.getItem(key)) || [];

    if (!completed.find(v => v.videoId === videoId)) {
        completed.push({
            videoId: videoId,
            subjectId: subjectId,
            completedAt: new Date().toISOString()
        });
        localStorage.setItem(key, JSON.stringify(completed));
    }
}

/**
 * Check if video is completed
 */
function isVideoCompleted(videoId) {
    const user = auth.getCurrentUser();
    if (!user) return false;

    const key = `completed_videos_${user.id}`;
    const completed = JSON.parse(localStorage.getItem(key)) || [];
    return completed.some(v => v.videoId === videoId);
}

/**
 * Get completed videos count for subject
 */
function getCompletedVideosCount(subjectId) {
    const user = auth.getCurrentUser();
    if (!user) return 0;

    const key = `completed_videos_${user.id}`;
    const completed = JSON.parse(localStorage.getItem(key)) || [];
    return completed.filter(v => v.subjectId === subjectId).length;
}

/**
 * Get video completion percentage for subject
 */
function getVideoCompletionPercentage(subjectId) {
    const videos = getSubjectVideos(subjectId);
    if (videos.length === 0) return 0;

    const completed = getCompletedVideosCount(subjectId);
    return Math.round((completed / videos.length) * 100);
}

/**
 * Get all exam attempts
 */
function getAllExamAttempts(subjectId) {
    const user = auth.getCurrentUser();
    if (!user) return [];

    const key = `exam_attempts_${subjectId}_${user.id}`;
    return JSON.parse(localStorage.getItem(key)) || [];
}

/**
 * Save exam attempt
 */
function saveExamAttempt(subjectId, result) {
    const user = auth.getCurrentUser();
    if (!user) return;

    const key = `exam_attempts_${subjectId}_${user.id}`;
    const attempts = JSON.parse(localStorage.getItem(key)) || [];
    
    attempts.push({
        ...result,
        attemptNumber: attempts.length + 1,
        date: new Date().toISOString(),
        userId: user.id
    });
    
    localStorage.setItem(key, JSON.stringify(attempts));
}

/**
 * Get best exam score
 */
function getBestExamScore(subjectId) {
    const attempts = getAllExamAttempts(subjectId);
    if (attempts.length === 0) return null;

    return Math.max(...attempts.map(a => a.percentage));
}

/**
 * Calculate days until subscription expires
 */
function getDaysUntilExpiry(expiryDate) {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diff = expiry - now;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
}
