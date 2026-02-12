/**
 * ELITE EDUCATIONAL CENTER - MOBILE ORIENTATION NOTICE
 * Shows a notice on mobile portrait mode suggesting landscape orientation
 */

(function() {
    'use strict';

    /**
     * Create and show mobile orientation notice
     */
    function createMobileNotice() {
        // Check if already exists
        if (document.getElementById('mobileOrientationNotice')) {
            return;
        }

        // Only show on mobile devices
        if (window.innerWidth > 768) {
            return;
        }

        // Create notice element
        const notice = document.createElement('div');
        notice.id = 'mobileOrientationNotice';
        notice.className = 'mobile-orientation-notice';
        
        // Get current language
        const lang = localStorage.getItem('language') || 'en';
        
        const messages = {
            en: '<span class="icon">📱</span> For better experience, rotate your device to landscape mode',
            ar: '<span class="icon">📱</span> للحصول على تجربة أفضل، قم بتدوير جهازك إلى الوضع الأفقي'
        };
        
        notice.innerHTML = messages[lang];
        
        // Add to body
        document.body.appendChild(notice);
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            if (notice && notice.parentNode) {
                notice.style.animation = 'slideDownFade 0.3s ease-out';
                setTimeout(() => {
                    if (notice.parentNode) {
                        notice.remove();
                    }
                }, 300);
            }
        }, 5000);
    }

    /**
     * Check orientation and show/hide notice
     */
    function checkOrientation() {
        const notice = document.getElementById('mobileOrientationNotice');
        
        // Portrait mode on mobile
        if (window.innerWidth <= 768 && window.innerHeight > window.innerWidth) {
            if (!notice) {
                createMobileNotice();
            }
        } else {
            // Landscape or desktop - remove notice
            if (notice) {
                notice.remove();
            }
        }
    }

    /**
     * Initialize on page load
     */
    window.addEventListener('DOMContentLoaded', function() {
        checkOrientation();
    });

    /**
     * Check on orientation change
     */
    window.addEventListener('orientationchange', function() {
        setTimeout(checkOrientation, 100);
    });

    /**
     * Check on resize
     */
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(checkOrientation, 250);
    });

    // Add slideDownFade animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideDownFade {
            from {
                opacity: 1;
                transform: translateX(-50%) translateY(0);
            }
            to {
                opacity: 0;
                transform: translateX(-50%) translateY(20px);
            }
        }
    `;
    document.head.appendChild(style);

})();
