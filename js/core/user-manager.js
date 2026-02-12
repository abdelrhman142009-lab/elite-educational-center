/**
 * ============================================================================
 * ELITE EDUCATIONAL CENTER - USER MANAGEMENT SYSTEM (REBUILT)
 * Professional user management with clean architecture
 * ============================================================================
 */

const UserManager = (function() {
    'use strict';

    // ========================================================================
    // STORAGE KEYS
    // ========================================================================
    
    const STORAGE_KEYS = {
        USERS: 'users',
        CURRENT_USER: 'currentUser',
        SESSION: 'userSession'
    };

    // ========================================================================
    // MOCK DATA (Initial Setup)
    // ========================================================================
    
    const INITIAL_USERS = [
        {
            id: 'sa_001',
            name: 'Super Admin',
            email: 'superadmin@elitecenter.com',
            password: 'superadmin123',
            role: 'super_admin',
            status: 'active',
            createdAt: new Date('2024-01-01').toISOString(),
            lastLogin: null
        },
        {
            id: 'admin_001',
            name: 'Admin User',
            email: 'admin@elitecenter.com',
            password: 'admin123',
            role: 'admin',
            status: 'active',
            createdAt: new Date('2024-01-05').toISOString(),
            lastLogin: null
        },
        {
            id: 'teacher_001',
            name: 'Fatima Teacher',
            email: 'teacher@elitecenter.com',
            password: 'teacher123',
            role: 'teacher',
            status: 'active',
            subjects: ['Mathematics', 'Physics'],
            grade: 'secondary',
            createdAt: new Date('2024-01-10').toISOString(),
            lastLogin: null
        },
        {
            id: 'student_001',
            name: 'Ahmed Student',
            email: 'student@elitecenter.com',
            password: 'student123',
            role: 'student',
            status: 'active',
            grade: 'secondary',
            subscriptions: [],
            createdAt: new Date('2024-01-15').toISOString(),
            lastLogin: null
        }
    ];

    // ========================================================================
    // INITIALIZATION
    // ========================================================================

    /**
     * Initialize storage with default users if empty
     */
    function initializeStorage() {
        if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
        }
    }

    // ========================================================================
    // USER CRUD OPERATIONS
    // ========================================================================

    /**
     * Get all users
     */
    function getAllUsers() {
        try {
            const users = localStorage.getItem(STORAGE_KEYS.USERS);
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error getting users:', error);
            return [];
        }
    }

    /**
     * Get user by ID
     */
    function getUserById(userId) {
        const users = getAllUsers();
        return users.find(u => u.id === userId);
    }

    /**
     * Get user by email
     */
    function getUserByEmail(email) {
        const users = getAllUsers();
        return users.find(u => u.email.toLowerCase() === email.toLowerCase());
    }

    /**
     * Get users by role
     */
    function getUsersByRole(role) {
        const users = getAllUsers();
        return users.filter(u => u.role === role);
    }

    /**
     * Get users by status
     */
    function getUsersByStatus(status) {
        const users = getAllUsers();
        return users.filter(u => u.status === status);
    }

    /**
     * Create new user
     */
    function createUser(userData) {
        try {
            const users = getAllUsers();
            
            // Check if email exists
            if (getUserByEmail(userData.email)) {
                return {
                    success: false,
                    message: 'Email already registered'
                };
            }
            
            // Generate unique ID
            const id = generateUserId(userData.role);
            
            // Create user object
            const newUser = {
                id,
                name: userData.name,
                email: userData.email,
                password: userData.password,
                role: userData.role,
                status: determineInitialStatus(userData.role),
                grade: userData.grade || null,
                subjects: userData.subjects || [],
                subscriptions: userData.subscriptions || [],
                createdAt: new Date().toISOString(),
                lastLogin: null
            };
            
            // Add to users array
            users.push(newUser);
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
            
            return {
                success: true,
                user: newUser,
                message: 'User created successfully'
            };
        } catch (error) {
            console.error('Error creating user:', error);
            return {
                success: false,
                message: 'Error creating user'
            };
        }
    }

    /**
     * Update user
     */
    function updateUser(userId, updates) {
        try {
            const users = getAllUsers();
            const index = users.findIndex(u => u.id === userId);
            
            if (index === -1) {
                return {
                    success: false,
                    message: 'User not found'
                };
            }
            
            // Update user
            users[index] = {
                ...users[index],
                ...updates,
                id: users[index].id, // Prevent ID change
                updatedAt: new Date().toISOString()
            };
            
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
            
            // Update current user if it's the same
            const currentUser = getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                setCurrentUser(users[index]);
            }
            
            return {
                success: true,
                user: users[index],
                message: 'User updated successfully'
            };
        } catch (error) {
            console.error('Error updating user:', error);
            return {
                success: false,
                message: 'Error updating user'
            };
        }
    }

    /**
     * Delete user
     */
    function deleteUser(userId) {
        try {
            const users = getAllUsers();
            const filtered = users.filter(u => u.id !== userId);
            
            if (users.length === filtered.length) {
                return {
                    success: false,
                    message: 'User not found'
                };
            }
            
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filtered));
            
            return {
                success: true,
                message: 'User deleted successfully'
            };
        } catch (error) {
            console.error('Error deleting user:', error);
            return {
                success: false,
                message: 'Error deleting user'
            };
        }
    }

    // ========================================================================
    // USER STATUS MANAGEMENT
    // ========================================================================

    /**
     * Approve user
     */
    function approveUser(userId) {
        return updateUser(userId, { status: 'active' });
    }

    /**
     * Reject user
     */
    function rejectUser(userId) {
        return updateUser(userId, { status: 'rejected' });
    }

    /**
     * Activate user
     */
    function activateUser(userId) {
        return updateUser(userId, { status: 'active' });
    }

    /**
     * Deactivate user
     */
    function deactivateUser(userId) {
        return updateUser(userId, { status: 'inactive' });
    }

    // ========================================================================
    // CURRENT USER MANAGEMENT
    // ========================================================================

    /**
     * Get current logged-in user
     */
    function getCurrentUser() {
        try {
            const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
            return user ? JSON.parse(user) : null;
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }

    /**
     * Set current user
     */
    function setCurrentUser(user) {
        try {
            if (user) {
                localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
            } else {
                localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
            }
            return true;
        } catch (error) {
            console.error('Error setting current user:', error);
            return false;
        }
    }

    /**
     * Clear current user (logout)
     */
    function clearCurrentUser() {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        sessionStorage.clear();
    }

    // ========================================================================
    // HELPER FUNCTIONS
    // ========================================================================

    /**
     * Generate unique user ID
     */
    function generateUserId(role) {
        const prefix = {
            'super_admin': 'sa',
            'admin': 'admin',
            'teacher': 'teacher',
            'student': 'student'
        }[role] || 'user';
        
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        
        return `${prefix}_${timestamp}_${random}`;
    }

    /**
     * Determine initial status based on role
     */
    function determineInitialStatus(role) {
        switch (role) {
            case 'super_admin':
                return 'pending'; // Requires Super Admin approval
            case 'admin':
                return 'pending'; // Requires Super Admin approval
            case 'teacher':
                return 'pending'; // Requires Admin approval
            case 'student':
                return 'active'; // Auto-active after registration
            default:
                return 'pending';
        }
    }

    /**
     * Update last login time
     */
    function updateLastLogin(userId) {
        return updateUser(userId, {
            lastLogin: new Date().toISOString()
        });
    }

    // ========================================================================
    // STATISTICS
    // ========================================================================

    /**
     * Get user statistics
     */
    function getUserStats() {
        const users = getAllUsers();
        
        return {
            total: users.length,
            byRole: {
                super_admin: users.filter(u => u.role === 'super_admin').length,
                admin: users.filter(u => u.role === 'admin').length,
                teacher: users.filter(u => u.role === 'teacher').length,
                student: users.filter(u => u.role === 'student').length
            },
            byStatus: {
                active: users.filter(u => u.status === 'active').length,
                pending: users.filter(u => u.status === 'pending').length,
                rejected: users.filter(u => u.status === 'rejected').length,
                inactive: users.filter(u => u.status === 'inactive').length
            }
        };
    }

    // ========================================================================
    // INITIALIZATION
    // ========================================================================

    // Initialize on load
    initializeStorage();

    // ========================================================================
    // PUBLIC API
    // ========================================================================

    return {
        // CRUD
        getAllUsers,
        getUserById,
        getUserByEmail,
        getUsersByRole,
        getUsersByStatus,
        createUser,
        updateUser,
        deleteUser,
        
        // Status management
        approveUser,
        rejectUser,
        activateUser,
        deactivateUser,
        
        // Current user
        getCurrentUser,
        setCurrentUser,
        clearCurrentUser,
        updateLastLogin,
        
        // Statistics
        getUserStats,
        
        // Initialization
        initializeStorage
    };

})();

// Export to window
if (typeof window !== 'undefined') {
    window.UserManager = UserManager;
}
