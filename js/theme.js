/**
 * ELITE EDUCATIONAL CENTER - THEME MANAGEMENT
 * Dark/Light mode toggle system
 */

// ============================================================================
// THEME MANAGER
// ============================================================================

const ThemeManager = {
    /**
     * Initialize theme
     */
    init() {
        const savedTheme = this.getTheme();
        this.applyTheme(savedTheme);
        this.setupToggle();
    },

    /**
     * Get saved theme
     */
    getTheme() {
        return localStorage.getItem('theme') || 'light';
    },

    /**
     * Save theme
     */
    saveTheme(theme) {
        localStorage.setItem('theme', theme);
    },

    /**
     * Apply theme
     */
    applyTheme(theme) {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }

        // Update toggle if exists
        const toggle = document.getElementById('themeToggle');
        if (toggle) {
            toggle.checked = theme === 'dark';
        }
    },

    /**
     * Toggle theme
     */
    toggleTheme() {
        const currentTheme = this.getTheme();
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        this.saveTheme(newTheme);
        this.applyTheme(newTheme);
        return newTheme;
    },

    /**
     * Setup toggle button
     */
    setupToggle() {
        const toggle = document.getElementById('themeToggle');
        if (toggle) {
            toggle.addEventListener('change', () => {
                const newTheme = this.toggleTheme();
                showAlert(`${newTheme === 'dark' ? 'Dark' : 'Light'} mode activated`, 'success');
            });
        }
    }
};

// Initialize theme on page load
document.addEventListener('DOMContentLoaded', function() {
    ThemeManager.init();
});
