/**
 * ELITE EDUCATIONAL CENTER - GRADE-BASED SUBSCRIPTION MODULE
 * Handles grade-level subscription (not individual subjects)
 */

/**
 * Check if student is subscribed to their grade
 */
function isSubscribedToGrade() {
    const user = auth.getCurrentUser();
    if (!user || user.role !== 'student') return false;
    
    return user.gradeSubscription && user.gradeSubscription.status === 'active';
}

/**
 * Get grade subscription details
 */
function getGradeSubscription() {
    const user = auth.getCurrentUser();
    if (!user || user.role !== 'student') return null;
    
    return user.gradeSubscription || null;
}

/**
 * Subscribe to grade
 */
function subscribeToGrade() {
    const user = auth.getCurrentUser();
    
    if (!user || user.role !== 'student') {
        showAlert('Only students can subscribe', 'warning');
        return;
    }
    
    if (isSubscribedToGrade()) {
        showAlert('You are already subscribed to your grade', 'info');
        return;
    }
    
    const gradeName = `${user.educationLevel} - ${user.grade}`;
    const price = calculateGradePrice(user.educationLevel, user.grade);
    
    // Get current language
    const lang = localStorage.getItem('language') || 'en';
    
    const messages = {
        en: {
            title: `Subscribe to ${gradeName}?`,
            details: `Price: ${price} EGP/month\nDuration: 30 days\n\nThis subscription unlocks ALL subjects in your grade:\n✓ All video lessons\n✓ All exams\n✓ Progress tracking\n✓ Performance analytics\n\nThis is a demo - no actual payment will be processed.`,
            processing: 'Processing subscription...',
            success: `Successfully subscribed to ${gradeName}! You now have access to all subjects in your grade.`
        },
        ar: {
            title: `الاشتراك في ${gradeName}؟`,
            details: `السعر: ${price} جنيه/شهر\nالمدة: 30 يوم\n\nهذا الاشتراك يفتح جميع المواد في صفك:\n✓ جميع دروس الفيديو\n✓ جميع الامتحانات\n✓ تتبع التقدم\n✓ تحليلات الأداء\n\nهذا عرض تجريبي - لن تتم معالجة دفع فعلي.`,
            processing: 'جاري معالجة الاشتراك...',
            success: `تم الاشتراك بنجاح في ${gradeName}! لديك الآن حق الوصول إلى جميع المواد في صفك.`
        }
    };
    
    const msg = messages[lang];
    
    showConfirm(msg.details, () => {
        showLoading(msg.processing);
        
        setTimeout(() => {
            const result = updateGradeSubscription({
                status: 'active',
                subscribedAt: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                price: price,
                grade: user.grade,
                educationLevel: user.educationLevel
            });
            
            hideLoading();
            
            if (result.success) {
                showAlert(msg.success, 'success');
                
                // Reload page to update UI
                setTimeout(() => {
                    window.location.reload();
                }, 2000);
            } else {
                showAlert(result.message, 'danger');
            }
        }, 1500);
    });
}

/**
 * Update grade subscription in storage
 */
function updateGradeSubscription(subscriptionData) {
    try {
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = auth.getCurrentUser();
        const userIndex = users.findIndex(u => u.id === user.id);
        
        if (userIndex === -1) {
            return { success: false, message: 'User not found' };
        }
        
        users[userIndex].gradeSubscription = subscriptionData;
        localStorage.setItem('users', JSON.stringify(users));
        
        // Update current user
        user.gradeSubscription = subscriptionData;
        localStorage.setItem('currentUser', JSON.stringify(user));
        
        return { success: true };
    } catch (error) {
        console.error('Subscription error:', error);
        return { success: false, message: 'An error occurred' };
    }
}

/**
 * Calculate grade price based on level
 */
function calculateGradePrice(level, grade) {
    const prices = {
        'Foundation': 200,
        'Primary': 250,
        'Preparatory': 300,
        'Secondary': 350
    };
    
    return prices[level] || 300;
}

/**
 * Check if grade subscription is expired
 */
function isGradeSubscriptionExpired() {
    const subscription = getGradeSubscription();
    if (!subscription) return true;
    
    return new Date(subscription.expiresAt) < new Date();
}

/**
 * Get days until grade subscription expires
 */
function getDaysUntilGradeExpiry() {
    const subscription = getGradeSubscription();
    if (!subscription) return 0;
    
    const expiryDate = new Date(subscription.expiresAt);
    const today = new Date();
    const diffTime = expiryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays > 0 ? diffDays : 0;
}

/**
 * Show subscription status banner
 */
function showSubscriptionStatus() {
    const user = auth.getCurrentUser();
    if (!user || user.role !== 'student') return;
    
    const container = document.getElementById('subscriptionStatus');
    if (!container) return;
    
    const lang = localStorage.getItem('language') || 'en';
    
    if (isSubscribedToGrade()) {
        const daysLeft = getDaysUntilGradeExpiry();
        const subscription = getGradeSubscription();
        
        const messages = {
            en: {
                active: `<span class="icon">✓</span> Active Subscription`,
                expires: `Expires in ${daysLeft} days`
            },
            ar: {
                active: `<span class="icon">✓</span> اشتراك نشط`,
                expires: `ينتهي خلال ${daysLeft} يوم`
            }
        };
        
        const msg = messages[lang];
        
        if (daysLeft <= 7 && daysLeft > 0) {
            container.innerHTML = `
                <div class="subscription-status active" style="border-color: var(--warning-color); color: var(--warning-color);">
                    ${msg.active} • ${msg.expires}
                </div>
            `;
        } else if (daysLeft <= 0) {
            container.innerHTML = `
                <div class="subscription-status expired">
                    <span class="icon">⚠️</span> ${lang === 'en' ? 'Subscription Expired' : 'انتهى الاشتراك'}
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="subscription-status active">
                    ${msg.active} • ${msg.expires}
                </div>
            `;
        }
    } else {
        const messages = {
            en: '<span class="icon">🔒</span> No Active Subscription',
            ar: '<span class="icon">🔒</span> لا يوجد اشتراك نشط'
        };
        
        container.innerHTML = `
            <div class="subscription-status none">
                ${messages[lang]}
            </div>
        `;
    }
}

/**
 * Check if user can access content
 */
function canAccessContent() {
    const user = auth.getCurrentUser();
    if (!user) return false;
    
    // Admin and teacher have full access
    if (user.role === 'admin' || user.role === 'teacher') return true;
    
    // Student needs active grade subscription
    if (user.role === 'student') {
        return isSubscribedToGrade() && !isGradeSubscriptionExpired();
    }
    
    return false;
}

/**
 * Show locked content overlay
 */
function showLockedContentOverlay(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const lang = localStorage.getItem('language') || 'en';
    
    const messages = {
        en: {
            title: 'Content Locked',
            message: 'Subscribe to your grade to access this content',
            button: 'Subscribe Now'
        },
        ar: {
            title: 'المحتوى مقفل',
            message: 'اشترك في صفك الدراسي للوصول إلى هذا المحتوى',
            button: 'اشترك الآن'
        }
    };
    
    const msg = messages[lang];
    
    element.style.position = 'relative';
    element.innerHTML += `
        <div class="locked-overlay">
            <div class="lock-icon">🔒</div>
            <div class="lock-message">${msg.message}</div>
            <button class="btn btn-primary" onclick="subscribeToGrade()">${msg.button}</button>
        </div>
    `;
}
