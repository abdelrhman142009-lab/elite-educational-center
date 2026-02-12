/**
 * ELITE EDUCATIONAL CENTER - PENDING STATUS BANNER
 * Shows a banner for users with pending approval status
 */

(function() {
    'use strict';

    /**
     * Show pending banner
     */
    function showPendingBanner() {
        // Don't show on public pages (index, login, register, contact)
        const publicPages = ['index.html', 'login.html', 'register.html', 'contact.html', 'about.html', 'courses.html', 'teachers.html', 'privacy-policy.html', 'terms.html', 'refund-policy.html'];
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        if (publicPages.includes(currentPage)) {
            return;
        }

        // Check if auth system is loaded
        if (typeof auth === 'undefined') {
            return;
        }

        // Check if user is logged in
        if (!auth.isLoggedIn()) {
            return;
        }

        const user = auth.getCurrentUser();
        
        // Only show for pending users
        if (!user || user.status !== 'pending') {
            return;
        }

        // Check if banner already exists
        if (document.getElementById('pendingBanner')) {
            return;
        }

        // Get current language
        const lang = localStorage.getItem('language') || 'en';
        
        const messages = {
            en: {
                teacher: '<span class="icon">⏳</span> Your teacher account is pending approval. You will be notified once approved.',
                admin: '<span class="icon">⏳</span> Your admin account is pending super admin approval. You will be notified once approved.'
            },
            ar: {
                teacher: '<span class="icon">⏳</span> حساب المعلم الخاص بك في انتظار الموافقة. سيتم إخطارك بمجرد الموافقة.',
                admin: '<span class="icon">⏳</span> حساب المدير الخاص بك في انتظار موافقة المدير الأعلى. سيتم إخطارك بمجرد الموافقة.'
            }
        };

        // Create banner
        const banner = document.createElement('div');
        banner.id = 'pendingBanner';
        banner.className = 'pending-banner';
        
        const message = user.role === 'admin' 
            ? messages[lang].admin 
            : messages[lang].teacher;
        
        banner.innerHTML = message;

        // Insert at top of body (after navbar if exists)
        const navbar = document.querySelector('.navbar');
        if (navbar && navbar.nextSibling) {
            navbar.parentNode.insertBefore(banner, navbar.nextSibling);
        } else {
            document.body.insertBefore(banner, document.body.firstChild);
        }
    }

    /**
     * Initialize on page load
     */
    window.addEventListener('DOMContentLoaded', function() {
        // Wait a bit for auth to load
        setTimeout(showPendingBanner, 100);
    });

    /**
     * Update on language change
     */
    window.addEventListener('languageChanged', function() {
        const banner = document.getElementById('pendingBanner');
        if (banner) {
            banner.remove();
            showPendingBanner();
        }
    });

})();
