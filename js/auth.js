/**
 * ELITE EDUCATIONAL CENTER - AUTHENTICATION MODULE
 * Handles user authentication, role management, and localStorage
 */

// ============================================================================
// MOCK DATA & INITIALIZATION
// ============================================================================

const MOCK_USERS = [
    {
        id: 1,
        name: 'Super Admin',
        email: 'superadmin@elitecenter.com',
        password: 'superadmin123',
        role: 'super_admin',
        status: 'active',
        createdAt: '2024-01-01T00:00:00.000Z'
    },
    {
        id: 2,
        name: 'Ahmed Student',
        email: 'student@elitecenter.com',
        password: 'password123',
        role: 'student',
        status: 'active',
        subscriptions: [1, 2, 3], // Subject IDs
        educationLevel: 'Secondary',
        grade: '10',
        createdAt: '2024-01-15T00:00:00.000Z'
    },
    {
        id: 3,
        name: 'Fatima Teacher',
        email: 'teacher@elitecenter.com',
        password: 'password123',
        role: 'teacher',
        status: 'active',
        teachingSubjects: [1, 2, 4],
        educationLevel: 'Secondary',
        createdAt: '2024-01-10T00:00:00.000Z'
    },
    {
        id: 4,
        name: 'Admin User',
        email: 'admin@elitecenter.com',
        password: 'password123',
        role: 'admin',
        status: 'active',
        createdAt: '2024-01-05T00:00:00.000Z'
    },
    {
        id: 5,
        name: 'Sara Student',
        email: 'sara@elitecenter.com',
        password: 'password123',
        role: 'student',
        status: 'active',
        subscriptions: [2, 4],
        educationLevel: 'Preparatory',
        grade: '8',
        createdAt: '2024-01-20T00:00:00.000Z'
    }
];

const EDUCATION_LEVELS = {
    'Primary': ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6'],
    'Preparatory': ['Grade 7', 'Grade 8', 'Grade 9'],
    'Secondary': ['Grade 10', 'Grade 11', 'Grade 12'],
    'Foundation': ['Year 1', 'Year 2', 'Year 3']
};

// ============================================================================
// AUTHENTICATION FUNCTIONS
// ============================================================================

class AuthManager {
    constructor() {
        this.currentUser = this.loadUser();
        this.initializeStorage();
    }

    /**
     * Initialize localStorage with mock data if empty
     */
    initializeStorage() {
        if (!localStorage.getItem('users')) {
            localStorage.setItem('users', JSON.stringify(MOCK_USERS));
        }
        if (!localStorage.getItem('currentUser')) {
            this.currentUser = null;
        }
    }

    /**
     * Login user
     */
    login(email, password) {
        try {
            const users = JSON.parse(localStorage.getItem('users')) || MOCK_USERS;
            const user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                return { success: false, message: 'Invalid email or password' };
            }

            // Check if account is pending approval
            if (user.status === 'pending') {
                return { 
                    success: false, 
                    message: 'Your account is pending approval. Please wait for admin to approve your account.',
                    isPending: true
                };
            }

            // Check if account is rejected
            if (user.status === 'rejected') {
                return { 
                    success: false, 
                    message: 'Your account application was rejected. Please contact support for more information.'
                };
            }

            // Check if account is inactive
            if (user.status === 'inactive') {
                return { success: false, message: 'Your account has been deactivated. Please contact support.' };
            }

            // Save current user
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.currentUser = user;

            return { success: true, user: user };
        } catch (error) {
            console.error('Login error:', error);
            return { success: false, message: 'An error occurred during login' };
        }
    }

    /**
     * Logout user
     */
    logout() {
        showConfirm('Are you sure you want to logout?', () => {
            // Clear all session data
            localStorage.removeItem('currentUser');
            sessionStorage.clear();
            this.currentUser = null;
            
            showAlert('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 500);
        });
    }

    /**
     * Load current user from localStorage
     */
    loadUser() {
        try {
            const user = JSON.parse(localStorage.getItem('currentUser'));
            return user && user !== null ? user : null;
        } catch (error) {
            return null;
        }
    }

    /**
     * Check if user is logged in
     */
    isLoggedIn() {
        return this.currentUser !== null;
    }

    /**
     * Get current user
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Check if user has specific role
     */
    hasRole(role) {
        return this.currentUser && this.currentUser.role === role;
    }

    /**
     * Check if user has one of multiple roles
     */
    hasAnyRole(roles) {
        return this.currentUser && roles.includes(this.currentUser.role);
    }

    /**
     * Register new user (for students)
     */
    register(userData) {
        try {
            const users = JSON.parse(localStorage.getItem('users')) || MOCK_USERS;

            // Check if email already exists
            if (users.find(u => u.email === userData.email)) {
                return { success: false, message: 'Email already registered' };
            }

            const newUser = {
                id: Math.max(...users.map(u => u.id)) + 1,
                name: userData.name,
                email: userData.email,
                password: userData.password,
                role: 'student',
                status: 'active',
                subscriptions: [],
                educationLevel: userData.educationLevel,
                grade: userData.grade
            };

            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));

            return { success: true, user: newUser };
        } catch (error) {
            console.error('Registration error:', error);
            return { success: false, message: 'An error occurred during registration' };
        }
    }

    /**
     * Update user subscription
     */
    updateSubscription(subjectIds) {
        if (!this.currentUser || this.currentUser.role !== 'student') {
            return { success: false, message: 'Only students can subscribe' };
        }

        try {
            const users = JSON.parse(localStorage.getItem('users'));
            const userIndex = users.findIndex(u => u.id === this.currentUser.id);

            if (userIndex === -1) {
                return { success: false, message: 'User not found' };
            }

            // Initialize subscriptionDetails if not exists
            if (!users[userIndex].subscriptionDetails) {
                users[userIndex].subscriptionDetails = {};
            }

            // Update subscriptions with dates
            subjectIds.forEach(subjectId => {
                if (!users[userIndex].subscriptionDetails[subjectId]) {
                    users[userIndex].subscriptionDetails[subjectId] = {
                        subscribedAt: new Date().toISOString(),
                        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
                    };
                }
            });

            users[userIndex].subscriptions = subjectIds;
            localStorage.setItem('users', JSON.stringify(users));
            
            this.currentUser.subscriptions = subjectIds;
            this.currentUser.subscriptionDetails = users[userIndex].subscriptionDetails;
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));

            return { success: true, message: 'Subscriptions updated' };
        } catch (error) {
            console.error('Update subscription error:', error);
            return { success: false, message: 'An error occurred' };
        }
    }

    /**
     * Check if subscription is expired
     */
    isSubscriptionExpired(subjectId) {
        if (!this.currentUser || !this.currentUser.subscriptionDetails) return false;
        
        const details = this.currentUser.subscriptionDetails[subjectId];
        if (!details) return false;
        
        return new Date(details.expiresAt) < new Date();
    }

    /**
     * Get subscription expiry date
     */
    getSubscriptionExpiry(subjectId) {
        if (!this.currentUser || !this.currentUser.subscriptionDetails) return null;
        
        const details = this.currentUser.subscriptionDetails[subjectId];
        return details ? details.expiresAt : null;
    }

    /**
     * Check if student is subscribed to subject
     */
    isSubscribedToSubject(subjectId) {
        if (!this.currentUser) return false;
        if (this.currentUser.role === 'teacher' || this.currentUser.role === 'admin') return true;
        if (this.currentUser.role === 'student') {
            return this.currentUser.subscriptions && 
                   this.currentUser.subscriptions.includes(parseInt(subjectId));
        }
        return false;
    }

    /**
     * Get all users (admin only)
     */
    getAllUsers() {
        if (!this.hasRole('admin')) {
            return { success: false, message: 'Admin access required' };
        }

        try {
            const users = JSON.parse(localStorage.getItem('users')) || MOCK_USERS;
            return { success: true, users: users };
        } catch (error) {
            return { success: false, message: 'Error fetching users' };
        }
    }

    /**
     * Toggle user status (admin only)
     */
    toggleUserStatus(userId) {
        if (!this.hasRole('admin')) {
            return { success: false, message: 'Admin access required' };
        }

        try {
            const users = JSON.parse(localStorage.getItem('users'));
            const user = users.find(u => u.id === userId);

            if (!user) {
                return { success: false, message: 'User not found' };
            }

            user.status = user.status === 'active' ? 'inactive' : 'active';
            localStorage.setItem('users', JSON.stringify(users));

            return { success: true, user: user };
        } catch (error) {
            return { success: false, message: 'Error updating user status' };
        }
    }

    /**
     * Update user subscription (admin only)
     */
    updateUserSubscription(userId, subjectIds) {
        if (!this.hasRole('admin')) {
            return { success: false, message: 'Admin access required' };
        }

        try {
            const users = JSON.parse(localStorage.getItem('users'));
            const user = users.find(u => u.id === userId);

            if (!user) {
                return { success: false, message: 'User not found' };
            }

            user.subscriptions = subjectIds;
            localStorage.setItem('users', JSON.stringify(users));

            return { success: true, user: user };
        } catch (error) {
            return { success: false, message: 'Error updating subscription' };
        }
    }
}

/**
 * Create global auth instance
 */
const auth = new AuthManager();

/**
 * Protect page - redirect to login if not authenticated
 * Uses RBAC system for advanced permission checking
 */
function protectPage(allowedRoles = null) {
    // Use RBAC system if available
    if (typeof RBAC !== 'undefined') {
        return RBAC.protectPage(allowedRoles);
    }

    // Fallback to basic protection
    if (!auth.isLoggedIn()) {
        sessionStorage.setItem('redirectAfterLogin', window.location.href);
        window.location.href = 'login.html';
        return false;
    }

    if (allowedRoles && !auth.hasAnyRole(allowedRoles)) {
        showAlert('You do not have permission to access this page', 'danger');
        setTimeout(() => {
            const user = auth.getCurrentUser();
            const dashboards = {
                'super_admin': 'admin-dashboard.html',
                'admin': 'admin-dashboard.html',
                'teacher': 'teacher-dashboard.html',
                'student': 'dashboard.html'
            };
            window.location.href = dashboards[user.role] || 'dashboard.html';
        }, 2000);
        return false;
    }

    return true;
}

/**
 * Redirect logged-in users away from login page
 */
function redirectIfLoggedIn() {
    if (auth.isLoggedIn()) {
        const redirect = sessionStorage.getItem('redirectAfterLogin') || 'dashboard.html';
        sessionStorage.removeItem('redirectAfterLogin');
        window.location.href = redirect;
        return true;
    }
    return false;
}

/**
 * Update header with user info
 */
function updateHeaderUser() {
    const user = auth.getCurrentUser();
    if (!user) return;

    const userNameEl = document.getElementById('userName');
    const userRoleEl = document.getElementById('userRole');

    if (userNameEl) userNameEl.textContent = user.name;
    if (userRoleEl) userRoleEl.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
}

/**
 * Show alert message
 */
function showAlert(message, type = 'info') {
    let alertContainer = document.getElementById('alertContainer');
    if (!alertContainer) {
        alertContainer = document.createElement('div');
        alertContainer.id = 'alertContainer';
        alertContainer.style.position = 'fixed';
        alertContainer.style.top = '100px';
        alertContainer.style.right = '20px';
        alertContainer.style.zIndex = '9999';
        document.body.appendChild(alertContainer);
    }

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    alert.style.minWidth = '300px';
    alert.style.marginBottom = '10px';
    alert.style.animation = 'slideInRight 0.3s ease-out';

    alertContainer.appendChild(alert);

    setTimeout(() => {
        alert.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => alert.remove(), 300);
    }, 4000);
}

/**
 * Show loading spinner
 */
function showLoading(message = 'Loading...') {
    const existing = document.getElementById('loadingOverlay');
    if (existing) return;

    const overlay = document.createElement('div');
    overlay.id = 'loadingOverlay';
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        flex-direction: column;
        gap: 1rem;
    `;
    
    overlay.innerHTML = `
        <div class="spinner"></div>
        <div style="color: white; font-size: 1.1rem;">${message}</div>
    `;
    
    document.body.appendChild(overlay);
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.remove();
    }
}

/**
 * Show confirmation dialog
 */
function showConfirm(message, onConfirm, onCancel = null) {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;
    
    const dialog = document.createElement('div');
    dialog.style.cssText = `
        background: white;
        padding: 2rem;
        border-radius: 8px;
        max-width: 400px;
        text-align: center;
    `;
    
    dialog.innerHTML = `
        <p style="margin-bottom: 2rem; font-size: 1.1rem;">${message}</p>
        <div style="display: flex; gap: 1rem; justify-content: center;">
            <button class="btn btn-outline" id="cancelBtn">Cancel</button>
            <button class="btn btn-primary" id="confirmBtn">Confirm</button>
        </div>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    
    document.getElementById('confirmBtn').onclick = () => {
        overlay.remove();
        if (onConfirm) onConfirm();
    };
    
    document.getElementById('cancelBtn').onclick = () => {
        overlay.remove();
        if (onCancel) onCancel();
    };
}
