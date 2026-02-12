/**
 * ELITE EDUCATIONAL CENTER - REGISTRATION MODULE
 * Handles user registration with role-based workflow
 */

let selectedRole = null;

// Grade mappings
const GRADE_MAPPINGS = {
    'Foundation': ['Year 1', 'Year 2'],
    'Primary': ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'],
    'Preparatory': ['Grade 7', 'Grade 8', 'Grade 9'],
    'Secondary': ['Grade 10', 'Grade 11', 'Grade 12']
};

// Available subjects for teachers
const AVAILABLE_SUBJECTS = [
    { id: 1, name: 'Mathematics' },
    { id: 2, name: 'English Language' },
    { id: 3, name: 'Arabic Language' },
    { id: 4, name: 'Science' },
    { id: 5, name: 'Physics' },
    { id: 6, name: 'Chemistry' },
    { id: 7, name: 'Biology' },
    { id: 8, name: 'History' },
    { id: 9, name: 'Geography' },
    { id: 10, name: 'Computer Science' }
];

/**
 * Initialize registration page
 */
window.addEventListener('DOMContentLoaded', function() {
    // Setup theme toggle
    const themeToggleNav = document.getElementById('themeToggleNav');
    if (themeToggleNav) {
        themeToggleNav.addEventListener('click', function() {
            const newTheme = ThemeManager.toggleTheme();
            updateThemeButton(newTheme);
        });
        updateThemeButton(ThemeManager.getTheme());
    }

    // Populate teacher subjects
    populateTeacherSubjects();

    // Setup form handlers
    setupFormHandlers();
});

/**
 * Update theme button
 */
function updateThemeButton(theme) {
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

/**
 * Select role
 */
function selectRole(role) {
    selectedRole = role;
    
    // Hide step 1
    document.getElementById('step1').style.display = 'none';
    
    // Show appropriate step 2
    document.getElementById(`step2-${role}`).style.display = 'block';
}

/**
 * Go back to role selection
 */
function goBack() {
    selectedRole = null;
    
    // Show step 1
    document.getElementById('step1').style.display = 'block';
    
    // Hide all step 2 forms
    document.getElementById('step2-student').style.display = 'none';
    document.getElementById('step2-teacher').style.display = 'none';
    document.getElementById('step2-admin').style.display = 'none';
}

/**
 * Update grades based on selected level
 */
function updateGrades() {
    const levelSelect = document.getElementById('studentLevel');
    const gradeSelect = document.getElementById('studentGrade');
    const selectedLevel = levelSelect.value;

    gradeSelect.innerHTML = '<option value="">Select Grade</option>';
    gradeSelect.disabled = !selectedLevel;

    if (selectedLevel && GRADE_MAPPINGS[selectedLevel]) {
        GRADE_MAPPINGS[selectedLevel].forEach(grade => {
            const option = document.createElement('option');
            option.value = grade;
            option.textContent = grade;
            gradeSelect.appendChild(option);
        });
    }
}

/**
 * Populate teacher subjects
 */
function populateTeacherSubjects() {
    const container = document.getElementById('teacherSubjects');
    if (!container) return;

    container.innerHTML = AVAILABLE_SUBJECTS.map(subject => `
        <div class="form-check">
            <input type="checkbox" id="subject-${subject.id}" name="teacherSubject" value="${subject.id}">
            <label for="subject-${subject.id}">${subject.name}</label>
        </div>
    `).join('');
}

/**
 * Setup form handlers
 */
function setupFormHandlers() {
    // Student form
    const studentForm = document.getElementById('studentForm');
    if (studentForm) {
        studentForm.addEventListener('submit', handleStudentRegistration);
    }

    // Teacher form
    const teacherForm = document.getElementById('teacherForm');
    if (teacherForm) {
        teacherForm.addEventListener('submit', handleTeacherRegistration);
    }

    // Admin form
    const adminForm = document.getElementById('adminForm');
    if (adminForm) {
        adminForm.addEventListener('submit', handleAdminRegistration);
    }
}

/**
 * Handle student registration
 */
function handleStudentRegistration(e) {
    e.preventDefault();

    const name = document.getElementById('studentName').value.trim();
    const email = document.getElementById('studentEmail').value.trim();
    const password = document.getElementById('studentPassword').value;
    const level = document.getElementById('studentLevel').value;
    const grade = document.getElementById('studentGrade').value;

    if (!name || !email || !password || !level || !grade) {
        showAlert('Please fill all required fields', 'danger');
        return;
    }

    showLoading('Creating your account...');

    setTimeout(() => {
        const result = AuthManager.registerStudent({
            name,
            email,
            password,
            educationLevel: level,
            grade
        });

        hideLoading();

        if (result.success) {
            showAlert('Account created successfully! Redirecting to login...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 2000);
        } else {
            showAlert(result.message, 'danger');
        }
    }, 1000);
}

/**
 * Handle teacher registration
 */
function handleTeacherRegistration(e) {
    e.preventDefault();

    const name = document.getElementById('teacherName').value.trim();
    const email = document.getElementById('teacherEmail').value.trim();
    const password = document.getElementById('teacherPassword').value;
    
    // Get selected subjects
    const checkboxes = document.querySelectorAll('input[name="teacherSubject"]:checked');
    const selectedSubjects = Array.from(checkboxes).map(cb => parseInt(cb.value));

    if (!name || !email || !password) {
        showAlert('Please fill all required fields', 'danger');
        return;
    }

    if (selectedSubjects.length === 0 || selectedSubjects.length > 2) {
        showAlert('Please select 1 or 2 subjects', 'danger');
        return;
    }

    showLoading('Submitting your application...');

    setTimeout(() => {
        const result = AuthManager.registerTeacher({
            name,
            email,
            password,
            subjects: selectedSubjects
        });

        hideLoading();

        if (result.success) {
            showAlert('Application submitted! Your account is pending admin approval. You will be notified via email.', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000);
        } else {
            showAlert(result.message, 'danger');
        }
    }, 1000);
}

/**
 * Handle admin registration
 */
function handleAdminRegistration(e) {
    e.preventDefault();

    const name = document.getElementById('adminName').value.trim();
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;
    const reason = document.getElementById('adminReason').value.trim();

    if (!name || !email || !password || !reason) {
        showAlert('Please fill all required fields', 'danger');
        return;
    }

    showLoading('Submitting your application...');

    setTimeout(() => {
        const result = AuthManager.registerAdmin({
            name,
            email,
            password,
            reason
        });

        hideLoading();

        if (result.success) {
            showAlert('Application submitted! Your account is pending super admin approval. You will be notified via email.', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000);
        } else {
            showAlert(result.message, 'danger');
        }
    }, 1000);
}

/**
 * Extended AuthManager with registration methods
 */
const AuthManager = {
    /**
     * Register student
     */
    registerStudent(data) {
        try {
            const users = JSON.parse(localStorage.getItem('users')) || [];

            // Check if email exists
            if (users.find(u => u.email === data.email)) {
                return { success: false, message: 'Email already registered' };
            }

            const newUser = {
                id: Date.now(),
                name: data.name,
                email: data.email,
                password: data.password,
                role: 'student',
                status: 'active',
                educationLevel: data.educationLevel,
                grade: data.grade,
                subscriptions: [],
                subscriptionDetails: {},
                createdAt: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            return { success: true, user: newUser };
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'An error occurred during registration' };
        }
    },

    /**
     * Register teacher (pending approval)
     */
    registerTeacher(data) {
        try {
            const users = JSON.parse(localStorage.getItem('users')) || [];

            // Check if email exists
            if (users.find(u => u.email === data.email)) {
                return { success: false, message: 'Email already registered' };
            }

            const newUser = {
                id: Date.now(),
                name: data.name,
                email: data.email,
                password: data.password,
                role: 'teacher',
                status: 'pending', // Pending approval
                teachingSubjects: data.subjects,
                createdAt: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            return { success: true, user: newUser };
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'An error occurred during registration' };
        }
    },

    /**
     * Register admin (pending approval)
     */
    registerAdmin(data) {
        try {
            const users = JSON.parse(localStorage.getItem('users')) || [];

            // Check if email exists
            if (users.find(u => u.email === data.email)) {
                return { success: false, message: 'Email already registered' };
            }

            const newUser = {
                id: Date.now(),
                name: data.name,
                email: data.email,
                password: data.password,
                role: 'admin',
                status: 'pending', // Pending approval
                reason: data.reason,
                createdAt: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            return { success: true, user: newUser };
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'An error occurred during registration' };
        }
    }
};
