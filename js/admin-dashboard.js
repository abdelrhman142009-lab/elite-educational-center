/**
 * ELITE EDUCATIONAL CENTER - ADMIN DASHBOARD MODULE
 * Complete admin management system
 */

document.addEventListener('DOMContentLoaded', function() {
    // Protect page - admin only
    protectPage(['admin', 'super_admin']);
    updateHeaderUser();
    initializeAdminDashboard();
});

/**
 * Initialize admin dashboard
 */
function initializeAdminDashboard() {
    loadQuickStats();
    loadPlatformStats();
    loadRecentActivity();
    loadAllStudents();
    loadAllTeachers();
    loadSubjectsOverview();
    loadRevenueOverview();
    loadSupportTickets();
    setupSuperAdminForm();
    setupSearchFilters();
}

/**
 * Switch between tabs
 */
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected tab
    const selectedTab = document.getElementById(`tab-${tabName}`);
    if (selectedTab) {
        selectedTab.classList.add('active');
    }
    
    // Activate button
    event.target.classList.add('active');
}

/**
 * Load quick stats
 */
function loadQuickStats() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const students = users.filter(u => u.role === 'student');
    const teachers = users.filter(u => u.role === 'teacher');
    const activeTeachers = teachers.filter(t => t.status === 'active');
    const pendingApprovals = users.filter(u => u.status === 'pending').length;
    
    // Calculate total revenue
    let totalRevenue = 0;
    students.forEach(student => {
        if (student.subscriptions && student.subscriptions.length > 0) {
            student.subscriptions.forEach(subId => {
                const subject = getSubjectById(subId);
                if (subject) {
                    totalRevenue += subject.price;
                }
            });
        }
    });

    // Calculate active subscriptions
    let activeSubscriptions = 0;
    students.forEach(student => {
        if (student.subscriptions) {
            activeSubscriptions += student.subscriptions.length;
        }
    });

    const stats = [
        { label: 'Total Students', value: students.length, icon: '👥', color: 'primary', key: 'adminDash.totalStudents' },
        { label: 'Active Teachers', value: activeTeachers.length, icon: '👨‍🏫', color: 'success', key: 'adminDash.activeTeachers' },
        { label: 'Pending Approvals', value: pendingApprovals, icon: '⏳', color: 'warning', key: 'adminDash.pendingApprovals' },
        { label: 'Active Subscriptions', value: activeSubscriptions, icon: '📊', color: 'info', key: 'adminDash.activeSubscriptions' },
        { label: 'Total Revenue', value: `${totalRevenue.toLocaleString()} EGP`, icon: '💰', color: 'success', key: 'adminDash.totalRevenue' },
        { label: 'Total Subjects', value: SUBJECTS.length, icon: '📚', color: 'secondary', key: 'adminDash.totalSubjects' }
    ];

    const container = document.getElementById('quickStats');
    if (container) {
        container.innerHTML = stats.map(stat => `
            <div class="stat-card ${stat.color}">
                <div class="stat-icon">${stat.icon}</div>
                <div class="stat-content">
                    <div class="stat-label" data-translate="${stat.key}">${stat.label}</div>
                    <div class="stat-number">${stat.value}</div>
                </div>
            </div>
        `).join('');
        
        // Update translations
        if (typeof LanguageManager !== 'undefined') {
            LanguageManager.updateTranslatableElements();
        }
    }
}

/**
 * Load platform statistics
 */
function loadPlatformStats() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const students = users.filter(u => u.role === 'student');
    
    // Calculate stats by grade
    const gradeStats = {};
    students.forEach(student => {
        const grade = student.grade || 'Unknown';
        if (!gradeStats[grade]) {
            gradeStats[grade] = 0;
        }
        gradeStats[grade]++;
    });

    const container = document.getElementById('platformStats');
    if (container) {
        let html = '<h4 style="margin-bottom: 1rem;">Students by Grade</h4>';
        html += '<div style="display: grid; gap: 1rem;">';
        
        Object.keys(gradeStats).forEach(grade => {
            html += `
                <div style="display: flex; justify-content: space-between; padding: 0.75rem; background: var(--card-bg); border-radius: 5px;">
                    <span><strong>${grade}</strong></span>
                    <span>${gradeStats[grade]} students</span>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
}

/**
 * Load recent activity
 */
function loadRecentActivity() {
    const container = document.getElementById('recentActivity');
    if (!container) return;

    const activities = [
        { type: 'user', text: 'New student registered: Ahmed Mohamed', time: '5 minutes ago', icon: '👤' },
        { type: 'approval', text: 'Teacher approved: Sara Ali', time: '1 hour ago', icon: '✅' },
        { type: 'subscription', text: 'New subscription: Grade 10 - Mathematics', time: '2 hours ago', icon: '💳' },
        { type: 'support', text: 'Support ticket resolved: #1234', time: '3 hours ago', icon: '💬' },
        { type: 'payment', text: 'Payment received: 500 EGP', time: '5 hours ago', icon: '💰' }
    ];

    container.innerHTML = activities.map(activity => `
        <div style="display: flex; align-items: center; gap: 1rem; padding: 1rem; border-bottom: 1px solid var(--border-color);">
            <span style="font-size: 1.5rem;">${activity.icon}</span>
            <div style="flex: 1;">
                <div>${activity.text}</div>
                <small class="text-muted">${activity.time}</small>
            </div>
        </div>
    `).join('');
}

/**
 * Load all students
 */
function loadAllStudents() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const students = users.filter(u => u.role === 'student');
    
    const container = document.getElementById('studentsTable');
    if (!container) return;

    if (students.length === 0) {
        container.innerHTML = '<p class="text-muted">No students found</p>';
        return;
    }

    let html = '<table style="width: 100%;">';
    html += '<thead><tr><th>Name</th><th>Email</th><th>Grade</th><th>Subscriptions</th><th>Status</th><th>Actions</th></tr></thead>';
    html += '<tbody>';

    students.forEach(student => {
        const subsCount = student.subscriptions ? student.subscriptions.length : 0;
        html += `
            <tr>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.educationLevel} - ${student.grade}</td>
                <td>${subsCount} subjects</td>
                <td><span class="badge badge-${student.status === 'active' ? 'success' : 'danger'}">${student.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="viewStudentDetails(${student.id})">View Details</button>
                    <button class="btn btn-sm btn-${student.status === 'active' ? 'danger' : 'success'}" onclick="toggleUserStatus(${student.id})">
                        ${student.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Load all teachers
 */
function loadAllTeachers() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const teachers = users.filter(u => u.role === 'teacher');
    
    const container = document.getElementById('teachersTable');
    if (!container) return;

    if (teachers.length === 0) {
        container.innerHTML = '<p class="text-muted">No teachers found</p>';
        return;
    }

    let html = '<table style="width: 100%;">';
    html += '<thead><tr><th>Name</th><th>Email</th><th>Teaching Subjects</th><th>Students</th><th>Status</th><th>Actions</th></tr></thead>';
    html += '<tbody>';

    teachers.forEach(teacher => {
        const subjects = teacher.teachingSubjects || [];
        const subjectNames = subjects.map(id => {
            const subject = getSubjectById(id);
            return subject ? subject.name : 'Unknown';
        }).join(', ');

        // Count students for this teacher
        const students = users.filter(u => {
            if (u.role !== 'student' || !u.subscriptions) return false;
            return u.subscriptions.some(subId => subjects.includes(subId));
        });

        html += `
            <tr>
                <td>${teacher.name}</td>
                <td>${teacher.email}</td>
                <td>${subjectNames || 'None'}</td>
                <td>${students.length} students</td>
                <td><span class="badge badge-${teacher.status === 'active' ? 'success' : teacher.status === 'pending' ? 'warning' : 'danger'}">${teacher.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="viewTeacherDetails(${teacher.id})">View Details</button>
                    ${teacher.status === 'pending' ? `<button class="btn btn-sm btn-success" onclick="approveTeacher(${teacher.id})">Approve</button>` : ''}
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Load subjects overview
 */
function loadSubjectsOverview() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const students = users.filter(u => u.role === 'student');
    
    const container = document.getElementById('subjectsOverview');
    if (!container) return;

    // Calculate stats for each subject
    const subjectStats = SUBJECTS.map(subject => {
        const subscribedStudents = students.filter(s => 
            s.subscriptions && s.subscriptions.includes(subject.id)
        ).length;

        const revenue = subscribedStudents * subject.price;

        return {
            ...subject,
            subscribedStudents,
            revenue
        };
    }).sort((a, b) => b.subscribedStudents - a.subscribedStudents);

    let html = '<table style="width: 100%;">';
    html += '<thead><tr><th>Subject</th><th>Teacher</th><th>Grade</th><th>Students</th><th>Price</th><th>Revenue</th></tr></thead>';
    html += '<tbody>';

    subjectStats.forEach(subject => {
        html += `
            <tr>
                <td>${subject.icon} ${subject.name}</td>
                <td>${subject.teacher}</td>
                <td>${subject.educationLevel} - ${subject.grade}</td>
                <td><strong>${subject.subscribedStudents}</strong></td>
                <td>${subject.price} EGP</td>
                <td><strong>${subject.revenue.toLocaleString()} EGP</strong></td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Load revenue overview
 */
function loadRevenueOverview() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const students = users.filter(u => u.role === 'student');
    
    const container = document.getElementById('revenueOverview');
    if (!container) return;

    // Calculate revenue by grade
    const revenueByGrade = {};
    let totalRevenue = 0;

    students.forEach(student => {
        if (student.subscriptions && student.subscriptions.length > 0) {
            const grade = student.grade || 'Unknown';
            if (!revenueByGrade[grade]) {
                revenueByGrade[grade] = 0;
            }

            student.subscriptions.forEach(subId => {
                const subject = getSubjectById(subId);
                if (subject) {
                    revenueByGrade[grade] += subject.price;
                    totalRevenue += subject.price;
                }
            });
        }
    });

    let html = '<div style="margin-bottom: 2rem;">';
    html += `<h4>Total Revenue: <span style="color: var(--success-color);">${totalRevenue.toLocaleString()} EGP</span></h4>`;
    html += '</div>';

    html += '<h4 style="margin-bottom: 1rem;">Revenue by Grade</h4>';
    html += '<table style="width: 100%;">';
    html += '<thead><tr><th>Grade</th><th>Revenue</th><th>Percentage</th></tr></thead>';
    html += '<tbody>';

    Object.keys(revenueByGrade).sort((a, b) => revenueByGrade[b] - revenueByGrade[a]).forEach(grade => {
        const revenue = revenueByGrade[grade];
        const percentage = ((revenue / totalRevenue) * 100).toFixed(1);
        
        html += `
            <tr>
                <td><strong>${grade}</strong></td>
                <td>${revenue.toLocaleString()} EGP</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 0.5rem;">
                        <div style="flex: 1; height: 8px; background: var(--border-color); border-radius: 4px; overflow: hidden;">
                            <div style="width: ${percentage}%; height: 100%; background: var(--success-color);"></div>
                        </div>
                        <span>${percentage}%</span>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

/**
 * Load support tickets
 */
function loadSupportTickets() {
    const tickets = JSON.parse(localStorage.getItem('supportTickets')) || [];
    
    const container = document.getElementById('supportTickets');
    if (!container) return;

    if (tickets.length === 0) {
        container.innerHTML = '<p class="text-muted">No support tickets</p>';
        return;
    }

    renderTickets(tickets);
}

/**
 * Render tickets
 */
function renderTickets(tickets) {
    const container = document.getElementById('supportTickets');
    if (!container) return;

    let html = '';
    tickets.forEach(ticket => {
        const statusColor = {
            'open': 'warning',
            'in-progress': 'info',
            'resolved': 'success',
            'escalated': 'danger'
        }[ticket.status] || 'secondary';

        html += `
            <div class="card" style="margin-bottom: 1rem;">
                <div class="card-header" style="display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>Ticket #${ticket.id}</strong> - ${ticket.subject}
                        <br><small class="text-muted">From: ${ticket.userName} (${ticket.userEmail})</small>
                    </div>
                    <span class="badge badge-${statusColor}">${ticket.status}</span>
                </div>
                <div class="card-body">
                    <p>${ticket.message}</p>
                    <small class="text-muted">Created: ${new Date(ticket.createdAt).toLocaleString()}</small>
                    
                    <div style="margin-top: 1rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                        ${ticket.status === 'open' ? `
                            <button class="btn btn-sm btn-primary" onclick="updateTicketStatus(${ticket.id}, 'in-progress')">Start Working</button>
                        ` : ''}
                        ${ticket.status === 'in-progress' ? `
                            <button class="btn btn-sm btn-success" onclick="updateTicketStatus(${ticket.id}, 'resolved')">Mark Resolved</button>
                        ` : ''}
                        ${ticket.status !== 'escalated' && ticket.status !== 'resolved' ? `
                            <button class="btn btn-sm btn-danger" onclick="escalateToSuperAdmin(${ticket.id})">Escalate to Super Admin</button>
                        ` : ''}
                        <button class="btn btn-sm btn-secondary" onclick="viewTicketDetails(${ticket.id})">View Details</button>
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

/**
 * Filter tickets
 */
function filterTickets() {
    const filter = document.getElementById('ticketFilter').value;
    const tickets = JSON.parse(localStorage.getItem('supportTickets')) || [];
    
    let filtered = tickets;
    if (filter !== 'all') {
        filtered = tickets.filter(t => t.status === filter);
    }
    
    renderTickets(filtered);
}

/**
 * Update ticket status
 */
function updateTicketStatus(ticketId, newStatus) {
    const tickets = JSON.parse(localStorage.getItem('supportTickets')) || [];
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex !== -1) {
        tickets[ticketIndex].status = newStatus;
        tickets[ticketIndex].updatedAt = new Date().toISOString();
        localStorage.setItem('supportTickets', JSON.stringify(tickets));
        
        showAlert(`Ticket #${ticketId} status updated to ${newStatus}`, 'success');
        loadSupportTickets();
    }
}

/**
 * Escalate ticket to super admin
 */
function escalateToSuperAdmin(ticketId) {
    showConfirm('Are you sure you want to escalate this ticket to Super Admin?', () => {
        const tickets = JSON.parse(localStorage.getItem('supportTickets')) || [];
        const ticketIndex = tickets.findIndex(t => t.id === ticketId);
        
        if (ticketIndex !== -1) {
            tickets[ticketIndex].status = 'escalated';
            tickets[ticketIndex].escalatedAt = new Date().toISOString();
            tickets[ticketIndex].escalatedBy = auth.getCurrentUser().id;
            localStorage.setItem('supportTickets', JSON.stringify(tickets));
            
            showAlert('Ticket escalated to Super Admin', 'success');
            loadSupportTickets();
        }
    });
}

/**
 * View student details
 */
function viewStudentDetails(studentId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const student = users.find(u => u.id === studentId);
    
    if (!student) return;

    const subscriptions = student.subscriptions || [];
    const subjectsList = subscriptions.map(id => {
        const subject = getSubjectById(id);
        return subject ? subject.name : 'Unknown';
    }).join(', ');

    showAlert(`
        <strong>${student.name}</strong><br>
        Email: ${student.email}<br>
        Grade: ${student.educationLevel} - ${student.grade}<br>
        Subscriptions: ${subjectsList || 'None'}<br>
        Status: ${student.status}
    `, 'info');
}

/**
 * View teacher details
 */
function viewTeacherDetails(teacherId) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const teacher = users.find(u => u.id === teacherId);
    
    if (!teacher) return;

    const subjects = teacher.teachingSubjects || [];
    const subjectsList = subjects.map(id => {
        const subject = getSubjectById(id);
        return subject ? subject.name : 'Unknown';
    }).join(', ');

    // Count students
    const students = users.filter(u => {
        if (u.role !== 'student' || !u.subscriptions) return false;
        return u.subscriptions.some(subId => subjects.includes(subId));
    });

    showAlert(`
        <strong>${teacher.name}</strong><br>
        Email: ${teacher.email}<br>
        Teaching: ${subjectsList || 'None'}<br>
        Students: ${students.length}<br>
        Status: ${teacher.status}
    `, 'info');
}

/**
 * Toggle user status
 */
function toggleUserStatus(userId) {
    const result = auth.toggleUserStatus(userId);
    
    if (result.success) {
        showAlert('User status updated', 'success');
        loadAllStudents();
        loadAllTeachers();
        loadQuickStats();
    } else {
        showAlert(result.message, 'danger');
    }
}

/**
 * Approve teacher
 */
function approveTeacher(teacherId) {
    showConfirm('Approve this teacher?', () => {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const teacherIndex = users.findIndex(u => u.id === teacherId);
        
        if (teacherIndex !== -1) {
            users[teacherIndex].status = 'active';
            users[teacherIndex].approvedAt = new Date().toISOString();
            users[teacherIndex].approvedBy = auth.getCurrentUser().id;
            localStorage.setItem('users', JSON.stringify(users));
            
            showAlert('Teacher approved successfully!', 'success');
            loadAllTeachers();
            loadQuickStats();
        }
    });
}

/**
 * Setup super admin form
 */
function setupSuperAdminForm() {
    const form = document.getElementById('superAdminForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();

        const issueData = {
            id: Date.now(),
            type: document.getElementById('issueType').value,
            priority: document.getElementById('issuePriority').value,
            subject: document.getElementById('issueSubject').value,
            description: document.getElementById('issueDescription').value,
            adminId: auth.getCurrentUser().id,
            adminName: auth.getCurrentUser().name,
            createdAt: new Date().toISOString(),
            status: 'pending'
        };

        // Save to localStorage
        const superAdminIssues = JSON.parse(localStorage.getItem('superAdminIssues')) || [];
        superAdminIssues.push(issueData);
        localStorage.setItem('superAdminIssues', JSON.stringify(superAdminIssues));

        showAlert('Issue sent to Super Admin successfully!', 'success');
        form.reset();
    });
}

/**
 * Setup search filters
 */
function setupSearchFilters() {
    const searchStudents = document.getElementById('searchStudents');
    if (searchStudents) {
        searchStudents.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const rows = document.querySelectorAll('#studentsTable table tbody tr');
            
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });
    }

    const searchTeachers = document.getElementById('searchTeachers');
    if (searchTeachers) {
        searchTeachers.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const rows = document.querySelectorAll('#teachersTable table tbody tr');
            
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchTerm) ? '' : 'none';
            });
        });
    }
}

/**
 * View ticket details
 */
function viewTicketDetails(ticketId) {
    window.location.href = `support-tickets.html?ticket=${ticketId}`;
}

/**
 * Get subject by ID helper
 */
function getSubjectById(id) {
    if (typeof SUBJECTS === 'undefined') return null;
    return SUBJECTS.find(s => s.id === id);
}
