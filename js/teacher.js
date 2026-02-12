/**
 * TEACHER SYSTEM - COMPLETE TEACHER MANAGEMENT
 * Separate module for all teacher functionality
 */

const TeacherSystem = {
    currentTeacher: null,

    /**
     * Initialize teacher system
     */
    init() {
        this.currentTeacher = auth.getCurrentUser();
        if (!this.currentTeacher || this.currentTeacher.role !== 'teacher') {
            window.location.href = 'login.html';
            return;
        }
        this.loadTeacherData();
    },

    /**
     * Load teacher data
     */
    loadTeacherData() {
        const subjects = this.getTeacherSubjects();
        const students = this.getTeacherStudents();
        
        return {
            subjects,
            students,
            teacher: this.currentTeacher
        };
    },

    /**
     * Get teacher's subjects
     */
    getTeacherSubjects() {
        if (!this.currentTeacher.teachingSubjects) return [];
        
        return this.currentTeacher.teachingSubjects.map(subId => {
            return SUBJECTS.find(s => s.id === subId);
        }).filter(s => s !== undefined);
    },

    /**
     * Get teacher's students
     */
    getTeacherStudents() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const teacherSubjects = this.currentTeacher.teachingSubjects || [];
        
        return users.filter(user => {
            if (user.role !== 'student' || !user.subscriptions) return false;
            return user.subscriptions.some(subId => teacherSubjects.includes(subId));
        });
    },

    /**
     * Upload video
     */
    uploadVideo(videoData) {
        const videos = JSON.parse(localStorage.getItem('videos')) || [];
        
        const newVideo = {
            id: Date.now(),
            teacherId: this.currentTeacher.id,
            teacherName: this.currentTeacher.name,
            subjectId: videoData.subjectId,
            title: videoData.title,
            description: videoData.description,
            url: videoData.url,
            duration: videoData.duration,
            uploadedAt: new Date().toISOString(),
            views: 0
        };

        videos.push(newVideo);
        localStorage.setItem('videos', JSON.stringify(videos));

        return { success: true, video: newVideo };
    },

    /**
     * Get teacher's videos
     */
    getTeacherVideos() {
        const videos = JSON.parse(localStorage.getItem('videos')) || [];
        return videos.filter(v => v.teacherId === this.currentTeacher.id);
    },

    /**
     * Delete video
     */
    deleteVideo(videoId) {
        let videos = JSON.parse(localStorage.getItem('videos')) || [];
        videos = videos.filter(v => v.id !== videoId || v.teacherId !== this.currentTeacher.id);
        localStorage.setItem('videos', JSON.stringify(videos));
        return { success: true };
    },

    /**
     * Create exam
     */
    createExam(examData) {
        const exams = JSON.parse(localStorage.getItem('exams')) || [];
        
        const newExam = {
            id: Date.now(),
            teacherId: this.currentTeacher.id,
            teacherName: this.currentTeacher.name,
            subjectId: examData.subjectId,
            title: examData.title,
            description: examData.description,
            duration: examData.duration,
            totalMarks: examData.totalMarks,
            questions: examData.questions,
            createdAt: new Date().toISOString(),
            status: 'active'
        };

        exams.push(newExam);
        localStorage.setItem('exams', JSON.stringify(exams));

        return { success: true, exam: newExam };
    },

    /**
     * Get teacher's exams
     */
    getTeacherExams() {
        const exams = JSON.parse(localStorage.getItem('exams')) || [];
        return exams.filter(e => e.teacherId === this.currentTeacher.id);
    },

    /**
     * Schedule live class
     */
    scheduleLiveClass(classData) {
        const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        
        const newClass = {
            id: Date.now(),
            teacherId: this.currentTeacher.id,
            teacherName: this.currentTeacher.name,
            subjectId: classData.subjectId,
            subject: classData.subject,
            grade: classData.grade,
            title: classData.title,
            date: classData.date,
            time: classData.time,
            duration: classData.duration,
            status: 'upcoming',
            createdAt: new Date().toISOString(),
            attendees: []
        };

        classes.push(newClass);
        localStorage.setItem('liveClasses', JSON.stringify(classes));

        return { success: true, class: newClass };
    },

    /**
     * Get teacher's live classes
     */
    getTeacherLiveClasses() {
        const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        return classes.filter(c => c.teacherId === this.currentTeacher.id);
    },

    /**
     * Start live class
     */
    startLiveClass(classId) {
        const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        const classIndex = classes.findIndex(c => c.id === classId && c.teacherId === this.currentTeacher.id);
        
        if (classIndex !== -1) {
            classes[classIndex].status = 'live';
            classes[classIndex].startedAt = new Date().toISOString();
            localStorage.setItem('liveClasses', JSON.stringify(classes));
            return { success: true };
        }
        
        return { success: false, message: 'Class not found' };
    },

    /**
     * End live class
     */
    endLiveClass(classId) {
        const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        const classIndex = classes.findIndex(c => c.id === classId && c.teacherId === this.currentTeacher.id);
        
        if (classIndex !== -1) {
            classes[classIndex].status = 'ended';
            classes[classIndex].endedAt = new Date().toISOString();
            localStorage.setItem('liveClasses', JSON.stringify(classes));
            return { success: true };
        }
        
        return { success: false, message: 'Class not found' };
    },

    /**
     * Get student results for teacher's exams
     */
    getStudentResults() {
        const results = JSON.parse(localStorage.getItem('examResults')) || [];
        const teacherExams = this.getTeacherExams();
        const examIds = teacherExams.map(e => e.id);
        
        return results.filter(r => examIds.includes(r.examId));
    },

    /**
     * Get statistics
     */
    getStatistics() {
        const students = this.getTeacherStudents();
        const videos = this.getTeacherVideos();
        const exams = this.getTeacherExams();
        const classes = this.getTeacherLiveClasses();
        
        return {
            totalStudents: students.length,
            totalVideos: videos.length,
            totalExams: exams.length,
            totalClasses: classes.length,
            upcomingClasses: classes.filter(c => c.status === 'upcoming').length
        };
    }
};

// Export for use in other files
if (typeof window !== 'undefined') {
    window.TeacherSystem = TeacherSystem;
}
