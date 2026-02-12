/**
 * ELITE EDUCATIONAL CENTER - ROUTE PROTECTION MODULE
 * Handles page-level access control and status validation
 */

/**
 * Protect authenticated pages with status and role checks
 * Call this at the top of every authenticated page
 */
function protectAuthenticatedPage(allowedRoles = null) {
    const user = auth.getCurrentUser();

    // Check if user is logged in
    if (!user) {
        sessionStorage.setItem('redirectAfterLogin', window.location.href);
        window.location.href = 'login.html';
        return false;
    }

    // Check user status
    if (user.status === 'pending') {
        showAlert('Your account is pending approval. Please wait for admin to approve your account.', 'warning');
        setTimeout(() => {
            auth.logout();
        }, 3000);
        return false;
    }

    if (user.status === 'rejected') {
        showAlert('Your account application was rejected. Please contact support for more information.', 'danger');
        setTimeout(() => {
            auth.logout();
        }, 3000);
        return false;
    }

    if (user.status === 'inactive') {
        showAlert('Your account has been deactivated. Please contact support.', 'danger');
        setTimeout(() => {
            auth.logout();
        }, 3000);
        return false;
    }

    // Check role-based access
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        showAlert('You do not have permission to access this page.', 'danger');
        setTimeout(() => {
            redirectToRoleDashboard(user.role);
        }, 2000);
        return false;
    }

    return true;
}

/**
 * Redirect user to their role-specific dashboard
 */
function redirectToRoleDashboard(role) {
    switch (role) {
        case 'admin':
            window.location.href = 'support-tickets.html';
            break;
        case 'teacher':
            window.location.href = 'dashboard.html';
            break;
        case 'student':
            window.location.href = 'dashboard.html';
            break;
        default:
            window.location.href = 'index.html';
    }
}

/**
 * Check if user can access specific content
 */
function canAccessContent(contentType, contentId) {
    const user = auth.getCurrentUser();
    if (!user) return false;

    // Admin can access everything
    if (user.role === 'admin') return true;

    // Teacher can access their teaching subjects
    if (user.role === 'teacher') {
        if (contentType === 'subject') {
            return user.teachingSubjects && user.teachingSubjects.includes(parseInt(contentId));
        }
        return true;
    }

    // Student can access subscribed subjects in their grade
    if (user.role === 'student') {
        if (contentType === 'subject') {
            const subject = getSubjectById(parseInt(contentId));
            if (!subject) return false;

            // Check if subject is in student's grade
            const isInGrade = subject.educationLevel === user.educationLevel && 
                            (subject.grade === user.grade || subject.grade === 'All Grades');
            
            // Check if subscribed
            const isSubscribed = user.subscriptions && user.subscriptions.includes(parseInt(contentId));

            return isInGrade && isSubscribed;
        }
        return true;
    }

    return false;
}

/**
 * Hide UI elements based on role
 */
function hideElementsByRole(selector, allowedRoles) {
    const user = auth.getCurrentUser();
    if (!user) return;

    const elements = document.querySelectorAll(selector);
    elements.forEach(el => {
        if (!allowedRoles.includes(user.role)) {
            el.style.display = 'none';
        }
    });
}

/**
 * Show UI elements based on role
 */
function showElementsByRole(selector, allowedRoles) {
    const user = auth.getCurrentUser();
    if (!user) return;

    const elements = document.querySelectorAll(selector);
    elements.forEach(el => {
        if (allowedRoles.includes(user.role)) {
            el.style.display = '';
        } else {
            el.style.display = 'none';
        }
    });
}

/**
 * Get subject by ID (helper function)
 */
function getSubjectById(id) {
    if (typeof SUBJECTS === 'undefined') return null;
    return SUBJECTS.find(s => s.id === id);
}
