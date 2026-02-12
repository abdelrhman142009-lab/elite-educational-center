/**
 * ELITE EDUCATIONAL CENTER - TEACHER DASHBOARD MODULE
 * Teacher management system
 */

document.addEventListener('DOMContentLoaded', function() {
    // Protect page - teacher only
    if (!protectAuthenticatedPage(['teacher'])) {
        return;
    }

    updateHeaderUser();
    initializeTeacherDashboard();
});

/**
 * Initialize teacher dashboard
 */
function initializeTeacherDashboard() {
    loadTeacherStats();
    loadMySubjects();
    loadMyStudents();
    loadStudentsPerformance();
    setupSearchFilter();
    populateSubjectFilter();
}

/**
 * Load teacher statistics
 */
function loadTeacherStats() {
    const teacher = auth.getCurrentUser();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const teachingSubjects = teacher.teachingSubjects || [];

    // Count students enrolled in teacher's subjects
    const myStudents = users.filter(u => {
        if (u.role !== 'student' || !u.subscriptions) return false;
        return u.subscriptions.some(subId => teachingSubjects.includes(subId));
    });

    // Count total videos (mock data for now)
    const totalVideos = teachingSubjects.length * 10; // Assume 10 videos per subject

    // Count total exams
    const totalExams = teachingSubjects.length * 2; // Assume 2 exams per subject

    // Calculate average student performance
    let totalScore = 0;
    let scoreCount = 0;
    myStudents.forEach(student => {
        for (let i = 1; i <= 8; i++) {
            const result = getExamResult(i, student.id);
            if (result) {
                totalScore += result.percentage;
                scoreCount++;
            }
        }
    });
    const avgPerformance = scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0;

    const stats = [
        { label: 'My Students', value: myStudents.length, icon: '👥', color: 'primary' },
        { label: 'Teaching Subjects', value: teachingSubjects.length, icon: '📚', color: 'success' },
        { label: 'Total Videos', value: totalVideos, icon: '🎥', color: 'info' },
        { label: 'Total Exams', value: totalExams, icon: '📝', color: 'warning' },
        { label: 'Avg Performance', value: `${avgPerformance}%`, icon: '📊', color: 'secondary' }
    ];

    const container = document.getElementById('teacherStats');
    if (container) {
        container.innerHTML = stats.map(stat => `
            <div class="stat-card ${stat.color}">
                <div class="stat-icon">${stat.icon}</div>
                <div class="stat-content">
                    <div class="stat-label">${stat.label}</div>
                    <div class="stat-number">${stat.value}</div>
                </div>
            </div>
        `).join('');
    }
}

/**
 * Load my subjects
 */
function loadMySubjects() {
    const teacher = auth.getCurrentUser();
    const teachingSubjects = teacher.teachingSubjects || [];
    const users = JSON.parse(localStorage.getItem('users')) || [];

    const container = document.getElementById('mySubjects');
    if (!container) return;

    if (teachingSubjects.length === 0) {
        container.innerHTML = '<p class="text-muted">No subjects assigned</p>';
        return;
    }

    const subjects = SUBJECTS.filter(s => teachingSubjects.includes(s.id));

    container.innerHTML = subjects.map(subject => {
        // Count students for this subject
        const studentsCount = users.filter(u => 
            u.role === 'student' && u.subscriptions && u.subscriptions.includes(subject.id)
        ).length;

        return `
            <div class="card subject-card">
                <div class="card-header">
                    <h3>${subject.icon} ${subject.name}</h3>
                </div>
                <div class="card-body">
                    <p><strong>Level:</strong> ${subject.educationLevel}</p>
                    <p><strong>Grade:</strong> ${subject.grade}</p>
                    <p><strong>Students:</strong> ${studentsCount}</p>
                    <p><strong>Videos:</strong> ${subject.videoCount}</p>
                    <p><strong>Exams:</strong> ${subject.examCount}</p>
                </div>
                <div class="card-footer">
                    <button class="btn btn-primary btn-sm" onclick="viewSubjectStudents(${subject.id})">View Students</button>
                    <button class="btn btn-secondary btn-sm" onclick="manageContent(${subject.id})">Manage Content</button>
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Load my students
 */
function loadMyStudents() {
    const teacher = auth.getCurrentUser();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const teachingSubjects = teacher.teachingSubjects || [];

    // Get all students enrolled in teacher's subjects
    const myStudents = users.filter(u => {
        if (u.role !== 'student' || !u.subscriptions) return false;
        return u.subscriptions.some(subId => teachingSubjects.includes(subId));
    });

    const container = document.getElementById('studentsTable');
    if (!container) return;

    if (myStudents.length === 0) {
        container.innerHTML = '<p class="text-muted">No students enrolled in your subjects yet</p>';
        return;
    }

    let html = '<table style="width: 100%;">';
    html += '<thead><tr><th>Name</th><th>Email</th><th>Grade</th><th>Enrolled Subjects</th><th>Actions</th></tr></thead>';
    html += '<tbody>';

    myStudents.forEach(student => {
        // Get enrolled subjects that match teacher's subjects
        const enrolledSubjects = student.subscriptions.filter(subId => 
            teachingSubjects.includes(subId)
        );

        const subjectNames = enrolledSubjects.map(id => {
            const subject = getSubjectById(id);
            return subject ? subject.name : 'Unknown';
        }).join(', ');

        html += `
            <tr class="student-row" data-student-id="${student.id}">
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.educationLevel} - ${student.grade}</td>
                <td>${subjectNames}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="viewStudentPerformance(${student.id})">View Performance</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Load students performance
 */
function loadStudentsPerformance() {
    const teacher = auth.getCurrentUser();
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const teachingSubjects = teacher.teachingSubjects || [];

    const myStudents = users.filter(u => {
        if (u.role !== 'student' || !u.subscriptions) return false;
        return u.subscriptions.some(subId => teachingSubjects.includes(subId));
    });

    const container = document.getElementById('performanceTable');
    if (!container) return;

    if (myStudents.length === 0) {
        container.innerHTML = '<p class="text-muted">No performance data available</p>';
        return;
    }

    let html = '<table style="width: 100%;">';
    html += '<thead><tr><th>Student</th><th>Subject</th><th>Videos Watched</th><th>Exams Taken</th><th>Avg Score</th><th>Status</th></tr></thead>';
    html += '<tbody>';

    myStudents.forEach(student => {
        teachingSubjects.forEach(subjectId => {
            if (!student.subscriptions.includes(subjectId)) return;

            const subject = getSubjectById(subjectId);
            if (!subject) return;

            // Calculate videos watched (mock data)
            const videosWatched = Math.floor(Math.random() * subject.videoCount);
            const videosProgress = Math.round((videosWatched / subject.videoCount) * 100);

            // Calculate exams data (mock data)
            const examsTaken = Math.floor(Math.random() * subject.examCount);
            const avgScore = examsTaken > 0 ? Math.floor(Math.random() * 40) + 60 : 0;

            const status = avgScore >= 80 ? 'Excellent' : avgScore >= 60 ? 'Good' : avgScore > 0 ? 'Needs Improvement' : 'Not Started';
            const statusColor = avgScore >= 80 ? 'success' : avgScore >= 60 ? 'info' : avgScore > 0 ? 'warning' : 'secondary';

            html += `
                <tr class="performance-row" data-subject-id="${subjectId}">
                    <td>${student.name}</td>
                    <td>${subject.name}</td>
                    <td>${videosWatched}/${subject.videoCount} (${videosProgress}%)</td>
                    <td>${examsTaken}/${subject.examCount}</td>
                    <td><strong>${avgScore > 0 ? avgScore + '%' : 'N/A'}</strong></td>
                    <td><span class="badge badge-${statusColor}">${status}</span></td>
                </tr>
            `;
        });
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Populate subject filter
 */
function populateSubjectFilter() {
    const teacher = auth.getCurrentUser();
    const teachingSubjects = teacher.teachingSubjects || [];
    const filter = document.getElementById('subjectFilter');
    
    if (!filter) return;

    teachingSubjects.forEach(subjectId => {
        const subject = getSubjectById(subjectId);
        if (subject) {
            const option = document.createElement('option');
            option.value = subjectId;
            option.textContent = subject.name;
            filter.appendChild(option);
        }
    });
}

/**
 * Filter by subject
 */
function filterBySubject() {
    const filter = document.getElementById('subjectFilter').value;
    const rows = document.querySelectorAll('.performance-row');
    
    rows.forEach(row => {
        if (filter === 'all') {
            row.style.display = '';
        } else {
            const subjectId = parseInt(row.getAttribute('data-subject-id'));
            row.style.display = subjectId === parseInt(filter) ? '' : 'none';
        }
    });
}

/**
 * Setup search filter
 */
function setupSearchFilter() {
    const searchInput = document.getElementById('searchStudents');
    if (!searchInput) return;

    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        const rows = document.querySelectorAll('.student-row');
        
        rows.forEach(row => {
            const text = row.textContent.toLowerCase();
            row.style.display = text.includes(searchTerm) ? '' : 'none';
        });
    });
}

/**
 * View subject students
 */
function viewSubjectStudents(subjectId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const subject = getSubjectById(subjectId);
    
    if (!subject) return;

    const students = users.filter(u => 
        u.role === 'student' && u.subscriptions && u.subscriptions.includes(subjectId)
    );

    if (students.length === 0) {
        showAlert(`No students enrolled in ${subject.name} yet`, 'info');
        return;
    }

    const studentsList = students.map(s => `• ${s.name} (${s.email})`).join('<br>');
    
    showAlert(`
        <strong>${subject.name} - Students (${students.length})</strong><br><br>
        ${studentsList}
    `, 'info');
}

/**
 * Manage content
 */
function manageContent(subjectId) {
    const subject = getSubjectById(subjectId);
    showAlert(`Content management for ${subject.name} coming soon!`, 'info');
    // TODO: Redirect to content management page
}

/**
 * View student performance
 */
function viewStudentPerformance(studentId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const student = users.find(u => u.id === studentId);
    const teacher = auth.getCurrentUser();
    
    if (!student) return;

    const teachingSubjects = teacher.teachingSubjects || [];
    const enrolledSubjects = student.subscriptions.filter(subId => 
        teachingSubjects.includes(subId)
    );

    let performanceHtml = `<strong>${student.name} - Performance Report</strong><br><br>`;
    performanceHtml += `<strong>Grade:</strong> ${student.educationLevel} - ${student.grade}<br><br>`;
    
    enrolledSubjects.forEach(subjectId => {
        const subject = getSubjectById(subjectId);
        if (!subject) return;

        // Mock performance data
        const videosWatched = Math.floor(Math.random() * subject.videoCount);
        const examsTaken = Math.floor(Math.random() * subject.examCount);
        const avgScore = examsTaken > 0 ? Math.floor(Math.random() * 40) + 60 : 0;

        performanceHtml += `
            <strong>${subject.name}:</strong><br>
            • Videos: ${videosWatched}/${subject.videoCount}<br>
            • Exams: ${examsTaken}/${subject.examCount}<br>
            • Average Score: ${avgScore > 0 ? avgScore + '%' : 'N/A'}<br><br>
        `;
    });

    showAlert(performanceHtml, 'info');
}

/**
 * Get exam result helper
 */
function getExamResult(examId, studentId) {
    const key = `exam_result_${examId}_${studentId || auth.getCurrentUser().id}`;
    return JSON.parse(localStorage.getItem(key));
}

/**
 * Get subject by ID helper
 */
function getSubjectById(id) {
    if (typeof SUBJECTS === 'undefined') return null;
    return SUBJECTS.find(s => s.id === id);
}
