/**
 * ADMIN SYSTEM - COMPLETE ADMIN MANAGEMENT
 * Separate module for all admin functionality
 */

const AdminSystem = {
    /**
     * Initialize admin system
     */
    init() {
        this.loadUsers();
        this.setupEventListeners();
    },

    /**
     * Load all users
     */
    loadUsers() {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        
        // Load students
        const students = users.filter(u => u.role === 'student');
        this.renderStudents(students);
        
        // Load teachers
        const teachers = users.filter(u => u.role === 'teacher');
        this.renderTeachers(teachers);
        
        // Load admins
        const admins = users.filter(u => u.role === 'admin' || u.role === 'super_admin');
        this.renderAdmins(admins);
    },

    /**
     * Render students table
     */
    renderStudents(students) {
        const container = document.getElementById('studentsContent');
        if (!container) return;

        if (students.length === 0) {
            container.innerHTML = '<p class="text-muted" data-translate="adminUsers.noStudents">No students found</p>';
            return;
        }

        let html = '<div class="table-responsive"><table><thead><tr>';
        html += '<th data-translate="adminUsers.name">Name</th>';
        html += '<th data-translate="adminUsers.email">Email</th>';
        html += '<th data-translate="adminUsers.grade">Grade</th>';
        html += '<th data-translate="adminUsers.subscriptions">Subscriptions</th>';
        html += '<th data-translate="adminUsers.status">Status</th>';
        html += '<th data-translate="adminUsers.actions">Actions</th>';
        html += '</tr></thead><tbody>';

        students.forEach(student => {
            const subsCount = student.subscriptions ? student.subscriptions.length : 0;
            const statusClass = student.status === 'active' ? 'success' : 'danger';
            
            html += `
                <tr>
                    <td>${student.name}</td>
                    <td>${student.email}</td>
                    <td>${student.grade || 'N/A'}</td>
                    <td>${subsCount}</td>
                    <td><span class="badge badge-${statusClass}">${student.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="AdminSystem.viewUser(${student.id})" data-translate="adminUsers.view">View</button>
                        <button class="btn btn-sm btn-${student.status === 'active' ? 'danger' : 'success'}" onclick="AdminSystem.toggleStatus(${student.id})">
                            ${student.status === 'active' ? '<span data-translate="adminUsers.deactivate">Deactivate</span>' : '<span data-translate="adminUsers.activate">Activate</span>'}
                        </button>
                    </td>
                </tr>
            `;
        });

        html += '</tbody></table></div>';
        container.innerHTML = html;
        
        if (typeof LanguageManager !== 'undefined') {
            LanguageManager.updateTranslatableElements();
        }
    },

    /**
     * Render teachers table
     */
    renderTeachers(teachers) {
        const container = document.getElementById('teachersContent');
        if (!container) return;

        if (teachers.length === 0) {
            container.innerHTML = '<p class="text-muted" data-translate="adminUsers.noTeachers">No teachers found</p>';
            return;
        }

        let html = '<div class="table-responsive"><table><thead><tr>';
        html += '<th data-translate="adminUsers.name">Name</th>';
        html += '<th data-translate="adminUsers.email">Email</th>';
        html += '<th data-translate="adminUsers.subjects">Subjects</th>';
        html += '<th data-translate="adminUsers.status">Status</th>';
        html += '<th data-translate="adminUsers.actions">Actions</th>';
        html += '</tr></thead><tbody>';

        teachers.forEach(teacher => {
            const subjects = teacher.teachingSubjects || [];
            const subjectNames = subjects.map(id => {
                const subject = this.getSubjectById(id);
                return subject ? subject.name : 'Unknown';
            }).join(', ');
            
            const statusClass = teacher.status === 'active' ? 'success' : teacher.status === 'pending' ? 'warning' : 'danger';
            
            html += `
                <tr>
                    <td>${teacher.name}</td>
                    <td>${teacher.email}</td>
                    <td>${subjectNames || 'None'}</td>
                    <td><span class="badge badge-${statusClass}">${teacher.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="AdminSystem.viewUser(${teacher.id})" data-translate="adminUsers.view">View</button>
                        ${teacher.status === 'pending' ? `<button class="btn btn-sm btn-success" onclick="AdminSystem.approveTeacher(${teacher.id})" data-translate="adminUsers.approve">Approve</button>` : ''}
                        ${teacher.status === 'active' ? `<button class="btn btn-sm btn-danger" onclick="AdminSystem.toggleStatus(${teacher.id})" data-translate="adminUsers.deactivate">Deactivate</button>` : ''}
                    </td>
                </tr>
            `;
        });

        html += '</tbody></table></div>';
        container.innerHTML = html;
        
        if (typeof LanguageManager !== 'undefined') {
            LanguageManager.updateTranslatableElements();
        }
    },

    /**
     * Render admins table
     */
    renderAdmins(admins) {
        const container = document.getElementById('adminsContent');
        if (!container) return;

        if (admins.length === 0) {
            container.innerHTML = '<p class="text-muted" data-translate="adminUsers.noAdmins">No admins found</p>';
            return;
        }

        let html = '<div class="table-responsive"><table><thead><tr>';
        html += '<th data-translate="adminUsers.name">Name</th>';
        html += '<th data-translate="adminUsers.email">Email</th>';
        html += '<th data-translate="adminUsers.role">Role</th>';
        html += '<th data-translate="adminUsers.status">Status</th>';
        html += '<th data-translate="adminUsers.actions">Actions</th>';
        html += '</tr></thead><tbody>';

        admins.forEach(admin => {
            const statusClass = admin.status === 'active' ? 'success' : admin.status === 'pending' ? 'warning' : 'danger';
            const currentUser = auth.getCurrentUser();
            const canManage = currentUser.role === 'super_admin' && admin.role !== 'super_admin';
            
            html += `
                <tr>
                    <td>${admin.name}</td>
                    <td>${admin.email}</td>
                    <td><span class="badge badge-primary">${admin.role}</span></td>
                    <td><span class="badge badge-${statusClass}">${admin.status}</span></td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="AdminSystem.viewUser(${admin.id})" data-translate="adminUsers.view">View</button>
                        ${canManage && admin.status === 'pending' ? `<button class="btn btn-sm btn-success" onclick="AdminSystem.approveAdmin(${admin.id})" data-translate="adminUsers.approve">Approve</button>` : ''}
                    </td>
                </tr>
            `;
        });

        html += '</tbody></table></div>';
        container.innerHTML = html;
        
        if (typeof LanguageManager !== 'undefined') {
            LanguageManager.updateTranslatableElements();
        }
    },

    /**
     * View user details
     */
    viewUser(userId) {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.id === userId);
        
        if (!user) {
            showAlert('User not found', 'error');
            return;
        }

        let details = `<div style="text-align: left;">`;
        details += `<h3>${user.name}</h3>`;
        details += `<p><strong>Email:</strong> ${user.email}</p>`;
        details += `<p><strong>Role:</strong> ${user.role}</p>`;
        details += `<p><strong>Status:</strong> ${user.status}</p>`;
        
        if (user.role === 'student') {
            details += `<p><strong>Grade:</strong> ${user.grade || 'N/A'}</p>`;
            const subsCount = user.subscriptions ? user.subscriptions.length : 0;
            details += `<p><strong>Subscriptions:</strong> ${subsCount}</p>`;
        }
        
        if (user.role === 'teacher') {
            const subjects = user.teachingSubjects || [];
            const subjectNames = subjects.map(id => {
                const subject = this.getSubjectById(id);
                return subject ? subject.name : 'Unknown';
            }).join(', ');
            details += `<p><strong>Teaching:</strong> ${subjectNames || 'None'}</p>`;
        }
        
        details += `</div>`;
        
        showAlert(details, 'info');
    },

    /**
     * Toggle user status
     */
    toggleStatus(userId) {
        const result = auth.toggleUserStatus(userId);
        
        if (result.success) {
            showAlert('User status updated', 'success');
            this.loadUsers();
        } else {
            showAlert(result.message, 'error');
        }
    },

    /**
     * Approve teacher
     */
    approveTeacher(teacherId) {
        showConfirm('Approve this teacher?', () => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const teacherIndex = users.findIndex(u => u.id === teacherId);
            
            if (teacherIndex !== -1) {
                users[teacherIndex].status = 'active';
                users[teacherIndex].approvedAt = new Date().toISOString();
                users[teacherIndex].approvedBy = auth.getCurrentUser().id;
                localStorage.setItem('users', JSON.stringify(users));
                
                showAlert('Teacher approved successfully!', 'success');
                this.loadUsers();
            }
        });
    },

    /**
     * Approve admin
     */
    approveAdmin(adminId) {
        const currentUser = auth.getCurrentUser();
        if (currentUser.role !== 'super_admin') {
            showAlert('Only Super Admin can approve admins', 'error');
            return;
        }

        showConfirm('Approve this admin?', () => {
            const users = JSON.parse(localStorage.getItem('users')) || [];
            const adminIndex = users.findIndex(u => u.id === adminId);
            
            if (adminIndex !== -1) {
                users[adminIndex].status = 'active';
                users[adminIndex].approvedAt = new Date().toISOString();
                users[adminIndex].approvedBy = currentUser.id;
                localStorage.setItem('users', JSON.stringify(users));
                
                showAlert('Admin approved successfully!', 'success');
                this.loadUsers();
            }
        });
    },

    /**
     * Get subject by ID
     */
    getSubjectById(id) {
        if (typeof SUBJECTS === 'undefined') return null;
        return SUBJECTS.find(s => s.id === id);
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Search students
        const searchStudents = document.getElementById('searchStudents');
        if (searchStudents) {
            searchStudents.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const rows = document.querySelectorAll('#studentsContent table tbody tr');
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    row.style.display = text.includes(searchTerm) ? '' : 'none';
                });
            });
        }

        // Search teachers
        const searchTeachers = document.getElementById('searchTeachers');
        if (searchTeachers) {
            searchTeachers.addEventListener('input', (e) => {
                const searchTerm = e.target.value.toLowerCase();
                const rows = document.querySelectorAll('#teachersContent table tbody tr');
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    row.style.display = text.includes(searchTerm) ? '' : 'none';
                });
            });
        }
    }
};

/**
 * Switch user tabs
 */
function switchUserTab(tabName) {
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

// Initialize on page load
if (document.getElementById('studentsContent') || document.getElementById('teachersContent')) {
    window.addEventListener('DOMContentLoaded', function() {
        AdminSystem.init();
    });
}
