/**
 * ELITE EDUCATIONAL CENTER - EXAMS MODULE
 * Handles online exam functionality with questions and grading
 */

let currentExam = null;
let currentSubjectId = null;
let examAnswers = {};
let examTimer = null;
let remainingTime = 0;
let examStarted = false;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication and status first
    if (!protectAuthenticatedPage(['student', 'teacher', 'admin'])) {
        return;
    }
    
    updateHeaderUser();
    initializeExamsPage();
});

/**
 * Initialize exams page
 */
function initializeExamsPage() {
    const urlParams = new URLSearchParams(window.location.search);
    currentSubjectId = parseInt(urlParams.get('subject'));

    if (!currentSubjectId || isNaN(currentSubjectId)) {
        showExamErrorPage('No subject selected', 'Please select a subject from the subjects page.');
        return;
    }

    // Check if user can access this content
    if (!canAccessContent('subject', currentSubjectId)) {
        const user = auth.getCurrentUser();
        if (user.role === 'student') {
            showExamErrorPage('Access Denied', 'You must subscribe to this subject to take exams.');
        } else if (user.role === 'teacher') {
            showExamErrorPage('Access Denied', 'You can only access exams for subjects you are teaching.');
        }
        return;
    }

    const subject = getSubjectById(currentSubjectId);

    if (!subject) {
        showExamErrorPage('Subject not found', 'The requested subject does not exist.');
        return;
    }

    // Check subscription
    if (!auth.isSubscribedToSubject(currentSubjectId)) {
        showExamAccessDenied(subject);
        return;
    }

    // Load exam
    currentExam = getExamBySubject(currentSubjectId);

    if (!currentExam) {
        showExamErrorPage('No exam available', 'No exam is available for this subject yet.');
        return;
    }

    loadExamInterface();
}

/**
 * Show exam error page
 */
function showExamErrorPage(title, message) {
    const content = document.querySelector('.content');
    if (!content) return;

    content.innerHTML = `
        <div class="container" style="margin-top: 3rem;">
            <div class="alert alert-warning" style="text-align: center; padding: 2rem;">
                <h2 style="color: var(--warning-color); margin-bottom: 1rem;">${title}</h2>
                <p style="font-size: 1.1rem; margin-bottom: 2rem;">${message}</p>
                <a href="subjects.html" class="btn btn-primary">Go to Subjects</a>
            </div>
        </div>
    `;
}

/**
 * Load exam interface
 */
function loadExamInterface() {
    const container = document.getElementById('examContainer');

    if (!container) return;

    // Get previous attempts
    const attempts = getAllExamAttempts(currentSubjectId);
    const bestScore = getBestExamScore(currentSubjectId);

    // Show exam start page
    container.innerHTML = `
        <div class="exam-start-page" style="text-align: center; padding: 3rem;">
            <h2>Ready to take the exam?</h2>
            <div class="exam-info" style="background: var(--light-bg); padding: 2rem; border-radius: 8px; margin: 2rem 0; max-width: 600px; margin-left: auto; margin-right: auto; text-align: left;">
                <h3>${currentExam.title}</h3>
                <p>${currentExam.description}</p>
                <div style="margin-top: 1.5rem;">
                    <p><strong>⏱️ Time Limit:</strong> ${currentExam.duration} minutes</p>
                    <p><strong>❓ Total Questions:</strong> ${currentExam.totalQuestions}</p>
                    <p><strong>✅ Passing Score:</strong> ${currentExam.passingScore}%</p>
                    ${attempts.length > 0 ? `
                        <p><strong>📊 Previous Attempts:</strong> ${attempts.length}</p>
                        <p><strong>🏆 Best Score:</strong> ${bestScore}%</p>
                    ` : ''}
                </div>
            </div>
            <div style="margin: 2rem 0;">
                <h4 style="color: var(--warning-color);">⚠️ Important Instructions:</h4>
                <ul style="text-align: left; max-width: 600px; margin: 1rem auto;">
                    <li>You cannot pause the exam once started</li>
                    <li>The exam will auto-submit when time runs out</li>
                    <li>Answer all questions before submitting</li>
                    <li>Your answers will be auto-saved</li>
                    <li>You will see your score immediately after completion</li>
                    <li>You can retake the exam to improve your score</li>
                </ul>
            </div>
            <button class="btn btn-primary btn-lg" onclick="startExam()" style="padding: 1rem 3rem; font-size: 1.1rem;">
                ${attempts.length > 0 ? 'Retake Exam' : 'Start Exam Now'}
            </button>
            <button class="btn btn-outline" onclick="window.history.back()" style="margin-left: 1rem;">
                Cancel
            </button>
        </div>
    `;
}

/**
 * Start exam
 */
function startExam() {
    examStarted = true;
    remainingTime = currentExam.duration * 60; // Convert to seconds
    examAnswers = {};

    // Prevent accidental navigation away
    window.onbeforeunload = function() {
        if (examStarted && remainingTime > 0) {
            return "You have an exam in progress. Are you sure you want to leave?";
        }
    };

    const container = document.getElementById('examContainer');

    if (!container) return;

    // Build exam HTML
    let examHTML = `
        <div class="exam-container">
            <div class="exam-header">
                <h2>${currentExam.title}</h2>
                <div class="exam-timer">
                    ⏱️ Time Remaining: <span id="timerDisplay">${formatTime(remainingTime)}</span>
                </div>
            </div>

            <div class="exam-progress">
                <div class="exam-progress-bar" id="progressBar" style="width: 0%;"></div>
            </div>

            <form id="examForm">
    `;

    // Add questions
    currentExam.questions.forEach((question, index) => {
        examHTML += `
            <div class="question-card" id="question-${question.id}">
                <div class="question-number">Question ${index + 1} of ${currentExam.totalQuestions}</div>
                <div class="question-text">${question.question}</div>
                <div class="options">
        `;

        question.options.forEach((option, optionIndex) => {
            examHTML += `
                <label class="option">
                    <input type="radio" name="question-${question.id}" value="${optionIndex}" 
                           onchange="handleAnswerChange(${question.id}, ${optionIndex})">
                    <span>${option}</span>
                </label>
            `;
        });

        examHTML += `
                </div>
            </div>
        `;
    });

    examHTML += `
            <div class="exam-navigation">
                <button type="button" class="btn btn-outline" onclick="window.location.href='subjects.html'">
                    Abandon Exam
                </button>
                <button type="button" class="btn btn-primary" onclick="submitExam()" style="padding: 1rem 2rem; font-size: 1.1rem;">
                    Submit Exam
                </button>
            </div>
        </form>
        </div>
    `;

    container.innerHTML = examHTML;

    // Start timer
    startExamTimer();
}

/**
 * Handle answer change
 */
function handleAnswerChange(questionId, optionIndex) {
    examAnswers[questionId] = optionIndex;
    updateProgressBar();
}

/**
 * Update progress bar
 */
function updateProgressBar() {
    const answered = Object.keys(examAnswers).length;
    const total = currentExam.totalQuestions;
    const percentage = (answered / total) * 100;

    const progressBar = document.getElementById('progressBar');
    if (progressBar) {
        progressBar.style.width = percentage + '%';
    }
}

/**
 * Start exam timer
 */
function startExamTimer() {
    examTimer = setInterval(() => {
        remainingTime--;

        const timerDisplay = document.getElementById('timerDisplay');
        if (timerDisplay) {
            timerDisplay.textContent = formatTime(remainingTime);
            
            // Change color when time is running out
            if (remainingTime <= 300) { // 5 minutes
                timerDisplay.style.color = 'var(--danger-color)';
            } else if (remainingTime <= 600) { // 10 minutes
                timerDisplay.style.color = 'var(--warning-color)';
            }
        }

        // Check if time is up
        if (remainingTime <= 0) {
            clearInterval(examTimer);
            showAlert('⏰ Time is up! Submitting exam automatically...', 'warning');
            setTimeout(() => {
                submitExam(true); // Auto-submit
            }, 1000);
            return;
        }

        // Warn when 5 minutes left
        if (remainingTime === 300) {
            showAlert('⚠️ Only 5 minutes remaining!', 'warning');
        }

        // Warn when 1 minute left
        if (remainingTime === 60) {
            showAlert('⚠️ Only 1 minute remaining!', 'danger');
        }
    }, 1000);
}

/**
 * Submit exam
 */
function submitExam(autoSubmit = false) {
    if (examTimer) clearInterval(examTimer);

    // Check if all questions answered
    const answered = Object.keys(examAnswers).length;
    if (answered < currentExam.totalQuestions && !autoSubmit) {
        const unanswered = currentExam.totalQuestions - answered;
        
        showConfirm(
            `${unanswered} question${unanswered > 1 ? 's are' : ' is'} not answered. Submit anyway?`,
            () => {
                processExamSubmission();
            },
            () => {
                // Resume timer if user cancels
                startExamTimer();
            }
        );
        return;
    }

    processExamSubmission();
}

/**
 * Process exam submission
 */
function processExamSubmission() {
    // Remove navigation warning
    window.onbeforeunload = null;
    examStarted = false;
    
    showLoading('Grading your exam...');

    // Simulate grading delay
    setTimeout(() => {
        // Calculate score
        const result = calculateExamScore(currentExam, examAnswers);

        // Save result (legacy - for backward compatibility)
        saveExamResult(currentSubjectId, result);

        // Save attempt with history
        saveExamAttempt(currentSubjectId, result);

        hideLoading();

        // Show result
        showExamResult(result);
    }, 1500);
}

/**
 * Show exam result
 */
function showExamResult(result) {
    const container = document.getElementById('examContainer');

    if (!container) return;

    const passed = result.passed;
    const statusColor = passed ? 'var(--success-color)' : 'var(--danger-color)';
    const statusMessage = passed ? '🎉 Congratulations! You Passed!' : '❌ You Did Not Pass';
    
    const attempts = getAllExamAttempts(currentSubjectId);
    const bestScore = getBestExamScore(currentSubjectId);
    const attemptNumber = result.attemptNumber || attempts.length;

    let html = `
        <div class="result-container">
            <div style="text-align: center; margin-bottom: 2rem;">
                <div class="result-message" style="color: ${statusColor}; font-size: 1.8rem; font-weight: bold;">
                    ${statusMessage}
                </div>
                <div class="result-score" style="font-size: 3rem; font-weight: bold; margin: 1rem 0;">${result.percentage}%</div>
                ${attempts.length > 1 ? `<p style="color: var(--text-light);">Attempt #${attemptNumber} • Best Score: ${bestScore}%</p>` : ''}
            </div>

            <div class="result-details" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
                <div class="result-detail-item" style="background: var(--light-bg); padding: 1rem; border-radius: 5px; text-align: center;">
                    <div class="result-detail-label" style="color: var(--text-light); margin-bottom: 0.5rem;">Correct Answers</div>
                    <div class="result-detail-value" style="font-size: 1.5rem; font-weight: bold;">${result.score} / ${result.totalQuestions}</div>
                </div>
                <div class="result-detail-item" style="background: var(--light-bg); padding: 1rem; border-radius: 5px; text-align: center;">
                    <div class="result-detail-label" style="color: var(--text-light); margin-bottom: 0.5rem;">Passing Score</div>
                    <div class="result-detail-value" style="font-size: 1.5rem; font-weight: bold;">${currentExam.passingScore}%</div>
                </div>
                <div class="result-detail-item" style="background: var(--light-bg); padding: 1rem; border-radius: 5px; text-align: center;">
                    <div class="result-detail-label" style="color: var(--text-light); margin-bottom: 0.5rem;">Result</div>
                    <div class="result-detail-value" style="font-size: 1.5rem; font-weight: bold; color: ${statusColor};">
                        ${passed ? 'PASSED ✓' : 'FAILED ✗'}
                    </div>
                </div>
                <div class="result-detail-item" style="background: var(--light-bg); padding: 1rem; border-radius: 5px; text-align: center;">
                    <div class="result-detail-label" style="color: var(--text-light); margin-bottom: 0.5rem;">Completed</div>
                    <div class="result-detail-value" style="font-size: 1rem;">${formatDate(result.date || new Date().toISOString())}</div>
                </div>
            </div>

            <div style="margin-top: 2rem;">
                <h3 style="margin-bottom: 1rem;">📝 Answer Review</h3>
                <div style="max-height: 500px; overflow-y: auto; padding-right: 1rem;">
        `;

    result.results.forEach((r, index) => {
        const bgColor = r.isCorrect ? '#d1fae5' : '#fee2e2';
        const borderColor = r.isCorrect ? 'var(--success-color)' : 'var(--danger-color)';

        html += `
            <div style="margin-bottom: 1.5rem; padding: 1.5rem; background: ${bgColor}; border-left: 4px solid ${borderColor}; border-radius: 5px;">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                    <strong style="font-size: 1.1rem;">Q${index + 1}: ${r.question}</strong>
                    <span style="font-size: 1.5rem;">${r.isCorrect ? '✓' : '✗'}</span>
                </div>
                <p style="margin: 0.5rem 0; color: var(--text-dark);">
                    <strong>Your Answer:</strong> ${r.userAnswer || 'Not answered'} ${!r.isCorrect && r.userAnswer ? '✗' : ''}
                </p>
                ${!r.isCorrect ? `<p style="margin: 0.5rem 0; color: var(--success-color);"><strong>Correct Answer:</strong> ${r.correctAnswer}</p>` : ''}
                <p style="margin: 0.5rem 0; font-size: 0.95rem; color: var(--text-dark); padding-top: 0.5rem; border-top: 1px solid rgba(0,0,0,0.1);"><strong>💡 Explanation:</strong> ${r.explanation}</p>
            </div>
        `;
    });

    html += `
                </div>
            </div>

            <div style="display: flex; gap: 1rem; margin-top: 2rem; justify-content: center; flex-wrap: wrap;">
                <a href="videos.html?subject=${currentSubjectId}" class="btn btn-secondary">
                    📺 Review Videos
                </a>
                <button class="btn btn-primary" onclick="resetExam()">
                    🔄 Retake Exam
                </button>
                <a href="dashboard.html" class="btn btn-outline">
                    📊 Go to Dashboard
                </a>
                <a href="subjects.html" class="btn btn-outline">
                    📚 Back to Subjects
                </a>
            </div>
        </div>
    `;

    container.innerHTML = html;
}

/**
 * Reset exam
 */
function resetExam() {
    // Clear stored result
    const key = `exam_result_${currentSubjectId}`;
    localStorage.removeItem(key);

    // Reload page
    location.reload();
}

/**
 * Show access denied message for exam
 */
function showExamAccessDenied(subject) {
    const content = document.querySelector('.content');

    if (!content) return;

    content.innerHTML = `
        <div class="container" style="margin-top: 3rem;">
            <div class="alert alert-danger" style="text-align: center; padding: 2rem;">
                <h2 style="color: var(--danger-color); margin-bottom: 1rem;">Access Denied</h2>
                <p style="font-size: 1.1rem; margin-bottom: 2rem;">
                    You are not subscribed to <strong>${subject.name}</strong>
                </p>
                <p style="margin-bottom: 2rem; color: var(--text-dark);">
                    To take exams for this subject, you need to subscribe.
                </p>
                <a href="subjects.html?subject=${subject.id}" class="btn btn-primary" style="margin-right: 1rem;">
                    Subscribe to ${subject.name}
                </a>
                <a href="subjects.html" class="btn btn-secondary">
                    View All Subjects
                </a>
            </div>
        </div>
    `;
}
