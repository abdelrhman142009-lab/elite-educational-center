/**
 * ELITE EDUCATIONAL CENTER - DATA MODELS
 * Professional data structure for production-ready platform
 */

// ============================================================================
// ENUMS & CONSTANTS
// ============================================================================

const USER_ROLES = {
    STUDENT: 'student',
    TEACHER: 'teacher',
    ADMIN: 'admin'
};

const USER_STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    SUSPENDED: 'suspended',
    PENDING: 'pending'
};

const EDUCATION_LEVELS = {
    PRIMARY: 'Primary',
    PREPARATORY: 'Preparatory',
    SECONDARY: 'Secondary',
    FOUNDATION: 'Foundation'
};

const SUBSCRIPTION_TYPES = {
    ONLINE_ONLY: 'online_only',
    IN_CENTER_ONLY: 'in_center_only',
    HYBRID: 'hybrid'
};

const SUBSCRIPTION_STATUS = {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled',
    PENDING: 'pending'
};

const ATTENDANCE_STATUS = {
    PRESENT: 'present',
    ABSENT: 'absent',
    LATE: 'late',
    EXCUSED: 'excused'
};

// ============================================================================
// DATA MODELS
// ============================================================================

/**
 * User Model
 */
class User {
    constructor(data) {
        this.id = data.id || Date.now();
        this.name = data.name;
        this.email = data.email;
        this.password = data.password; // In production: hashed
        this.role = data.role || USER_ROLES.STUDENT;
        this.status = data.status || USER_STATUS.ACTIVE;
        this.avatar = data.avatar || null;
        this.phone = data.phone || null;
        this.dateOfBirth = data.dateOfBirth || null;
        this.address = data.address || null;
        this.parentPhone = data.parentPhone || null; // For students
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
        
        // Student-specific
        if (this.role === USER_ROLES.STUDENT) {
            this.educationLevel = data.educationLevel || null;
            this.grade = data.grade || null;
            this.subscriptions = data.subscriptions || [];
            this.enrollmentDate = data.enrollmentDate || new Date().toISOString();
        }
        
        // Teacher-specific
        if (this.role === USER_ROLES.TEACHER) {
            this.teachingSubjects = data.teachingSubjects || [];
            this.specialization = data.specialization || null;
            this.experience = data.experience || 0;
        }
    }
}

/**
 * Subject Model
 */
class Subject {
    constructor(data) {
        this.id = data.id || Date.now();
        this.name = data.name;
        this.nameAr = data.nameAr || null; // Arabic name
        this.description = data.description;
        this.descriptionAr = data.descriptionAr || null;
        this.icon = data.icon || '📚';
        this.educationLevel = data.educationLevel;
        this.grade = data.grade;
        this.teacherId = data.teacherId;
        this.teacherName = data.teacherName;
        this.price = data.price;
        this.duration = data.duration || 30; // days
        this.videoCount = data.videoCount || 0;
        this.examCount = data.examCount || 0;
        this.studentCount = data.studentCount || 0;
        this.isActive = data.isActive !== undefined ? data.isActive : true;
        this.thumbnail = data.thumbnail || null;
        this.syllabus = data.syllabus || [];
        this.prerequisites = data.prerequisites || [];
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }
}

/**
 * Subscription Model
 */
class Subscription {
    constructor(data) {
        this.id = data.id || Date.now();
        this.userId = data.userId;
        this.subjectId = data.subjectId;
        this.type = data.type || SUBSCRIPTION_TYPES.ONLINE_ONLY;
        this.status = data.status || SUBSCRIPTION_STATUS.ACTIVE;
        this.startDate = data.startDate || new Date().toISOString();
        this.endDate = data.endDate || this.calculateEndDate(data.startDate, data.duration || 30);
        this.price = data.price;
        this.paymentMethod = data.paymentMethod || 'cash';
        this.paymentStatus = data.paymentStatus || 'paid';
        this.autoRenew = data.autoRenew || false;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }
    
    calculateEndDate(startDate, durationDays) {
        const start = new Date(startDate || Date.now());
        start.setDate(start.getDate() + durationDays);
        return start.toISOString();
    }
    
    isExpired() {
        return new Date(this.endDate) < new Date();
    }
    
    daysRemaining() {
        const now = new Date();
        const end = new Date(this.endDate);
        const diff = end - now;
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    }
}

/**
 * Video Model
 */
class Video {
    constructor(data) {
        this.id = data.id || Date.now();
        this.subjectId = data.subjectId;
        this.title = data.title;
        this.titleAr = data.titleAr || null;
        this.description = data.description || '';
        this.descriptionAr = data.descriptionAr || null;
        this.videoUrl = data.videoUrl;
        this.thumbnail = data.thumbnail || null;
        this.duration = data.duration; // "HH:MM:SS" or seconds
        this.order = data.order || 0;
        this.viewCount = data.viewCount || 0;
        this.isPublished = data.isPublished !== undefined ? data.isPublished : true;
        this.isFree = data.isFree || false;
        this.allowDownload = data.allowDownload || false;
        this.resources = data.resources || []; // PDF, files, etc.
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }
}

/**
 * Video Progress Model
 */
class VideoProgress {
    constructor(data) {
        this.id = data.id || Date.now();
        this.userId = data.userId;
        this.videoId = data.videoId;
        this.subjectId = data.subjectId;
        this.watchedPercentage = data.watchedPercentage || 0;
        this.lastPosition = data.lastPosition || 0; // seconds
        this.isCompleted = data.isCompleted || false;
        this.completedAt = data.completedAt || null;
        this.watchCount = data.watchCount || 0;
        this.lastWatchedAt = data.lastWatchedAt || new Date().toISOString();
        this.createdAt = data.createdAt || new Date().toISOString();
    }
}

/**
 * Exam Model
 */
class Exam {
    constructor(data) {
        this.id = data.id || Date.now();
        this.subjectId = data.subjectId;
        this.title = data.title;
        this.titleAr = data.titleAr || null;
        this.description = data.description;
        this.descriptionAr = data.descriptionAr || null;
        this.duration = data.duration; // minutes
        this.totalQuestions = data.totalQuestions;
        this.passingScore = data.passingScore || 60; // percentage
        this.maxAttempts = data.maxAttempts || null; // null = unlimited
        this.isPublished = data.isPublished !== undefined ? data.isPublished : true;
        this.showAnswers = data.showAnswers !== undefined ? data.showAnswers : true;
        this.randomizeQuestions = data.randomizeQuestions || false;
        this.questions = data.questions || [];
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }
}

/**
 * Exam Question Model
 */
class ExamQuestion {
    constructor(data) {
        this.id = data.id || Date.now();
        this.examId = data.examId;
        this.question = data.question;
        this.questionAr = data.questionAr || null;
        this.type = data.type || 'multiple_choice'; // multiple_choice, true_false, essay
        this.options = data.options || [];
        this.correctAnswer = data.correctAnswer; // index or value
        this.explanation = data.explanation || '';
        this.explanationAr = data.explanationAr || null;
        this.points = data.points || 1;
        this.order = data.order || 0;
    }
}

/**
 * Exam Attempt Model
 */
class ExamAttempt {
    constructor(data) {
        this.id = data.id || Date.now();
        this.userId = data.userId;
        this.examId = data.examId;
        this.subjectId = data.subjectId;
        this.attemptNumber = data.attemptNumber || 1;
        this.answers = data.answers || {};
        this.score = data.score || 0;
        this.totalQuestions = data.totalQuestions;
        this.percentage = data.percentage || 0;
        this.passed = data.passed || false;
        this.timeSpent = data.timeSpent || 0; // seconds
        this.startedAt = data.startedAt || new Date().toISOString();
        this.completedAt = data.completedAt || null;
        this.results = data.results || [];
    }
}

/**
 * Attendance Model (for in-center students)
 */
class Attendance {
    constructor(data) {
        this.id = data.id || Date.now();
        this.userId = data.userId;
        this.subjectId = data.subjectId;
        this.date = data.date || new Date().toISOString().split('T')[0];
        this.status = data.status || ATTENDANCE_STATUS.PRESENT;
        this.notes = data.notes || '';
        this.recordedBy = data.recordedBy; // teacher/admin ID
        this.createdAt = data.createdAt || new Date().toISOString();
    }
}

/**
 * Notification Model
 */
class Notification {
    constructor(data) {
        this.id = data.id || Date.now();
        this.userId = data.userId;
        this.title = data.title;
        this.message = data.message;
        this.type = data.type || 'info'; // info, success, warning, error
        this.isRead = data.isRead || false;
        this.link = data.link || null;
        this.createdAt = data.createdAt || new Date().toISOString();
    }
}

// ============================================================================
// EXPORT MODELS
// ============================================================================

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        USER_ROLES,
        USER_STATUS,
        EDUCATION_LEVELS,
        SUBSCRIPTION_TYPES,
        SUBSCRIPTION_STATUS,
        ATTENDANCE_STATUS,
        User,
        Subject,
        Subscription,
        Video,
        VideoProgress,
        Exam,
        ExamQuestion,
        ExamAttempt,
        Attendance,
        Notification
    };
}
