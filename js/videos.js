/**
 * ELITE EDUCATIONAL CENTER - VIDEOS MODULE
 * Handles video lessons and playback
 */

let currentSubjectId = null;
let currentVideoId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication and status first
    if (!protectAuthenticatedPage(['student', 'teacher', 'admin'])) {
        return;
    }
    
    updateHeaderUser();
    initializeVideosPage();
});

/**
 * Initialize videos page
 */
function initializeVideosPage() {
    const urlParams = new URLSearchParams(window.location.search);
    currentSubjectId = parseInt(urlParams.get('subject'));

    if (!currentSubjectId || isNaN(currentSubjectId)) {
        showErrorPage('No subject selected', 'Please select a subject from the subjects page.');
        return;
    }

    const subject = getSubjectById(currentSubjectId);

    if (!subject) {
        showErrorPage('Subject not found', 'The requested subject does not exist.');
        return;
    }

    // Check if user can access this content
    if (!canAccessContent('subject', currentSubjectId)) {
        const user = auth.getCurrentUser();
        if (user.role === 'student') {
            showAccessDenied(subject);
        } else if (user.role === 'teacher') {
            showErrorPage('Access Denied', 'You can only access subjects you are teaching.');
        }
        return;
    }
        return;
    }

    // Check subscription
    if (!auth.isSubscribedToSubject(currentSubjectId)) {
        showAccessDenied(subject);
        return;
    }

    // Load subject info
    loadSubjectInfo(subject);

    // Load videos list
    loadVideosList();
}

/**
 * Show error page
 */
function showErrorPage(title, message) {
    const content = document.querySelector('.content');
    if (!content) return;

    content.innerHTML = `
        <div class="container" style="margin-top: 3rem;">
            <div class="alert alert-danger" style="text-align: center; padding: 2rem;">
                <h2 style="color: var(--danger-color); margin-bottom: 1rem;">${title}</h2>
                <p style="font-size: 1.1rem; margin-bottom: 2rem;">${message}</p>
                <a href="subjects.html" class="btn btn-primary">Go to Subjects</a>
            </div>
        </div>
    `;
}

/**
 * Load subject information
 */
function loadSubjectInfo(subject) {
    const container = document.getElementById('subjectInfo');

    if (!container) return;

    const completionPercentage = getVideoCompletionPercentage(currentSubjectId);
    const completedCount = getCompletedVideosCount(currentSubjectId);
    const totalVideos = getSubjectVideos(currentSubjectId).length;

    container.innerHTML = `
        <div class="card">
            <div class="card-header">
                <h2>${subject.icon} ${subject.name}</h2>
            </div>
            <div class="card-body">
                <p>${subject.description}</p>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-top: 1rem;">
                    <div>
                        <strong>Teacher:</strong><br>${subject.teacher}
                    </div>
                    <div>
                        <strong>Level:</strong><br>${subject.educationLevel}
                    </div>
                    <div>
                        <strong>Videos:</strong><br>${subject.videoCount}
                    </div>
                    <div>
                        <strong>Exams:</strong><br>${subject.examCount}
                    </div>
                </div>
                ${completionPercentage > 0 ? `
                    <div style="margin-top: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                            <strong>Progress:</strong>
                            <span>${completedCount}/${totalVideos} videos completed (${completionPercentage}%)</span>
                        </div>
                        <div style="background: #e2e8f0; height: 10px; border-radius: 5px; overflow: hidden;">
                            <div style="background: var(--success-color); height: 100%; width: ${completionPercentage}%; transition: width 0.3s;"></div>
                        </div>
                    </div>
                ` : ''}
            </div>
            <div class="card-footer">
                <a href="exams.html?subject=${subject.id}" class="btn btn-secondary">Take Exam for this Subject</a>
                <a href="subjects.html" class="btn btn-outline">Back to Subjects</a>
            </div>
        </div>
    `;
}

/**
 * Load videos list
 */
function loadVideosList() {
    const videos = getSubjectVideos(currentSubjectId);
    const container = document.getElementById('videosList');

    if (!container) return;

    if (videos.length === 0) {
        container.innerHTML = '<p class="text-muted">No videos available for this subject yet.</p>';
        return;
    }

    container.innerHTML = videos.map(video => {
        const isCompleted = isVideoCompleted(video.id);
        return `
            <div class="video-item ${isCompleted ? 'completed' : ''}" onclick="playVideo(${video.id})" data-video-id="${video.id}">
                <div class="video-thumb">${isCompleted ? '✓' : '▶️'}</div>
                <div class="video-item-content">
                    <h4>${video.title} ${isCompleted ? '<span style="color: var(--success-color); font-size: 0.9rem;">✓ Completed</span>' : ''}</h4>
                    <p class="video-duration">⏱️ ${video.duration}</p>
                    <p class="text-muted" style="font-size: 0.85rem;">${video.viewCount.toLocaleString()} views</p>
                </div>
            </div>
        `;
    }).join('');

    // Play first video by default
    if (videos.length > 0) {
        playVideo(videos[0].id);
    }
}

/**
 * Play video
 */
function playVideo(videoId) {
    currentVideoId = videoId;
    const video = getVideoById(videoId);

    if (!video) {
        showAlert('Video not found', 'danger');
        return;
    }

    const playerContainer = document.getElementById('videoPlayer');

    if (!playerContainer) return;

    const isCompleted = isVideoCompleted(videoId);

    // Update video player
    playerContainer.innerHTML = `
        <div class="video-container">
            <div class="video-player">
                <iframe src="${video.videoUrl}?autoplay=1" allowfullscreen></iframe>
            </div>
            <div class="video-info" style="margin-top: 2rem;">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <h2>${video.title}</h2>
                    ${!isCompleted ? `
                        <button class="btn btn-success" onclick="markAsCompleted(${videoId})" style="white-space: nowrap;">
                            ✓ Mark as Completed
                        </button>
                    ` : `
                        <span style="color: var(--success-color); font-weight: bold;">✓ Completed</span>
                    `}
                </div>
                <div style="display: flex; align-items: center; gap: 2rem; margin: 1rem 0; color: var(--text-light);">
                    <span>⏱️ Duration: ${video.duration}</span>
                    <span>👁️ Views: ${video.viewCount.toLocaleString()}</span>
                </div>
                <div style="margin-top: 2rem;">
                    <h3>About this lesson</h3>
                    <p>Master the concepts covered in this video lesson. This is part of the ${getSubjectById(currentSubjectId).name} curriculum.</p>
                    <div style="margin-top: 1rem; padding: 1rem; background: var(--light-bg); border-radius: 5px;">
                        <strong>📚 Learning Tips:</strong>
                        <ul style="margin-top: 0.5rem;">
                            <li>Watch the entire video without interruptions</li>
                            <li>Take notes on key concepts</li>
                            <li>Review the material before taking the exam</li>
                            <li>Mark the video as completed when you finish</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Highlight current video in list
    const items = document.querySelectorAll('.video-item');
    items.forEach(item => {
        if (parseInt(item.getAttribute('data-video-id')) === videoId) {
            item.style.background = 'var(--light-bg)';
            item.style.borderLeft = '4px solid var(--primary-color)';
        } else {
            item.style.background = '';
            item.style.borderLeft = '';
        }
    });

    // Save watch history
    saveVideoWatch(videoId);
}

/**
 * Mark video as completed
 */
function markAsCompleted(videoId) {
    markVideoCompleted(videoId, currentSubjectId);
    showAlert('Video marked as completed!', 'success');
    
    // Reload to update UI
    loadSubjectInfo(getSubjectById(currentSubjectId));
    loadVideosList();
    playVideo(videoId); // Refresh player
}

/**
 * Save video watch history
 */
function saveVideoWatch(videoId) {
    const user = auth.getCurrentUser();
    const key = `watch_history_${user.id}`;
    const history = JSON.parse(localStorage.getItem(key)) || [];

    // Check if already in history
    const exists = history.find(h => h.videoId === videoId);

    if (!exists) {
        history.push({
            videoId: videoId,
            subjectId: currentSubjectId,
            watchedAt: new Date().toISOString()
        });

        localStorage.setItem(key, JSON.stringify(history));
    }
}

/**
 * Show access denied message
 */
function showAccessDenied(subject) {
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
                    To watch videos and take exams for this subject, you need to subscribe.
                </p>
                <p style="padding: 1rem; background: rgba(255, 255, 255, 0.2); border-radius: 5px; margin-bottom: 2rem;">
                    <strong>Price:</strong> ${subject.price} EGP per month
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
