/**
 * ELITE EDUCATIONAL CENTER - ENHANCED AUTHENTICATION MODULE
 * Complete role-based authentication with approval workflow
 * Supports: Student, Teacher, Admin with proper restrictions
 */

// ============================================================================
// EDUCATION STRUCTURE
// ============================================================================

const EDUCATION_STRUCTURE = {
    'foundation': {
        name: 'تأسيس (Foundation)',
        nameEn: 'Foundation',
        years: ['Year 1', 'Year 2'],
        subjects: ['Arabic', 'English', 'Mathematics', 'Science']
    },
    'primary': {
        name: 'ابتدائي (Primary)',
        nameEn: 'Primary',
        years: ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'],
        subjects: ['Arabic', 'English', 'Mathematics', 'Science', 'Social Studies', 'Religion']
    },
    'preparatory': {
        name: 'إعدادي (Preparatory)',
        nameEn: 'Preparatory',
        years: ['Grade 7', 'Grade 8', 'Grade 9'],
        subjects: ['Arabic', 'English', 'Mathematics', 'Science', 'Social Studies', 'Computer Science']
    },
    'secondary': {
        name: 'ثانوي (Secondary)',
        nameEn: 'Secondary',
        years: ['Grade 10', 'Grade 11', 'Grade 12'],
        subjects: ['Arabic', 'English', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Geography']
    }
};

// ============================================================================
// MOCK DATA
// ============================================================================

const INITIAL_USERS = [
    {
        id: 1,
        name: 'Ahmed Student',
        email: 'student@elite.com',
        password: 'student123',
        role: 'student',
        status: 'approved',
        educationLevel: 'secondary',
        selectedGrade: 'Grade 10',
        subscriptionStatus: 'active', // active, expired, none
        subscriptionExpiry: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString()
    },
    {
        id: 2,
        name: 'Fatima Teacher',
        email: 'teacher@eli