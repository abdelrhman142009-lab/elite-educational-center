/**
 * ============================================================================
 * ELITE EDUCATIONAL CENTER - AUTHENTICATION SYSTEM (REBUILT)
 * Professional authentication with clean architecture
 * ============================================================================
 */

const AuthSystem = (function() {
    'use strict';

    // ========================================================================
    // AUTHENTICATION FUNCTIONS
    // ========================================================================

    /**
     * Login user
     */
    function login(email, password) {
        try {
            // Get user by email
            const user = UserManager.getUserByEmail(email);
            
            if (!user) {
                return {
                    success: false,
                    message: 'Invalid email or password'
                };
            }
            
            // Check password
            if (user.password !== password) {
                return {
                    success: false,
                    message: 'Invalid email or password'
                };
            }
            
            // Check user status
            if (user.status === 'pending') {
                return {
                    success: false,
                    message: 'Your account is pending approval. Please wait for admin to approve your account.',
                    status: 'pending'
                };
            }
            
            if (user.status === 'rejected') {
                return {
                    success: false,
                    message: 'Your account was rejected. Please contact support for more information.',
                    status: 'rejected'
                };
            }
            
            if (user.status === 'inactive') {
                return {
                    success: false,
                    message: 'Your account is inactive. Please contact support.',
                    status: 'inactive'
                };
            }
            
            // Update last login
            UserManager.updateLastLogin(user.id);
            
            // Set current user
            UserManager.setCurrentUser(user);
            
            // Get redirect URL
            const redirectURL = getRedirectURL(user.role);
            
            return {
                success: true,
                user: user,
                redirectURL: redirectURL,
                message: 'Login successful'
            };
            
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                message: 'An error occurred during login'
            };
        }
    }

    /**
     * Logout user
     */
    function logout() {
        UserManager.clearCurrentUser();
        window.location.href = 'index.html';
    }

    /**
     * Register new user
     */
    function register(userData) {
        try {
            // Validate required fields
            if (!userData.name || !userData.email || !userData.password) {
                return {
                    success: false,
                    message: 'Please fill all required fields'
                };
            }
            
            // Validate email format
            if (!isValidEmail(userData.email)) {
                return {
                    success: false,
                    message: 'Invalid email format'
                };
            }
            
            // Check if email exists
            if (UserManager.getUserByEmail(userData.email)) {
                return {
                    success: false,
                    message: 'Email already registered'
                };
            }
            
            // Set role (default to student for public registration)
            userData.role = userData.role || 'student';
            
            // Create user
            const result = UserManager.createUser(userData);
            
            if (!result.success) {
                return result;
            }
            
            // Auto-login for students
            if (userData.role === 'student') {
                UserManager.setCurrentUser(result.user);
                return {
                    success: true,
                    user: result.user,
                    redirectURL: 'dashboard.html',
                    message: 'Registration successful'
                };
            }
            
            // For other roles, require approval
            return {
                success: true,
                user: result.user,
                requiresApproval: true,
                message: 'Registration successful. Your account is pending approval.'
            };
            
        } catch (error) {
            console.error('Registration error:', error);
            return {
                success: false,
                message: 'An error occurred during registration'
            };
        }
    }

    /**
     * Check if user is logged in
     */
    function isLoggedIn() {
        const user = UserManager.getCurrentUser();
        return user !== null && user.status === 'active';
    }

    /**
     * Get current user
     */
    function getCurrentUser() {
        return UserManager.getCurrentUser();
    }

    /**
     * Check if user has specific role
     */
    function hasRole(role) {
        const user = getCurrentUser();
        return user && user.role === role;
    }

    /**
     * Check if user has any of specified roles
     */
    function hasAnyRole(roles) {
        const user = getCurrentUser();
        return user && roles.includes(user.role);
    }

    /**
     * Update current user profile
     */
    function updateProfile(updates) {
        const user = getCurrentUser();
        
        if (!user) {
            return {
                success: false,
                message: 'Not logged in'
            };
        }
        
        // Prevent changing critical fields
        delete updates.id;
        delete updates.role;
        delete updates.email;
        delete updates.createdAt;
        
        return UserManager.updateUser(user.id, updates);
    }

    /**
     * Change password
     */
    function changePassword(currentPassword, newPassword) {
        const user = getCurrentUser();
        
        if (!user) {
            return {
                success: false,
                message: 'Not logged in'
            };
        }
        
        // Verify current password
        if (user.password !== currentPassword) {
            return {
                success: false,
                message: 'Current password is incorrect'
            };
        }
        
        // Validate new password
        if (newPassword.length < 6) {
            return {
                success: false,
                message: 'Password must be at least 6 characters'
            };
        }
        
        // Update password
        return UserManager.updateUser(user.id, { password: newPassword });
    }

    // ========================================================================
    // HELPER FUNCTIONS
    // ========================================================================

    /**
     * Get redirect URL based on role
     */
    function getRedirectURL(role) {
        // Check if there's a saved redirect
        const savedRedirect = sessionStorage.getItem('redirectAfterLogin');
        if (savedRedirect) {
            sessionStorage.removeItem('redirectAfterLogin');
            return savedRedirect;
        }
        
        // Default redirects by role
        return RBACSystem.getDashboardURL(role);
    }

    /**
     * Validate email format
     */
    function isValidEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    /**
     * Redirect if already logged in
     */
    function redirectIfLoggedIn() {
        if (isLoggedIn()) {
            const user = getCurrentUser();
            const redirectURL = getRedirectURL(user.role);
            window.location.href = redirectURL;
            return true;
        }
        return false;
    }

    // ========================================================================
    // PUBLIC API
    // ========================================================================

    return {
        // Authentication
        login,
        logout,
        register,
        
        // Status checks
        isLoggedIn,
        getCurrentUser,
        hasRole,
        hasAnyRole,
        
        // Profile management
        updateProfile,
        changePassword,
        
        // Helpers
        redirectIfLoggedIn
    };

})();

// Export to window
if (typeof window !== 'undefined') {
    window.AuthSystem = AuthSystem;
    
    // Backward compatibility
    window.auth = {
        login: AuthSystem.login,
        logout: AuthSystem.logout,
        register: AuthSystem.register,
        isLoggedIn: AuthSystem.isLoggedIn,
        getCurrentUser: AuthSystem.getCurrentUser,
        hasRole: AuthSystem.hasRole,
        hasAnyRole: AuthSystem.hasAnyRole,
        updateProfile: AuthSystem.updateProfile,
        changePassword: AuthSystem.changePassword
    };
}
