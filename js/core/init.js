/**
 * ============================================================================
 * ELITE EDUCATIONAL CENTER - SYSTEM INITIALIZATION
 * Main initialization file for the rebuilt roles system
 * ============================================================================
 * 
 * IMPORTANT: This file must be loaded AFTER all core modules:
 * 1. user-manager.js
 * 2. auth-system.js
 * 3. rbac-system.js
 * 
 * This file preserves all UI settings:
 * - Navbar design
 * - Language toggle (Arabic/English)
 * - RTL/LTR behavior
 * - Dark/Light mode
 * - Responsive design
 * - Mobile layout
 * - Logo placement
 * - Platform colors
 */

(function() {
    'use strict';

    // ========================================================================
    // INITIALIZATION
    // ========================================================================

    /**
     * Initialize all systems on page load
     */
    function initializeSystems() {
        // Initialize user storage
        if (typeof UserManager !== 'undefined') {
            UserManager.initializeStorage();
        }
        
        // Initialize RBAC
        if (typeof RBACSystem !== 'undefined') {
            RBACSystem.init();
        }
        
        // Update UI with user info
        updateUserInterface();
        
        // Setup event listeners
        setupEventListeners();
    }

    /**
     * Update UI with current user information
     */
    function updateUserInterface() {
        const user = AuthSystem.getCurrentUser();
        
        if (!user) return;
        
        // Update user name in navbar
        const userNameEl = document.getElementById('userName');
        if (userNameEl) {
            userNameEl.textContent = user.name;
        }
        
        // Update user role display
        const userRoleEl = document.getElementById('userRole');
        if (userRoleEl) {
            const roleNames = {
                'super_admin': 'Super Admin',
                'admin': 'Admin',
                'teacher': 'Teacher',
                'student': 'Student'
            };
            userRoleEl.textContent = roleNames[user.role] || user.role;
        }
        
        // Apply role-specific UI changes
        applyRoleSpecificUI(user);
    }

    /**
     * Apply role-specific UI modifications
     */
    function applyRoleSpecificUI(user) {
        // Add role class to body for CSS targeting
        document.body.classList.add(`role-${user.role}`);
        
        // Update navigation based on role
        if (typeof RBACSystem !== 'undefined') {
            RBACSystem.updateNavigation(user);
            RBACSystem.applyUIPermissions(user);
        }
    }

    /**
     * Setup global event listeners
     */
    function setupEventListeners() {
        // Logout button
        const logoutBtns = document.querySelectorAll('.btn-logout, [data-action="logout"]');
        logoutBtns.forEach(btn => {
            btn.addEventListener('click', handleLogout);
        });
        
        // Profile links
        const profileLinks = document.querySelectorAll('[data-action="profile"]');
        profileLinks.forEach(link => {
            link.addEventListener('click', handleProfileClick);
        });
    }

    /**
     * Handle logout action
     */
    function handleLogout(e) {
        e.preventDefault();
        
        if (typeof showConfirm === 'function') {
            showConfirm('Are you sure you want to logout?', () => {
                AuthSystem.logout();
            });
        } else {
            if (confirm('Are you sure you want to logout?')) {
                AuthSystem.logout();
            }
        }
    }

    /**
     * Handle profile click
     */
    function handleProfileClick(e) {
        e.preventDefault();
        window.location.href = 'settings.html';
    }

    // ========================================================================
    // UTILITY FUNCTIONS
    // ========================================================================

    /**
     * Show alert message (if not already defined)
     */
    if (typeof window.showAlert === 'undefined') {
        window.showAlert = function(message, type = 'info') {
            let container = document.getElementById('alertContainer');
            
            if (!container) {
                container = document.createElement('div');
                container.id = 'alertContainer';
                container.style.cssText = `
                    position: fixed;
                    top: 100px;
                    right: 20px;
                    z-index: 9999;
                    max-width: 400px;
                `;
                document.body.appendChild(container);
            }
            
            const alert = document.createElement('div');
            alert.className = `alert alert-${type}`;
            alert.textContent = message;
            alert.style.cssText = `
                padding: 1rem 1.5rem;
                margin-bottom: 1rem;
                border-radius: 8px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                animation: slideInRight 0.3s ease-out;
            `;
            
            container.appendChild(alert);
            
            setTimeout(() => {
                alert.style.animation = 'slideOutRight 0.3s ease-out';
                setTimeout(() => alert.remove(), 300);
            }, 4000);
        };
    }

    /**
     * Show confirm dialog (if not already defined)
     */
    if (typeof window.showConfirm === 'undefined') {
        window.showConfirm = function(message, onConfirm, onCancel = null) {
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
                <p style="margin-bottom: 2rem; font-size: 1.1rem; color: #333;">${message}</p>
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
        };
    }

    // ========================================================================
    // AUTO-INITIALIZE
    // ========================================================================

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeSystems);
    } else {
        initializeSystems();
    }

    // ========================================================================
    // EXPORT UTILITIES
    // ========================================================================

    window.SystemInit = {
        initialize: initializeSystems,
        updateUI: updateUserInterface
    };

})();

// ============================================================================
// GLOBAL HELPER FUNCTIONS (Backward Compatibility)
// ============================================================================

/**
 * Protect page - Main protection function
 * This replaces the old protectPage and protectAuthenticatedPage functions
 */
window.protectPage = function(allowedRoles = null) {
    if (typeof RBACSystem !== 'undefined') {
        return RBACSystem.protectPage(allowedRoles);
    }
    
    // Fallback
    if (!AuthSystem.isLoggedIn()) {
        sessionStorage.setItem('redirectAfterLogin', window.location.href);
        window.location.href = 'login.html';
        return false;
    }
    
    return true;
};

/**
 * Redirect if logged in (for login/register pages)
 */
window.redirectIfLoggedIn = function() {
    return AuthSystem.redirectIfLoggedIn();
};

/**
 * Update header with user info
 */
window.updateHeaderUser = function() {
    const user = AuthSystem.getCurrentUser();
    if (!user) return;
    
    const userNameEl = document.getElementById('userName');
    const userRoleEl = document.getElementById('userRole');
    
    if (userNameEl) userNameEl.textContent = user.name;
    if (userRoleEl) {
        const roleNames = {
            'super_admin': 'Super Admin',
            'admin': 'Admin',
            'teacher': 'Teacher',
            'student': 'Student'
        };
        userRoleEl.textContent = roleNames[user.role] || user.role;
    }
};

// ============================================================================
// CONSOLE INFO
// ============================================================================

console.log('%c🎓 Elite Educational Center', 'color: #4F46E5; font-size: 20px; font-weight: bold;');
console.log('%cRoles System v2.0 - Rebuilt with Clean Architecture', 'color: #10B981; font-size: 14px;');
console.log('%c✅ All UI settings preserved (Navbar, Language, Theme, RTL, Responsive)', 'color: #6B7280; font-size: 12px;');
