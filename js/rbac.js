/**
 * ROLE-BASED ACCESS CONTROL (RBAC) SYSTEM
 * Professional implementation with route protection and permissions
 */

const RBAC = {
    // Define all roles and their hierarchy
    ROLES: {
        SUPER_ADMIN: 'super_admin',
        ADMIN: 'admin',
        TEACHER: 'teacher',
        STUDENT: 'student'
    },

    // Define role hierarchy (higher number = more permissions)
    ROLE_HIERARCHY: {
        'super_admin': 4,
        'admin': 3,
        'teacher': 2,
        'student': 1
    },

    // Define permissions for each role
    PERMISSIONS: {
        'super_admin': [
            'manage_admins',
            'manage_teachers',
            'manage_students',
            'manage_subjects',
            'manage_subscriptions',
            'manage_live_classes',
            'view_analytics',
            'manage_settings',
            'access_support',
            'approve_admins',
            'approve_teachers',
            'delete_users',
            'view_all_data'
        ],
        'admin': [
            'manage_teachers',
            'manage_students',
            'manage_subjects',
            'manage_subscriptions',
            'manage_live_classes',
            'view_analytics',
            'access_support',
            'approve_teachers',
            'view_reports'
        ],
        'teacher': [
            'upload_videos',
            'create_exams',
            'schedule_live_classes',
            'view_own_students',
            'view_own_analytics',
            'manage_own_content',
            'grade_exams'
        ],
        'student': [
            'view_subjects',
            'watch_videos',
            'take_exams',
            'join_live_classes',
            'open_support_tickets',
            'view_own_progress'
        ]
    },

    // Define which pages each role can access
    ROUTE_ACCESS: {
        // Public pages (no authentication required)
        'public': [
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

        // Student pages
        'student': [
            'dashboard.html',
            'subjects.html',
            'videos.html',
            'exams.html',
            'live-classes.html',
            'support-tickets.html',
            'settings.html'
        ],

        // Teacher pages
        'teacher': [
            'teacher-dashboard.html',
            'live-classes.html',
            'teacher-students.html',
            'teacher-content.html',
            'settings.html',
            'support-tickets.html'
        ],

        // Admin pages
        'admin': [
            'admin-dashboard.html',
            'admin-approvals.html',
            'admin-users.html',
            'admin-revenue.html',
            'live-classes.html',
            'support-tickets.html',
            'settings.html'
        ],

        // Super Admin pages (has access to everything)
        'super_admin': [
            'admin-dashboard.html',
            'admin-approvals.html',
            'admin-users.html',
            'admin-revenue.html',
            'live-classes.html',
            'support-tickets.html',
            'settings.html',
            'super-admin-panel.html'
        ]
    },

    /**
     * Check if user has a specific permission
     */
    hasPermission(user, permission) {
        if (!user || !user.role) return false;
        
        const rolePermissions = this.PERMISSIONS[user.role] || [];
        return rolePermissions.includes(permission);
    },

    /**
     * Check if user has any of the specified permissions
     */
    hasAnyPermission(user, permissions) {
        if (!user || !user.role) return false;
        
        return permissions.some(permission => this.hasPermission(user, permission));
    },

    /**
     * Check if user has all of the specified permissions
     */
    hasAllPermissions(user, permissions) {
        if (!user || !user.role) return false;
        
        return permissions.every(permission => this.hasPermission(user, permission));
    },

    /**
     * Check if user's role is higher than or equal to specified role
     */
    hasRoleOrHigher(user, role) {
        if (!user || !user.role) return false;
        
        const userLevel = this.ROLE_HIERARCHY[user.role] || 0;
        const requiredLevel = this.ROLE_HIERARCHY[role] || 0;
        
        return userLevel >= requiredLevel;
    },

    /**
     * Check if user can access a specific page
     */
    canAccessPage(user, pageName) {
        // Extract filename from full path
        const fileName = pageName.split('/').pop();
        
        // Public pages are accessible to everyone
        if (this.ROUTE_ACCESS.public.includes(fileName)) {
            return true;
        }

        // Not logged in - can only access public pages
        if (!user || !user.role) {
            return false;
        }

        // Check if user's role has access to this page
        const allowedPages = this.ROUTE_ACCESS[user.role] || [];
        
        // Super admin has access to everything
        if (user.role === this.ROLES.SUPER_ADMIN) {
            return true;
        }

        return allowedPages.includes(fileName);
    },

    /**
     * Protect current page - redirect if user doesn't have access
     */
    protectPage(allowedRoles = null) {
        const user = auth.getCurrentUser();
        const currentPage = window.location.pathname.split('/').pop();

        // Check if page is public
        if (this.ROUTE_ACCESS.public.includes(currentPage)) {
            return true;
        }

        // Not logged in - redirect to login
        if (!user) {
            window.location.href = 'login.html?redirect=' + encodeURIComponent(currentPage);
            return false;
        }

        // Check account status
        if (user.status === 'pending') {
            if (currentPage !== 'pending-approval.html') {
                window.location.href = 'pending-approval.html';
                return false;
            }
            return true;
        }

        if (user.status === 'rejected') {
            if (currentPage !== 'account-rejected.html') {
                window.location.href = 'account-rejected.html';
                return false;
            }
            return true;
        }

        if (user.status === 'inactive') {
            if (currentPage !== 'account-inactive.html') {
                window.location.href = 'account-inactive.html';
                return false;
            }
            return true;
        }

        // Check if specific roles are required
        if (allowedRoles && allowedRoles.length > 0) {
            if (!allowedRoles.includes(user.role)) {
                this.redirectToRoleDashboard(user.role);
                return false;
            }
        }

        // Check if user can access current page
        if (!this.canAccessPage(user, currentPage)) {
            this.redirectToRoleDashboard(user.role);
            return false;
        }

        return true;
    },

    /**
     * Redirect user to their role-specific dashboard
     */
    redirectToRoleDashboard(role) {
        const dashboards = {
            'super_admin': 'admin-dashboard.html',
            'admin': 'admin-dashboard.html',
            'teacher': 'teacher-dashboard.html',
            'student': 'dashboard.html'
        };

        const dashboard = dashboards[role] || 'index.html';
        
        if (window.location.pathname.split('/').pop() !== dashboard) {
            window.location.href = dashboard;
        }
    },

    /**
     * Get redirect URL after login based on role
     */
    getLoginRedirect(role) {
        const redirects = {
            'super_admin': 'admin-dashboard.html',
            'admin': 'admin-dashboard.html',
            'teacher': 'teacher-dashboard.html',
            'student': 'dashboard.html'
        };

        return redirects[role] || 'dashboard.html';
    },

    /**
     * Check if user can manage another user
     */
    canManageUser(currentUser, targetUser) {
        if (!currentUser || !targetUser) return false;

        const currentLevel = this.ROLE_HIERARCHY[currentUser.role] || 0;
        const targetLevel = this.ROLE_HIERARCHY[targetUser.role] || 0;

        // Can only manage users with lower hierarchy level
        return currentLevel > targetLevel;
    },

    /**
     * Check if user can approve another user
     */
    canApproveUser(currentUser, targetUser) {
        if (!currentUser || !targetUser) return false;

        // Super admin can approve admins
        if (currentUser.role === this.ROLES.SUPER_ADMIN && targetUser.role === this.ROLES.ADMIN) {
            return this.hasPermission(currentUser, 'approve_admins');
        }

        // Admin can approve teachers
        if (currentUser.role === this.ROLES.ADMIN && targetUser.role === this.ROLES.TEACHER) {
            return this.hasPermission(currentUser, 'approve_teachers');
        }

        // Super admin can approve teachers too
        if (currentUser.role === this.ROLES.SUPER_ADMIN && targetUser.role === this.ROLES.TEACHER) {
            return true;
        }

        return false;
    },

    /**
     * Show/hide elements based on permissions
     */
    applyUIPermissions(user) {
        if (!user) return;

        // Hide elements that require specific permissions
        document.querySelectorAll('[data-permission]').forEach(element => {
            const requiredPermission = element.getAttribute('data-permission');
            if (!this.hasPermission(user, requiredPermission)) {
                element.style.display = 'none';
            }
        });

        // Hide elements that require specific roles
        document.querySelectorAll('[data-role]').forEach(element => {
            const requiredRoles = element.getAttribute('data-role').split(',');
            if (!requiredRoles.includes(user.role)) {
                element.style.display = 'none';
            }
        });

        // Show elements only for specific roles
        document.querySelectorAll('[data-show-for-role]').forEach(element => {
            const allowedRoles = element.getAttribute('data-show-for-role').split(',');
            if (allowedRoles.includes(user.role)) {
                element.style.display = '';
            } else {
                element.style.display = 'none';
            }
        });
    },

    /**
     * Initialize RBAC on page load
     */
    init() {
        const user = auth.getCurrentUser();
        
        // Apply UI permissions
        if (user) {
            this.applyUIPermissions(user);
        }

        // Update navigation based on role
        this.updateNavigationForRole(user);
    },

    /**
     * Update navigation menu based on user role
     */
    updateNavigationForRole(user) {
        if (!user) return;

        const nav = document.querySelector('nav');
        if (!nav) return;

        // Get all navigation links
        const links = nav.querySelectorAll('a');
        
        links.forEach(link => {
            const href = link.getAttribute('href');
            if (href && !this.canAccessPage(user, href)) {
                link.style.display = 'none';
            }
        });
    }
};

// Auto-initialize on page load
if (typeof window !== 'undefined') {
    window.addEventListener('DOMContentLoaded', function() {
        RBAC.init();
    });
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RBAC;
}
