/**
 * ELITE EDUCATIONAL CENTER - COMPLETE EDUCATION STRUCTURE
 * Full grade system with subjects, videos, and exams
 */

// ============================================================================
// EDUCATION LEVELS & GRADES
// ============================================================================

const EDUCATION_STRUCTURE = {
    foundation: {
        name: { en: 'Foundation Program', ar: 'البرنامج التأسيسي' },
        grades: [
            { id: 'foundation-1', name: { en: 'Foundation Year 1', ar: 'السنة التأسيسية الأولى' } },
            { id: 'foundation-2', name: { en: 'Foundation Year 2', ar: 'السنة التأسيسية الثانية' } }
        ]
    },
    primary: {
        name: { en: 'Primary Stage', ar: 'المرحلة الابتدائية' },
        grades: [
            { id: 'grade-1', name: { en: 'Grade 1', ar: 'الصف الأول' } },
            { id: 'grade-2', name: { en: 'Grade 2', ar: 'الصف الثاني' } },
            { id: 'grade-3', name: { en: 'Grade 3', ar: 'الصف الثالث' } },
            { id: 'grade-4', name: { en: 'Grade 4', ar: 'الصف الرابع' } },
            { id: 'grade-5', name: { en: 'Grade 5', ar: 'الصف الخامس' } },
            { id: 'grade-6', name: { en: 'Grade 6', ar: 'الصف السادس' } }
        ]
    },
    preparatory: {
        name: { en: 'Preparatory Stage', ar: 'المرحلة الإعدادية' },
        grades: [
            { id: 'grade-7', name: { en: 'Grade 7', ar: 'الصف السابع' } },
            { id: 'grade-8', name: { en: 'Grade 8', ar: 'الصف الثامن' } },
            { id: 'grade-9', name: { en: 'Grade 9', ar: 'الصف التاسع' } }
        ]
    },
    secondary: {
        name: { en: 'Secondary Stage', ar: 'المرحلة الثانوية' },
        grades: [
            { id: 'grade-10', name: { en: 'Grade 10', ar: 'الصف العاشر' } },
            { id: 'grade-11', name: { en: 'Grade 11', ar: 'الصف الحادي عشر' } },
            { id: 'grade-12', name: { en: 'Grade 12', ar: 'الصف الثاني عشر' } }
        ]
    }
};

// ============================================================================
// SUBJECTS BY GRADE
// ============================================================================

const SUBJECTS_BY_GRADE = {
    // Foundation Years
    'foundation-1': [
        { id: 'f1-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'f1-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'f1-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'f1-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' }
    ],
    'foundation-2': [
        { id: 'f2-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'f2-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'f2-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'f2-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' }
    ],
    
    // Primary Grades (1-6)
    'grade-1': [
        { id: 'g1-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g1-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g1-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g1-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g1-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-2': [
        { id: 'g2-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g2-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g2-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g2-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g2-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-3': [
        { id: 'g3-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g3-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g3-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g3-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g3-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-4': [
        { id: 'g4-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g4-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g4-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g4-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g4-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-5': [
        { id: 'g5-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g5-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g5-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g5-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g5-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-6': [
        { id: 'g6-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g6-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g6-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g6-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g6-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    
    // Preparatory Grades (7-9)
    'grade-7': [
        { id: 'g7-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g7-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g7-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g7-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g7-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-8': [
        { id: 'g8-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g8-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g8-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g8-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g8-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-9': [
        { id: 'g9-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g9-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g9-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g9-science', name: { en: 'Science', ar: 'العلوم' }, icon: '🔬' },
        { id: 'g9-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    
    // Secondary Grades (10-12)
    'grade-10': [
        { id: 'g10-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g10-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g10-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g10-physics', name: { en: 'Physics', ar: 'الفيزياء' }, icon: '⚛️' },
        { id: 'g10-chemistry', name: { en: 'Chemistry', ar: 'الكيمياء' }, icon: '🧪' },
        { id: 'g10-biology', name: { en: 'Biology', ar: 'الأحياء' }, icon: '🧬' },
        { id: 'g10-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-11': [
        { id: 'g11-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g11-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g11-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g11-physics', name: { en: 'Physics', ar: 'الفيزياء' }, icon: '⚛️' },
        { id: 'g11-chemistry', name: { en: 'Chemistry', ar: 'الكيمياء' }, icon: '🧪' },
        { id: 'g11-biology', name: { en: 'Biology', ar: 'الأحياء' }, icon: '🧬' },
        { id: 'g11-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ],
    'grade-12': [
        { id: 'g12-arabic', name: { en: 'Arabic Language', ar: 'اللغة العربية' }, icon: '📖' },
        { id: 'g12-english', name: { en: 'English Language', ar: 'اللغة الإنجليزية' }, icon: '📚' },
        { id: 'g12-math', name: { en: 'Mathematics', ar: 'الرياضيات' }, icon: '🔢' },
        { id: 'g12-physics', name: { en: 'Physics', ar: 'الفيزياء' }, icon: '⚛️' },
        { id: 'g12-chemistry', name: { en: 'Chemistry', ar: 'الكيمياء' }, icon: '🧪' },
        { id: 'g12-biology', name: { en: 'Biology', ar: 'الأحياء' }, icon: '🧬' },
        { id: 'g12-social', name: { en: 'Social Studies', ar: 'الدراسات الاجتماعية' }, icon: '🌍' }
    ]
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get all education levels
 */
function getAllEducationLevels() {
    return Object.keys(EDUCATION_STRUCTURE).map(key => ({
        id: key,
        ...EDUCATION_STRUCTURE[key]
    }));
}

/**
 * Get grades for a specific level
 */
function getGradesByLevel(levelId) {
    return EDUCATION_STRUCTURE[levelId]?.grades || [];
}

/**
 * Get subjects for a specific grade
 */
function getSubjectsByGrade(gradeId) {
    return SUBJECTS_BY_GRADE[gradeId] || [];
}

/**
 * Get all grades (flat list)
 */
function getAllGrades() {
    const grades = [];
    Object.keys(EDUCATION_STRUCTURE).forEach(levelKey => {
        EDUCATION_STRUCTURE[levelKey].grades.forEach(grade => {
            grades.push({
                ...grade,
                level: levelKey,
                levelName: EDUCATION_STRUCTURE[levelKey].name
            });
        });
    });
    return grades;
}

/**
 * Get grade by ID
 */
function getGradeById(gradeId) {
    const allGrades = getAllGrades();
    return allGrades.find(g => g.id === gradeId);
}

/**
 * Get subject by ID
 */
function getSubjectById(subjectId) {
    for (const gradeId in SUBJECTS_BY_GRADE) {
        const subject = SUBJECTS_BY_GRADE[gradeId].find(s => s.id === subjectId);
        if (subject) {
            return {
                ...subject,
                gradeId: gradeId
            };
        }
    }
    return null;
}

/**
 * Initialize education structure in localStorage
 */
function initializeEducationStructure() {
    if (!localStorage.getItem('educationStructure')) {
        localStorage.setItem('educationStructure', JSON.stringify(EDUCATION_STRUCTURE));
    }
    if (!localStorage.getItem('subjectsByGrade')) {
        localStorage.setItem('subjectsByGrade', JSON.stringify(SUBJECTS_BY_GRADE));
    }
}

// Initialize on load
initializeEducationStructure();
