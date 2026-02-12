/**
 * STUDENT SYSTEM - COMPLETE STUDENT MANAGEMENT
 * Separate module for all student functionality
 */

const StudentSystem = {
    currentStudent: null,

    /**
     * Initialize student system
     */
    init() {
        this.currentStudent = auth.getCurrentUser();
        if (!this.currentStudent || this.currentStudent.role !== 'student') {
            window.location.href = 'login.html';
            return;
        }
        this.loadStudentData();
    },

    /**
     * Load student data
     */
    loadStudentData() {
        const subscriptions = this.getStudentSubscriptions();
        const progress = this.getStudentProgress();
        
        return {
            subscriptions,
            progress,
            student: this.currentStudent
        };
    },

    /**
     * Get student's subscriptions
     */
    getStudentSubscriptions() {
        if (!this.currentStudent.subscriptions) return [];
        
        return this.currentStudent.subscriptions.map(subId => {
            return SUBJECTS.find(s => s.id === subId);
        }).filter(s => s !== undefined);
    },

    /**
     * Get available subjects for student's grade
     */
    getAvailableSubjects() {
        if (!this.currentStudent.grade) return [];
        
        return SUBJECTS.filter(s => s.grade === this.currentStudent.grade);
    },

    /**
     * Subscribe to subject
     */
    subscribeToSubject(subjectId) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = users.findIndex(u => u.id === this.currentStudent.id);
        
        if (userIndex === -1) {
            return { success: false, message: 'User not found' };
        }

        if (!users[userIndex].subscriptions) {
            users[userIndex].subscriptions = [];
        }

        if (users[userIndex].subscriptions.includes(subjectId)) {
            return { success: false, message: 'Already subscribed' };
        }

        users[userIndex].subscriptions.push(subjectId);
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user
        this.currentStudent = users[userIndex];
        auth.updateCurrentUser(users[userIndex]);

        return { success: true };
    },

    /**
     * Get videos for subscribed subjects
     */
    getAvailableVideos() {
        const videos = JSON.parse(localStorage.getItem('videos')) || [];
        const subscribedSubjects = this.currentStudent.subscriptions || [];
        
        return videos.filter(v => subscribedSubjects.includes(v.subjectId));
    },

    /**
     * Get exams for subscribed subjects
     */
    getAvailableExams() {
        const exams = JSON.parse(localStorage.getItem('exams')) || [];
        const subscribedSubjects = this.currentStudent.subscriptions || [];
        
        return exams.filter(e => subscribedSubjects.includes(e.subjectId));
    },

    /**
     * Submit exam
     */
    submitExam(examId, answers) {
        const results = JSON.parse(localStorage.getItem('examResults')) || [];
        
        const exam = this.getAvailableExams().find(e => e.id === examId);
        if (!exam) {
            return { success: false, message: 'Exam not found' };
        }

        // Calculate score
        let score = 0;
        exam.questions.forEach((question, index) => {
            if (answers[index] === question.correctAnswer) {
                score += question.marks;
            }
        });

        const result = {
            id: Date.now(),
            studentId: this.currentStudent.id,
            studentName: this.currentStudent.name,
            examId: examId,
            examTitle: exam.title,
            subjectId: exam.subjectId,
            score: score,
            totalMarks: exam.totalMarks,
            percentage: (score / exam.totalMarks) * 100,
            answers: answers,
            submittedAt: new Date().toISOString()
        };

        results.push(result);
        localStorage.setItem('examResults', JSON.stringify(results));

        return { success: true, result };
    },

    /**
     * Get student's exam results
     */
    getExamResults() {
        const results = JSON.parse(localStorage.getItem('examResults')) || [];
        return results.filter(r => r.studentId === this.currentStudent.id);
    },

    /**
     * Get live classes for subscribed subjects
     */
    getAvailableLiveClasses() {
        const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        const subscribedSubjects = this.currentStudent.subscriptions || [];
        
        return classes.filter(c => subscribedSubjects.includes(c.subjectId));
    },

    /**
     * Join live class
     */
    joinLiveClass(classId) {
        const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        const classIndex = classes.findIndex(c => c.id === classId);
        
        if (classIndex === -1) {
            return { success: false, message: 'Class not found' };
        }

        if (!classes[classIndex].attendees) {
            classes[classIndex].attendees = [];
        }

        if (!classes[classIndex].attendees.includes(this.currentStudent.id)) {
            classes[classIndex].attendees.push(this.currentStudent.id);
            localStorage.setItem('liveClasses', JSON.stringify(classes));
        }

        return { success: true };
    },

    /**
     * Get student progress
     */
    getStudentProgress() {
        const results = this.getExamResults();
        const videos = this.getAvailableVideos();
        const subscriptions = this.getStudentSubscriptions();

        const totalExams = this.getAvailableExams().length;
        const completedExams = results.length;
        const averageScore = results.length > 0 
            ? results.reduce((sum, r) => sum + r.percentage, 0) / results.length 
            : 0;

        return {
            totalSubjects: subscriptions.length,
            totalVideos: videos.length,
            totalExams: totalExams,
            completedExams: completedExams,
            averageScore: averageScore.toFixed(1)
        };
    },

    /**
     * Get statistics
     */
    getStatistics() {
        const subscriptions = this.getStudentSubscriptions();
        const videos = this.getAvailableVideos();
        const exams = this.getAvailableExams();
        const results = this.getExamResults();
        const classes = this.getAvailableLiveClasses();

        return {
            totalSubscriptions: subscriptions.length,
            totalVideos: videos.length,
            totalExams: exams.length,
            completedExams: results.length,
            upcomingClasses: classes.filter(c => c.status === 'upcoming').length
        };
    }
};

// Export for use in other files
if (typeof window !== 'undefined') {
    window.StudentSystem = StudentSystem;
}
