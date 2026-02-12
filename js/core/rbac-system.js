/**
 * ============================================================================
 * ELITE EDUCATIONAL CENTER - RBAC SYSTEM (REBUILT FROM SCRATCH)
 * Role-Based Access Control - Professional Implementation
 * ============================================================================
 * 
 * This is a complete rebuild of the roles system with clean architecture.
 * Preserves all UI settings (navbar, language, theme, RTL, responsive).
 * 
 * @version 2.0.0
 * @author Elite Educational Center
 */

const RBACSystem = (function() {
    'use strict';

    // ========================================================================
    // ROLE DEFINITIONS
    // ========================================================================
    
    const ROLES = Object.freeze({
        SUPER_ADMIN: 'super_admin',
        ADMIN: 'admin',
        TEACHER: 'teacher',
        STUDENT: 'student'
    });

    // ========================================================================
    // ROLE HIERARCHY (Higher number = More power)
    // ========================================================================
    
    const ROLE_HIERARCHY = Object.freeze({
        [ROLES.SUPER_ADMIN]: 100,
        [ROLES.ADMIN]: 75,
        [ROLES.TEACHER]: 50,
        [ROLES.STUDENT]: 25
    });

    // ========================================================================
    // PERMISSIONS MAP
    // ========================================================================
    
    const PERMISSIONS = Object.freeze({
        // Super Admin Permissions
        [ROLES.SUPER_ADMIN]: [
            'system.manage',
            'admin.approve',
            'admin.manage',
            'teacher.approve',
            'teacher.manage',
            'student.manage',
            'subject.manage',
            'subscription.manage',
            'live.manage',
            'analytics.view_all',
            'support.manage',
            'settings.manage',
            'user.delete',
            'data.export',
            'platform.configure'
        ],
        
        // Admin Permissions
        [ROLES.ADMIN]: [
            'teacher.approve',
            'teacher.manage',
            'student.manage',
            'subject.manage',
            'subscription.manage',
            'live.manage',
            'analytics.view',
            'support.manage',
            'user.activate',
            'user.deactivate',
            'revenue.view'
        ],
        
        // Teacher Permissions
        [ROLES.TEACHER]: [
            'video.upload',
            'video.manage_own',
            'exam.create',
            'exam.manage_own',
            'live.schedule',
            'live.manage_own',
            'student.view_own',
            'analytics.view_own',
            'content.manage_own',
            'grade.submit'
        ],
        
        // Student Permissions
        [ROLES.STUDENT]: [
            'subject.view',
            'video.watch',
            'exam.take',
            'live.join',
            'support.create',
            'progress.view_own',
            'profile.edit_own'
        ]
    });

    // ========================================================================
    // ROUTE ACCESS MAP
    // ========================================================================
    
    const ROUTE_MAP = Object.freeze({
        // Public routes (no authentication required)
        public: [
            'index.html',
            'about.html',
            'courses.html',
            'teachers.html',
            'contact.html',
            'login.html',
            'register.html',
            'privacy-policy.html',
            'terms.html',
            'refund-policy.html'
        ],
        
        // Student routes
        [ROLES.STUDENT]: [
            'dashboard.html',
            'subjects.html',
            'videos.html',
            'exams.html',
            'student-live.html',
            'support-tickets.html',
            'settings.html'
        ],
        
        // Teacher routes
        [ROLES.TEACHER]: [
            'teacher-dashboard.html',
            'teacher-videos.html',
            'teacher-exams.html',
            'teacher-live.html',
            'teacher-students.html',
            'teacher-content.html',
            'settings.html',
            'support-tickets.html'
        ],
        
        // Admin routes
        [ROLES.ADMIN]: [
            'admin-dashboard.html',
            'admin-approvals.html',
            'admin-users.html',
            'admin-subjects.html',
            'admin-live.html',
            'admin-analytics.html',
            'admin-support.html',
            'settings.html'
        ],
        
        // Super Admin routes (inherits all admin routes + extra)
        [ROLES.SUPER_ADMIN]: [
            'admin-dashboard.html',
            'admin-approvals.html',
            'admin-users.html',
            'admin-subjects.html',
            'admin-live.html',
            'admin-analytics.html',
            'admin-support.html',
            'super-admin-panel.html',
            'system-settings.html',
            'settings.html'
        ]
    });

    // ========================================================================
    // DASHBOARD MAP
    // ========================================================================
    
    const DASHBOARD_MAP = Object.freeze({
        [ROLES.SUPER_ADMIN]: 'admin-dashboard.html',
        [ROLES.ADMIN]: 'admin-dashboard.html',
        [ROLES.TEACHER]: 'teacher-dashboard.html',
        [ROLES.STUDENT]: 'dashboard.html'
    });

    // ========================================================================
    // STATUS DEFINITIONS
    // ========================================================================
    
    const USER_STATUS = Object.freeze({
        ACTIVE: 'active',
        PENDING: 'pending',
        REJECTED: 'rejected',
        INACTIVE: 'inactive'
    });

    // ========================================================================
    // CORE FUNCTIONS
    // ========================================================================

    /**
     * Check if user has specific permission
     */
    function hasPermission(user, permission) {
        if (!user || !user.role) return false;
        
        const rolePermissions = PERMISSIONS[user.role] || [];
        return rolePermissions.includes(permission);
    }

    /**
     * Check if user has any of the specified permissions
     */
    function hasAnyPermission(user, permissions) {
        if (!user || !user.role) return false;
        return permissions.some(perm => hasPermission(user, perm));
    }

    /**
     * Check if user has all specified permissions
     */
    function hasAllPermissions(user, permissions) {
        if (!user || !user.role) return false;
        return permissions.every(perm => hasPermission(user, perm));
    }

    /**
     * Check if user role is higher than or equal to specified role
     */
    function hasRoleLevel(user, role) {
        if (!user || !user.role) return false;
        
        const userLevel = ROLE_HIERARCHY[user.role] || 0;
        const requiredLevel = ROLE_HIERARCHY[role] || 0;
        
        return userLevel >= requiredLevel;
    }

    /**
     * Check if user can access specific page
     */
    function canAccessPage(user, pageName) {
        // Extract filename from path
        const fileName = pageName.split('/').pop().split('?')[0];
        
        // Public pages accessible to all
        if (ROUTE_MAP.public.includes(fileName)) {
            return true;
        }
        
        // Not logged in - only public pages
        if (!user || !user.role) {
            return false;
        }
        
        // Check user status
        if (user.status !== USER_STATUS.ACTIVE) {
            return false;
        }
        
        // Get allowed pages for role
        const allowedPages = ROUTE_MAP[user.role] || [];
        
        return allowedPages.includes(fileName);
    }

    /**
     * Get dashboard URL for user role
     */
    function getDashboardURL(role) {
        return DASHBOARD_MAP[role] || 'index.html';
    }

    /**
     * Redirect to role-specific dashboard
     */
    function redirectToDashboard(role) {
        const dashboard = getDashboardURL(role);
        const currentPage = window.location.pathname.split('/').pop();
        
        if (currentPage !== dashboard) {
            window.location.href = dashboard;
        }
    }

    /**
     * Check if user can manage another user
     */
    function canManageUser(currentUser, targetUser) {
        if (!currentUser || !targetUser) return false;
        
        const currentLevel = ROLE_HIERARCHY[currentUser.role] || 0;
        const targetLevel = ROLE_HIERARCHY[targetUser.role] || 0;
        
        // Can only manage users with lower hierarchy
        return currentLevel > targetLevel;
    }

    /**
     * Check if user can approve another user
     */
    function canApproveUser(currentUser, targetUser) {
        if (!currentUser || !targetUser) return false;
        
        // Super Admin can approve Admins
        if (currentUser.role === ROLES.SUPER_ADMIN && 
            targetUser.role === ROLES.ADMIN) {
            return hasPermission(currentUser, 'admin.approve');
        }
        
        // Admin can approve Teachers
        if (currentUser.role === ROLES.ADMIN && 
            targetUser.role === ROLES.TEACHER) {
            return hasPermission(currentUser, 'teacher.approve');
        }
        
        // Super Admin can approve Teachers too
        if (currentUser.role === ROLES.SUPER_ADMIN && 
            targetUser.role === ROLES.TEACHER) {
            return true;
        }
        
        return false;
    }

    // ========================================================================
    // ROUTE PROTECTION
    // ========================================================================

    /**
     * Protect current page - Main protection function
     */
    function protectPage(allowedRoles = null) {
        const user = auth.getCurrentUser();
        const currentPage = window.location.pathname.split('/').pop();
        
        // Public pages - allow access
        if (ROUTE_MAP.public.includes(currentPage)) {
            return true;
        }
        
        // Not logged in - redirect to login
        if (!user) {
            sessionStorage.setItem('redirectAfterLogin', window.location.href);
            window.location.href = 'login.html';
            return false;
        }
        
        // Check user status
        if (user.status === USER_STATUS.PENDING) {
            showStatusMessage('pending');
            return false;
        }
        
        if (user.status === USER_STATUS.REJECTED) {
            showStatusMessage('rejected');
            return false;
        }
        
        if (user.status === USER_STATUS.INACTIVE) {
            showStatusMessage('inactive');
            return false;
        }
        
        // Check specific roles if provided
        if (allowedRoles && Array.isArray(allowedRoles)) {
            if (!allowedRoles.includes(user.role)) {
                showAlert('Access denied. You do not have permission to view this page.', 'danger');
                setTimeout(() => redirectToDashboard(user.role), 2000);
                return false;
            }
        }
        
        // Check if user can access current page
        if (!canAccessPage(user, currentPage)) {
            showAlert('Access denied. Redirecting to your dashboard...', 'warning');
            setTimeout(() => redirectToDashboard(user.role), 1500);
            return false;
        }
        
        return true;
    }

    /**
     * Show status-specific message
     */
    function showStatusMessage(status) {
        const messages = {
            pending: 'Your account is pending approval. Please wait for admin approval.',
            rejected: 'Your account was rejected. Please contact support.',
            inactive: 'Your account is inactive. Please contact support.'
        };
        
        showAlert(messages[status] || 'Account status issue', 'warning');
        
        setTimeout(() => {
            auth.logout();
        }, 3000);
    }

    // ========================================================================
    // UI PERMISSIONS
    // ========================================================================

    /**
     * Apply UI permissions to page elements
     */
    function applyUIPermissions(user) {
        if (!user) return;
        
        // Hide elements requiring specific permissions
        document.querySelectorAll('[data-permission]').forEach(element => {
            const required = element.getAttribute('data-permission');
            if (!hasPermission(user, required)) {
                element.style.display = 'none';
            }
        });
        
        // Hide elements requiring specific roles
        document.querySelectorAll('[data-role]').forEach(element => {
            const required = element.getAttribute('data-role').split(',').map(r => r.trim());
            if (!required.includes(user.role)) {
                element.style.display = 'none';
            }
        });
        
        // Show elements only for specific roles
        document.querySelectorAll('[data-show-for-role]').forEach(element => {
            const allowed = element.getAttribute('data-show-for-role').split(',').map(r => r.trim());
            element.style.display = allowed.includes(user.role) ? '' : 'none';
        });
    }

    /**
     * Update navigation based on role
     */
    function updateNavigation(user) {
        if (!user) return;
        
        const nav = document.querySelector('nav');
        if (!nav) return;
        
        const links = nav.querySelectorAll('a[href]');
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && !canAccessPage(user, href)) {
                link.style.display = 'none';
            }
        });
    }

    // ========================================================================
    // INITIALIZATION
    // ========================================================================

    /**
     * Initialize RBAC system
     */
    function init() {
        const user = auth.getCurrentUser();
        
        if (user) {
            applyUIPermissions(user);
            updateNavigation(user);
        }
    }

    // ========================================================================
    // PUBLIC API
    // ========================================================================

    return {
        // Constants
        ROLES,
        USER_STATUS,
        
        // Permission checks
        hasPermission,
        hasAnyPermission,
        hasAllPermissions,
        hasRoleLevel,
        
        // User management
        canManageUser,
        canApproveUser,
        
        // Route protection
        protectPage,
        canAccessPage,
        getDashboardURL,
        redirectToDashboard,
        
        // UI
        applyUIPermissions,
        updateNavigation,
        
        // Initialization
        init
    };

})();

// ============================================================================
// AUTO-INITIALIZE
// ============================================================================

if (typeof window !== 'undefined') {
    window.RBACSystem = RBACSystem;
    
    // Auto-init on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => RBACSystem.init());
    } else {
        RBACSystem.init();
    }
}

// ============================================================================
// BACKWARD COMPATIBILITY
// ============================================================================

// Keep old RBAC object for backward compatibility
window.RBAC = RBACSystem;

// Keep old protectPage function
window.protectPage = RBACSystem.protectPage;
