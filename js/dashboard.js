/**
 * ELITE EDUCATIONAL CENTER - DASHBOARD MODULE
 * Handles dashboard page functionality
 */

document.addEventListener('DOMContentLoaded', function() {
    const user = auth.getCurrentUser();
    
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Check user status - redirect if pending/rejected/inactive
    if (user.status === 'pending') {
        showAlert('Your account is pending approval. Please wait for admin to approve your account.', 'warning');
        setTimeout(() => {
            auth.logout();
        }, 3000);
        return;
    }

    if (user.status === 'rejected') {
        showAlert('Your account application was rejected. Please contact support.', 'danger');
        setTimeout(() => {
            auth.logout();
        }, 3000);
        return;
    }

    if (user.status === 'inactive') {
        showAlert('Your account has been deactivated. Please contact support.', 'danger');
        setTimeout(() => {
            auth.logout();
        }, 3000);
        return;
    }

    // Admin auto-redirect to support panel
    if (user.role === 'admin') {
        window.location.href = 'support-tickets.html';
        return;
    }

    initializeDashboard();
});

/**
 * Initialize dashboard based on user role
 */
function initializeDashboard() {
    const user = auth.getCurrentUser();

    // Update header
    updateHeaderUser();

    // Render role-based statistics using RoleManager
    RoleManager.renderDashboardStats('statsContainer');

    // Show/hide role-specific sections
    const studentSection = document.getElementById('studentSection');
    const teacherSection = document.getElementById('teacherSection');
    const adminSection = document.getElementById('adminSection');

    if (studentSection) studentSection.style.display = user.role === 'student' ? 'block' : 'none';
    if (teacherSection) teacherSection.style.display = user.role === 'teacher' ? 'block' : 'none';
    if (adminSection) adminSection.style.display = user.role === 'admin' ? 'block' : 'none';

    // Load appropriate dashboard
    if (user.role === 'student') {
        loadStudentDashboard();
    } else if (user.role === 'teacher') {
        loadTeacherDashboard();
    } else if (user.role === 'admin') {
        loadAdminDashboard();
    }
}

/**
 * Load Student Dashboard
 */
function loadStudentDashboard() {
    const user = auth.getCurrentUser();

    // Load stats
    const stats = calculateStudentStats();
    updateStats(stats);

    // Load subscribed subjects
    loadStudentSubjects();

    // Load recent activity
    loadStudentActivity();

    // Setup subscription button
    const subscribeBtn = document.getElementById('subscribeBtn');
    if (subscribeBtn) {
        subscribeBtn.addEventListener('click', () => {
            window.location.href = 'subjects.html';
        });
    }
}

/**
 * Calculate student statistics
 */
function calculateStudentStats() {
    const user = auth.getCurrentUser();
    const subscribedCount = user.subscriptions ? user.subscriptions.length : 0;
    const completedExams = calculateCompletedExams();
    const completedLessons = calculateCompletedLessons();

    return {
        enrolled: subscribedCount,
        examsCompleted: completedExams,
        averageScore: calculateAverageScore(),
        lessonsCompleted: completedLessons
    };
}

/**
 * Calculate completed lessons
 */
function calculateCompletedLessons() {
    const user = auth.getCurrentUser();
    if (!user) return 0;

    const key = `completed_videos_${user.id}`;
    const completed = JSON.parse(localStorage.getItem(key)) || [];
    return completed.length;
}

/**
 * Calculate completed exams
 */
function calculateCompletedExams() {
    const user = auth.getCurrentUser();
    let count = 0;

    for (let i = 1; i <= 8; i++) {
        const result = getExamResult(i);
        if (result) count++;
    }

    return count;
}

/**
 * Calculate average score
 */
function calculateAverageScore() {
    let totalScore = 0;
    let examCount = 0;

    for (let i = 1; i <= 8; i++) {
        const result = getExamResult(i);
        if (result) {
            totalScore += result.percentage;
            examCount++;
        }
    }

    return examCount > 0 ? Math.round(totalScore / examCount) : 0;
}

/**
 * Load student's subscribed subjects (filtered by grade)
 */
function loadStudentSubjects() {
    const user = auth.getCurrentUser();
    const container = document.getElementById('subscribedSubjects');

    if (!container) return;

    // Filter subjects by student's grade
    const gradeSubjects = SUBJECTS.filter(s => {
        // Check if subject matches student's education level and grade
        return s.educationLevel === user.educationLevel && 
               (s.grade === user.grade || s.grade === 'All Grades');
    });

    // Filter subscribed subjects from grade-appropriate subjects
    const subscribedSubjects = gradeSubjects.filter(s => 
        user.subscriptions && user.subscriptions.includes(s.id)
    );

    if (subscribedSubjects.length === 0) {
        container.innerHTML = `
            <div class="alert alert-info">
                <p>No subscriptions yet for your grade (${user.educationLevel} - ${user.grade}).</p>
                <p><a href="subjects.html">Subscribe to subjects</a></p>
            </div>
        `;
        return;
    }

    container.innerHTML = subscribedSubjects.map(subject => `
        <div class="subject-card">
            <div class="subject-header">
                <h3>${subject.icon} ${subject.name}</h3>
            </div>
            <div class="subject-body">
                <p><strong>Teacher:</strong> ${subject.teacher}</p>
                <p><strong>Level:</strong> ${subject.educationLevel}</p>
                <p><strong>Grade:</strong> ${subject.grade}</p>
                <p><strong>Videos:</strong> ${subject.videoCount}</p>
            </div>
            <div class="subject-footer">
                <a href="videos.html?subject=${subject.id}" class="btn btn-primary btn-sm">Watch Videos</a>
                <a href="exams.html?subject=${subject.id}" class="btn btn-secondary btn-sm">Take Exam</a>
            </div>
        </div>
    `).join('');
}

/**
 * Load student activity
 */
function loadStudentActivity() {
    const container = document.getElementById('recentActivity');

    if (!container) return;

    const activities = [
        { type: 'video', text: 'Watched "Introduction to Algebra"', time: '2 hours ago' },
        { type: 'exam', text: 'Completed Mathematics Exam - Score: 85%', time: '1 day ago' },
        { type: 'video', text: 'Watched "English Grammar Fundamentals"', time: '3 days ago' },
        { type: 'subscription', text: 'Subscribed to Computer Science', time: '1 week ago' }
    ];

    container.innerHTML = activities.map(activity => `
        <div class="activity-item" style="padding: 1rem; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <strong>${activity.text}</strong>
                <p class="text-muted" style="margin: 0; font-size: 0.9rem;">${activity.time}</p>
            </div>
        </div>
    `).join('');
}

/**
 * Load Teacher Dashboard
 */
function loadTeacherDashboard() {
    const user = auth.getCurrentUser();
    const users = JSON.parse(localStorage.getItem('users')) || MOCK_USERS;

    // Calculate real stats
    const teachingSubjects = user.teachingSubjects || [];
    const students = users.filter(u => u.role === 'student');
    
    // Count students enrolled in teacher's subjects
    let totalStudents = 0;
    students.forEach(student => {
        if (student.subscriptions) {
            const enrolled = student.subscriptions.filter(subId => teachingSubjects.includes(subId));
            if (enrolled.length > 0) totalStudents++;
        }
    });

    // Count total lessons (videos) for teacher's subjects
    let totalLessons = 0;
    teachingSubjects.forEach(subId => {
        const videos = getSubjectVideos(subId);
        totalLessons += videos.length;
    });

    // Count exams
    let totalExams = 0;
    teachingSubjects.forEach(subId => {
        if (EXAMS[subId]) totalExams++;
    });

    // Update stats
    updateStats({
        studentsCount: totalStudents,
        lessonsCreated: totalLessons,
        examsCreated: totalExams,
        activeSubjects: teachingSubjects.length
    });

    // Load teaching subjects
    loadTeachingSubjects();

    // Load class schedule
    loadClassSchedule();
}

/**
 * Load teaching subjects (filtered by teacher's selected subjects)
 */
function loadTeachingSubjects() {
    const user = auth.getCurrentUser();
    const container = document.getElementById('teachingSubjects');

    if (!container) return;

    // Filter subjects by teacher's selected teaching subjects
    const teachingSubjects = SUBJECTS.filter(s => 
        user.teachingSubjects && user.teachingSubjects.includes(s.id)
    );

    if (teachingSubjects.length === 0) {
        container.innerHTML = '<p class="text-muted">No teaching subjects assigned.</p>';
        return;
    }

    container.innerHTML = teachingSubjects.map(subject => `
        <div class="subject-card">
            <div class="subject-header">
                <h3>${subject.icon} ${subject.name}</h3>
            </div>
            <div class="subject-body">
                <p><strong>Students:</strong> ${subject.students}</p>
                <p><strong>Videos:</strong> ${subject.videoCount}</p>
                <p><strong>Exams:</strong> ${subject.examCount}</p>
            </div>
            <div class="subject-footer">
                <button class="btn btn-primary btn-sm" onclick="editSubject(${subject.id})">Manage</button>
            </div>
        </div>
    `).join('');
}

/**
 * Load class schedule
 */
function loadClassSchedule() {
    const container = document.getElementById('classSchedule');

    if (!container) return;

    const schedule = [
        { day: 'Monday', time: '10:00 AM', subject: 'Mathematics', room: 'Room 101' },
        { day: 'Tuesday', time: '2:00 PM', subject: 'Science', room: 'Lab A' },
        { day: 'Wednesday', time: '10:00 AM', subject: 'Mathematics', room: 'Room 101' },
        { day: 'Thursday', time: '3:00 PM', subject: 'Mathematics Exam', room: 'Room 105' }
    ];

    container.innerHTML = schedule.map(item => `
        <tr>
            <td>${item.day}</td>
            <td>${item.time}</td>
            <td>${item.subject}</td>
            <td>${item.room}</td>
        </tr>
    `).join('');
}

/**
 * Load Admin Dashboard
 */
function loadAdminDashboard() {
    const users = JSON.parse(localStorage.getItem('users')) || MOCK_USERS;

    // Calculate active subscriptions
    let activeSubscriptions = 0;
    users.forEach(user => {
        if (user.subscriptions && user.subscriptions.length > 0) {
            activeSubscriptions += user.subscriptions.length;
        }
    });

    // Calculate monthly revenue
    let monthlyRevenue = 0;
    users.forEach(user => {
        if (user.subscriptions) {
            user.subscriptions.forEach(subId => {
                const subject = getSubjectById(subId);
                if (subject) {
                    monthlyRevenue += subject.price;
                }
            });
        }
    });

    // Update stats
    const stats = {
        totalUsers: users.length,
        activeSubscriptions: activeSubscriptions,
        totalSubjects: SUBJECTS.length,
        monthlyRevenue: monthlyRevenue
    };

    updateStats(stats);

    // Load all users
    loadAllUsers();

    // Load subscriptions overview
    loadSubscriptionsOverview();
}

/**
 * Load all users for admin
 */
function loadAllUsers() {
    const users = JSON.parse(localStorage.getItem('users')) || MOCK_USERS;
    const container = document.getElementById('allUsers');

    if (!container) return;

    let html = '<table>';
    html += '<thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Action</th></tr></thead>';
    html += '<tbody>';

    users.forEach(user => {
        html += `
            <tr>
                <td>${user.name}</td>
                <td>${user.email}</td>
                <td><span class="badge badge-primary">${user.role}</span></td>
                <td><span class="badge ${user.status === 'active' ? 'badge-success' : 'badge-danger'}">${user.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-${user.status === 'active' ? 'danger' : 'success'}" 
                            onclick="toggleUserStatus(${user.id})">
                        ${user.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Load subscriptions overview
 */
function loadSubscriptionsOverview() {
    const users = JSON.parse(localStorage.getItem('users')) || MOCK_USERS;
    const container = document.getElementById('subscriptionsOverview');

    if (!container) return;

    const studentStats = SUBJECTS.map(subject => ({
        name: subject.name,
        students: subject.students,
        revenue: subject.price * subject.students
    })).sort((a, b) => b.students - a.students).slice(0, 5);

    let html = '<table>';
    html += '<thead><tr><th>Subject</th><th>Subscribers</th><th>Revenue</th></tr></thead>';
    html += '<tbody>';

    studentStats.forEach(stat => {
        html += `
            <tr>
                <td>${stat.name}</td>
                <td><strong>${stat.students}</strong></td>
                <td>${stat.revenue.toLocaleString()} EGP</td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Update stats on dashboard
 */
function updateStats(stats) {
    const statKeys = Object.keys(stats);
    const statElements = document.querySelectorAll('.stat-card');

    statElements.forEach((el, index) => {
        if (index < statKeys.length) {
            const key = statKeys[index];
            const number = el.querySelector('.stat-number');
            const label = el.querySelector('.stat-label');

            if (number) number.textContent = stats[key];

            // Update label if available
            const labelMap = {
                'enrolled': 'Enrolled Subjects',
                'examsCompleted': 'Exams Completed',
                'averageScore': 'Average Score (%)',
                'lessonsCompleted': 'Lessons Completed',
                'studentsCount': 'Total Students',
                'lessonsCreated': 'Total Lessons',
                'examsCreated': 'Total Exams',
                'activeSubjects': 'Teaching Subjects',
                'totalUsers': 'Total Users',
                'activeSubscriptions': 'Active Subscriptions',
                'totalSubjects': 'Total Subjects',
                'monthlyRevenue': 'Monthly Revenue (EGP)'
            };

            if (label && labelMap[key]) {
                label.textContent = labelMap[key];
            }
        }
    });
}

/**
 * Toggle user status (admin only)
 */
function toggleUserStatus(userId) {
    const result = auth.toggleUserStatus(userId);

    if (result.success) {
        showAlert('User status updated', 'success');
        loadAllUsers();
    } else {
        showAlert(result.message, 'danger');
    }
}

/**
 * Edit subject (teacher)
 */
function editSubject(subjectId) {
    alert('Edit subject: ' + subjectId + ' (Demo mode)');
}
