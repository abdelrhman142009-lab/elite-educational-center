/**
 * ELITE EDUCATIONAL CENTER - ROLE MANAGEMENT SYSTEM
 * Handles role-based access control and navigation
 */

const RoleManager = {
    /**
     * Get current user role
     */
    getCurrentRole() {
        const user = auth.getCurrentUser();
        return user ? user.role : null;
    },

    /**
     * Check if user has specific role
     */
    hasRole(role) {
        return this.getCurrentRole() === role;
    },

    /**
     * Check if user is admin
     */
    isAdmin() {
        return this.hasRole('admin');
    },

    /**
     * Check if user is teacher
     */
    isTeacher() {
        return this.hasRole('teacher');
    },

    /**
     * Check if user is student
     */
    isStudent() {
        return this.hasRole('student');
    },

    /**
     * Protect page by role
     */
    protectPage(allowedRoles) {
        if (!auth.isLoggedIn()) {
            sessionStorage.setItem('redirectAfterLogin', window.location.href);
            window.location.href = 'login.html';
            return false;
        }

        const currentRole = this.getCurrentRole();
        if (!allowedRoles.includes(currentRole)) {
            showAlert('Access denied. You do not have permission to view this page.', 'danger');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
            return false;
        }

        return true;
    },

    /**
     * Get role-based navigation items
     */
    getNavigationItems() {
        const role = this.getCurrentRole();

        const navItems = {
            student: [
                { href: 'dashboard.html', icon: '📊', text: 'Dashboard', translate: 'nav.dashboard' },
                { href: 'subjects.html', icon: '📚', text: 'Subjects', translate: 'nav.subjects' },
                { href: 'videos.html', icon: '🎥', text: 'Videos', translate: 'videos.title' },
                { href: 'exams.html', icon: '📝', text: 'Exams', translate: 'exams.title' },
                { href: 'support-tickets.html', icon: '💬', text: 'Support', translate: 'nav.support' },
                { href: 'settings.html', icon: '⚙️', text: 'Settings', translate: 'nav.settings' }
            ],
            teacher: [
                { href: 'dashboard.html', icon: '📊', text: 'Dashboard', translate: 'nav.dashboard' },
                { href: 'teacher-subjects.html', icon: '📚', text: 'My Subjects', translate: 'teacher.mySubjects' },
                { href: 'teacher-upload.html', icon: '📤', text: 'Upload Video', translate: 'teacher.uploadVideo' },
                { href: 'teacher-exams.html', icon: '📝', text: 'Manage Exams', translate: 'teacher.manageExams' },
                { href: 'teacher-students.html', icon: '👥', text: 'Students', translate: 'teacher.students' },
                { href: 'settings.html', icon: '⚙️', text: 'Settings', translate: 'nav.settings' }
            ],
            admin: [
                { href: 'dashboard.html', icon: '📊', text: 'Dashboard', translate: 'nav.dashboard' },
                { href: 'admin-grades.html', icon: '🎓', text: 'Grades', translate: 'admin.grades' },
                { href: 'admin-subjects.html', icon: '📚', text: 'Subjects', translate: 'admin.subjects' },
                { href: 'admin-teachers.html', icon: '👨‍🏫', text: 'Teachers', translate: 'admin.teachers' },
                { href: 'admin-students.html', icon: '👥', text: 'Students', translate: 'admin.students' },
                { href: 'admin-subscriptions.html', icon: '💳', text: 'Subscriptions', translate: 'admin.subscriptions' },
                { href: 'admin-support.html', icon: '💬', text: 'Support Tickets', translate: 'admin.support' },
                { href: 'settings.html', icon: '⚙️', text: 'Settings', translate: 'nav.settings' }
            ]
        };

        return navItems[role] || navItems.student;
    },

    /**
     * Render role-based navigation
     */
    renderNavigation(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const items = this.getNavigationItems();
        const currentPage = window.location.pathname.split('/').pop();

        container.innerHTML = items.map(item => {
            const isActive = currentPage === item.href;
            return `
                <a href="${item.href}" class="nav-item ${isActive ? 'active' : ''}" data-translate="${item.translate}">
                    <span class="nav-icon">${item.icon}</span>
                    <span class="nav-text">${item.text}</span>
                </a>
            `;
        }).join('');
    },

    /**
     * Get dashboard statistics based on role
     */
    getDashboardStats() {
        const role = this.getCurrentRole();
        const user = auth.getCurrentUser();

        if (role === 'admin') {
            return this.getAdminStats();
        } else if (role === 'teacher') {
            return this.getTeacherStats(user);
        } else {
            return this.getStudentStats(user);
        }
    },

    /**
     * Get admin statistics
     */
    getAdminStats() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const subjects = SUBJECTS || [];
        const tickets = JSON.parse(localStorage.getItem('supportTickets')) || [];

        const students = users.filter(u => u.role === 'student');
        const teachers = users.filter(u => u.role === 'teacher');
        const activeSubscriptions = students.reduce((count, student) => {
            return count + (student.subscriptions ? student.subscriptions.length : 0);
        }, 0);

        return [
            { label: 'Total Students', value: students.length, icon: '👥', color: 'primary' },
            { label: 'Total Teachers', value: teachers.length, icon: '👨‍🏫', color: 'secondary' },
            { label: 'Active Subscriptions', value: activeSubscriptions, icon: '💳', color: 'success' },
            { label: 'Total Subjects', value: subjects.length, icon: '📚', color: 'info' },
            { label: 'Open Tickets', value: tickets.filter(t => t.status === 'open').length, icon: '💬', color: 'warning' },
            { label: 'Total Videos', value: subjects.reduce((sum, s) => sum + (s.videoCount || 0), 0), icon: '🎥', color: 'danger' }
        ];
    },

    /**
     * Get teacher statistics
     */
    getTeacherStats(user) {
        const subjects = SUBJECTS.filter(s => s.teacher === user.name);
        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        let totalStudents = 0;
        users.forEach(u => {
            if (u.role === 'student' && u.subscriptions) {
                const subscribedToMySubjects = u.subscriptions.filter(subId => 
                    subjects.some(s => s.id === subId)
                );
                if (subscribedToMySubjects.length > 0) {
                    totalStudents++;
                }
            }
        });

        return [
            { label: 'My Subjects', value: subjects.length, icon: '📚', color: 'primary' },
            { label: 'Total Students', value: totalStudents, icon: '👥', color: 'secondary' },
            { label: 'Total Videos', value: subjects.reduce((sum, s) => sum + (s.videoCount || 0), 0), icon: '🎥', color: 'success' },
            { label: 'Total Exams', value: subjects.reduce((sum, s) => sum + (s.examCount || 0), 0), icon: '📝', color: 'info' }
        ];
    },

    /**
     * Get student statistics
     */
    getStudentStats(user) {
        const subscriptions = user.subscriptions || [];
        const videoProgress = JSON.parse(localStorage.getItem(`videoProgress_${user.id}`)) || {};
        const examAttempts = JSON.parse(localStorage.getItem(`examAttempts_${user.id}`)) || [];

        const completedVideos = Object.values(videoProgress).filter(v => v.completed).length;
        const completedExams = examAttempts.length;
        const averageScore = examAttempts.length > 0
            ? Math.round(examAttempts.reduce((sum, a) => sum + a.score, 0) / examAttempts.length)
            : 0;

        return [
            { label: 'Enrolled Subjects', value: subscriptions.length, icon: '📚', color: 'primary' },
            { label: 'Videos Completed', value: completedVideos, icon: '🎥', color: 'secondary' },
            { label: 'Exams Completed', value: completedExams, icon: '📝', color: 'success' },
            { label: 'Average Score', value: `${averageScore}%`, icon: '🏆', color: 'info' }
        ];
    },

    /**
     * Render dashboard statistics
     */
    renderDashboardStats(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const stats = this.getDashboardStats();

        container.innerHTML = stats.map(stat => `
            <div class="stat-card ${stat.color}">
                <div class="stat-icon">${stat.icon}</div>
                <div class="stat-content">
                    <div class="stat-label">${stat.label}</div>
                    <div class="stat-number">${stat.value}</div>
                </div>
            </div>
        `).join('');
    },

    /**
     * Check if user can edit content
     */
    canEdit(contentOwnerId) {
        const user = auth.getCurrentUser();
        if (!user) return false;

        // Admin can edit everything
        if (user.role === 'admin') return true;

        // Teachers can only edit their own content
        if (user.role === 'teacher') {
            return user.id === contentOwnerId;
        }

        return false;
    },

    /**
     * Check if user can delete content
     */
    canDelete(contentOwnerId) {
        const user = auth.getCurrentUser();
        if (!user) return false;

        // Only admin can delete
        return user.role === 'admin';
    }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RoleManager;
}
