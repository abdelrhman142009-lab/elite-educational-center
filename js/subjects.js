/**
 * ELITE EDUCATIONAL CENTER - SUBJECTS MODULE
 * Handles subject listing and subscription management
 */

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication and status
    const user = auth.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Check user status
    if (user.status !== 'active') {
        showAlert('Your account is not active. Please contact support.', 'danger');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
        return;
    }

    protectPage(['student', 'teacher', 'admin']);
    updateHeaderUser();
    initializeSubjectsPage();
});

/**
 * Initialize subjects page
 */
function initializeSubjectsPage() {
    const filterLevel = document.getElementById('filterLevel');
    const filterGrade = document.getElementById('filterGrade');
    const searchInput = document.getElementById('searchSubjects');

    // Populate level filter
    populateLevelFilter();
    
    loadSubjects();

    // Setup filters
    if (filterLevel) {
        filterLevel.addEventListener('change', function() {
            populateGradeFilter();
            filterSubjects();
        });
    }

    if (filterGrade) {
        filterGrade.addEventListener('change', filterSubjects);
    }

    if (searchInput) {
        searchInput.addEventListener('input', filterSubjects);
    }
}

/**
 * Populate level filter
 */
function populateLevelFilter() {
    const filterLevel = document.getElementById('filterLevel');
    if (!filterLevel) return;

    const levels = getAllEducationLevels();

    filterLevel.innerHTML = `<option value="">${t('common.all')} ${t('nav.courses')}</option>`;
    levels.forEach(level => {
        const option = document.createElement('option');
        option.value = level.id;
        // Use translation keys for levels
        const levelKey = `level.${level.id}`;
        option.textContent = t(levelKey);
        filterLevel.appendChild(option);
    });
}

/**
 * Populate grade filter based on selected level
 */
function populateGradeFilter() {
    const filterLevel = document.getElementById('filterLevel');
    const filterGrade = document.getElementById('filterGrade');
    
    if (!filterLevel || !filterGrade) return;

    const selectedLevel = filterLevel.value;

    filterGrade.innerHTML = `<option value="">${t('common.all')}</option>`;

    if (selectedLevel) {
        const grades = getGradesByLevel(selectedLevel);
        grades.forEach(grade => {
            const option = document.createElement('option');
            option.value = grade.id;
            // Extract grade number from ID (e.g., "grade-1" -> "1")
            const gradeNum = grade.id.split('-')[1];
            const gradeKey = `grade.${gradeNum}`;
            option.textContent = t(gradeKey);
            filterGrade.appendChild(option);
        });
    }
}

/**
 * Load and display subjects (filtered by role and grade)
 */
function loadSubjects() {
    const container = document.getElementById('subjectsContainer');
    const user = auth.getCurrentUser();
    
    if (!container) return;

    let filteredSubjects = SUBJECTS;

    // Filter subjects based on role
    if (user.role === 'student') {
        // Students only see subjects in their grade
        filteredSubjects = SUBJECTS.filter(s => 
            s.educationLevel === user.educationLevel && 
            (s.grade === user.grade || s.grade === 'All Grades')
        );
    } else if (user.role === 'teacher') {
        // Teachers only see their teaching subjects
        filteredSubjects = SUBJECTS.filter(s => 
            user.teachingSubjects && user.teachingSubjects.includes(s.id)
        );
    }
    // Admin sees all subjects

    if (filteredSubjects.length === 0) {
        container.innerHTML = '<div class="alert alert-info">No subjects available for your grade.</div>';
        return;
    }

    container.innerHTML = filteredSubjects.map(subject => {
        const isSubscribed = auth.isSubscribedToSubject(subject.id);
        const exam = EXAMS[subject.id];
        const examResult = getExamResult(subject.id);
        const bestScore = getBestExamScore(subject.id);
        const completionPercentage = getVideoCompletionPercentage(subject.id);
        
        // Check subscription expiry
        let expiryWarning = '';
        if (isSubscribed && user.role === 'student') {
            const expiryDate = auth.getSubscriptionExpiry(subject.id);
            if (expiryDate) {
                const daysLeft = getDaysUntilExpiry(expiryDate);
                if (daysLeft <= 7 && daysLeft > 0) {
                    expiryWarning = `<div class="alert alert-warning" style="margin-top: 1rem;">⚠️ Expires in ${daysLeft} days</div>`;
                } else if (daysLeft <= 0) {
                    expiryWarning = `<div class="alert alert-danger" style="margin-top: 1rem;">❌ Subscription expired</div>`;
                }
            }
        }

        // Show different UI for different roles
        let actionButtons = '';
        if (user.role === 'student') {
            actionButtons = isSubscribed ? `
                <button class="btn btn-secondary btn-sm" onclick="viewSubjectDetails(${subject.id})">View Details</button>
                <button class="btn btn-danger btn-sm" onclick="unsubscribeSubject(${subject.id})">Unsubscribe</button>
            ` : `
                <button class="btn btn-primary btn-sm" onclick="subscribeToSubject(${subject.id})">Subscribe (${subject.price} EGP)</button>
            `;
        } else if (user.role === 'teacher') {
            actionButtons = `
                <button class="btn btn-primary btn-sm" onclick="manageSubject(${subject.id})">Manage Content</button>
                <button class="btn btn-secondary btn-sm" onclick="viewSubjectDetails(${subject.id})">View Details</button>
            `;
        } else if (user.role === 'admin') {
            actionButtons = `
                <button class="btn btn-primary btn-sm" onclick="editSubject(${subject.id})">Edit Subject</button>
                <button class="btn btn-secondary btn-sm" onclick="viewSubjectDetails(${subject.id})">View Details</button>
            `;
        }

        return `
            <div class="subject-card" data-level="${subject.educationLevel}" data-grade="${subject.grade}" data-name="${subject.name}">
                <div class="subject-header">
                    <h3>${subject.icon} ${subject.name}</h3>
                </div>
                <div class="subject-body">
                    <p>${subject.description}</p>
                    <div class="subject-info">
                        <span><strong>Level:</strong> ${subject.educationLevel}</span>
                        <span><strong>Grade:</strong> ${subject.grade}</span>
                    </div>
                    <div class="subject-info">
                        <span><strong>Teacher:</strong> ${subject.teacher}</span>
                        ${user.role === 'student' ? `<span><strong>Price:</strong> ${subject.price} EGP/month</span>` : ''}
                    </div>
                    <div class="subject-info">
                        <span>📺 ${subject.videoCount} Videos</span>
                        <span>📝 ${subject.examCount} Exams</span>
                        <span>👥 ${subject.students} Students</span>
                    </div>
                    ${isSubscribed && user.role === 'student' ? `
                        <div class="alert alert-success" style="margin-top: 1rem;">
                            ✓ Subscribed ${completionPercentage > 0 ? `• ${completionPercentage}% videos completed` : ''}
                        </div>
                    ` : ''}
                    ${expiryWarning}
                    ${bestScore !== null && user.role === 'student' ? `<div class="alert alert-info" style="margin-top: 1rem;">Best exam score: <strong>${bestScore}%</strong></div>` : ''}
                </div>
                <div class="subject-footer">
                    ${actionButtons}
                </div>
            </div>
        `;
    }).join('');
}

/**
 * Filter subjects
 */
function filterSubjects() {
    const filterLevel = document.getElementById('filterLevel');
    const filterGrade = document.getElementById('filterGrade');
    const searchInput = document.getElementById('searchSubjects');
    const cards = document.querySelectorAll('.subject-card');

    const selectedLevel = filterLevel ? filterLevel.value : '';
    const selectedGrade = filterGrade ? filterGrade.value : '';
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';

    cards.forEach(card => {
        const level = card.getAttribute('data-level');
        const grade = card.getAttribute('data-grade');
        const name = card.getAttribute('data-name').toLowerCase();

        const matchLevel = !selectedLevel || level === selectedLevel;
        const matchGrade = !selectedGrade || grade === selectedGrade;
        const matchSearch = !searchTerm || name.includes(searchTerm);

        card.style.display = matchLevel && matchGrade && matchSearch ? '' : 'none';
    });
}

/**
 * Subscribe to subject
 */
function subscribeToSubject(subjectId) {
    const user = auth.getCurrentUser();

    if (!user || user.role !== 'student') {
        showAlert('Only students can subscribe', 'warning');
        return;
    }

    // Check for duplicate subscription
    if (user.subscriptions && user.subscriptions.includes(subjectId)) {
        showAlert('You are already subscribed to this subject', 'info');
        return;
    }

    const subject = getSubjectById(subjectId);
    
    // Use custom confirmation dialog
    showConfirm(
        `Subscribe to ${subject.name}?\n\nPrice: ${subject.price} EGP/month\nDuration: 30 days\n\nThis is a demo - no actual payment will be processed.`,
        () => {
            showLoading('Processing subscription...');
            
            // Simulate API delay
            setTimeout(() => {
                // Add subscription
                const newSubscriptions = [...(user.subscriptions || []), subjectId];
                const result = auth.updateSubscription(newSubscriptions);

                hideLoading();

                if (result.success) {
                    showAlert(`Successfully subscribed to ${subject.name}!`, 'success');
                    loadSubjects(); // Reload to update UI instantly
                } else {
                    showAlert(result.message, 'danger');
                }
            }, 800);
        }
    );
}

/**
 * Unsubscribe from subject
 */
function unsubscribeSubject(subjectId) {
    const user = auth.getCurrentUser();
    const subject = getSubjectById(subjectId);

    showConfirm(
        `Are you sure you want to unsubscribe from ${subject.name}?\n\nYou will lose access to all videos and exams for this subject.`,
        () => {
            showLoading('Processing...');
            
            setTimeout(() => {
                const newSubscriptions = user.subscriptions.filter(id => id !== subjectId);
                const result = auth.updateSubscription(newSubscriptions);

                hideLoading();

                if (result.success) {
                    showAlert(`Unsubscribed from ${subject.name}`, 'success');
                    loadSubjects(); // Reload to update UI instantly
                } else {
                    showAlert(result.message, 'danger');
                }
            }, 500);
        }
    );
}

/**
 * View subject details
 */
function viewSubjectDetails(subjectId) {
    window.location.href = `videos.html?subject=${subjectId}`;
}

/**
 * Manage subject (teacher)
 */
function manageSubject(subjectId) {
    showAlert('Teacher content management coming soon!', 'info');
    // TODO: Redirect to teacher management page
    // window.location.href = `teacher-manage.html?subject=${subjectId}`;
}

/**
 * Edit subject (admin)
 */
function editSubject(subjectId) {
    showAlert('Admin subject editing coming soon!', 'info');
    // TODO: Redirect to admin edit page
    // window.location.href = `admin-edit-subject.html?subject=${subjectId}`;
}
