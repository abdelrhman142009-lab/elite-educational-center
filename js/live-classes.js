/**
 * LIVE CLASSES SYSTEM
 * Handles scheduling, joining, and managing live classes
 */

// Initialize Live Classes
window.addEventListener('DOMContentLoaded', function() {
    if (!auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    const user = auth.getCurrentUser();
    initializeLiveClasses(user);
});

function initializeLiveClasses(user) {
    // Show schedule button for teachers
    if (user.role === 'teacher') {
        document.getElementById('scheduleClassBtn').style.display = 'block';
        populateTeacherSubjects();
    }

    // Load and display classes
    loadLiveClasses();

    // Setup schedule form
    const scheduleForm = document.getElementById('scheduleClassForm');
    if (scheduleForm) {
        scheduleForm.addEventListener('submit', handleScheduleClass);
    }

    // Set minimum date to today
    const dateInput = document.getElementById('classDate');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;
    }
}

// Load all live classes
function loadLiveClasses() {
    const user = auth.getCurrentUser();
    let classes = JSON.parse(localStorage.getItem('liveClasses')) || [];

    // Filter based on role
    if (user.role === 'student') {
        // Students see only their grade classes
        classes = classes.filter(c => c.grade === user.grade);
    } else if (user.role === 'teacher') {
        // Teachers see only their classes
        classes = classes.filter(c => c.teacherId === user.id);
    }
    // Admin sees all classes

    displayLiveClasses(classes);
}

// Display live classes
function displayLiveClasses(classes, filter = 'all') {
    const grid = document.getElementById('liveClassesGrid');
    
    if (!classes || classes.length === 0) {
        grid.innerHTML = `<p class="text-muted" data-translate="liveClasses.noClasses">No live classes scheduled</p>`;
        LanguageManager.updateTranslatableElements();
        return;
    }

    // Filter classes
    const now = new Date();
    let filteredClasses = classes;

    if (filter === 'upcoming') {
        filteredClasses = classes.filter(c => c.status === 'upcoming');
    } else if (filter === 'live') {
        filteredClasses = classes.filter(c => c.status === 'live');
    } else if (filter === 'ended') {
        filteredClasses = classes.filter(c => c.status === 'ended');
    }

    // Sort by date
    filteredClasses.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));

    if (filteredClasses.length === 0) {
        grid.innerHTML = `<p class="text-muted" data-translate="liveClasses.noClassesFilter">No classes found for this filter</p>`;
        LanguageManager.updateTranslatableElements();
        return;
    }

    grid.innerHTML = filteredClasses.map(classItem => createClassCard(classItem)).join('');
    LanguageManager.updateTranslatableElements();

    // Update countdowns
    updateCountdowns();
    setInterval(updateCountdowns, 1000);
}

// Create class card HTML
function createClassCard(classItem) {
    const user = auth.getCurrentUser();
    const classDate = new Date(classItem.dateTime);
    const now = new Date();
    const timeUntil = classDate - now;
    
    // Determine status
    let status = classItem.status;
    let statusBadge = '';
    let actionButton = '';

    if (status === 'live') {
        statusBadge = '<span class="badge badge-danger">🔴 <span data-translate="liveClasses.liveNow">Live Now</span></span>';
        actionButton = `<button class="btn btn-primary btn-sm" onclick="joinClass(${classItem.id})" data-translate="liveClasses.joinNow">Join Now</button>`;
    } else if (status === 'upcoming') {
        statusBadge = '<span class="badge badge-warning"><span data-translate="liveClasses.upcoming">Upcoming</span></span>';
        if (timeUntil < 10 * 60 * 1000 && timeUntil > 0) {
            actionButton = `<button class="btn btn-success btn-sm" onclick="joinClass(${classItem.id})" data-translate="liveClasses.joinEarly">Join Early</button>`;
        }
    } else if (status === 'ended') {
        statusBadge = '<span class="badge badge-secondary"><span data-translate="liveClasses.ended">Ended</span></span>';
        if (classItem.recordingUrl) {
            actionButton = `<button class="btn btn-secondary btn-sm" onclick="watchRecording(${classItem.id})" data-translate="liveClasses.watchRecording">Watch Recording</button>`;
        }
    }

    // Teacher controls
    let teacherControls = '';
    if (user.role === 'teacher' && classItem.teacherId === user.id) {
        if (status === 'upcoming') {
            teacherControls = `
                <button class="btn btn-success btn-sm" onclick="startClass(${classItem.id})" data-translate="liveClasses.startClass">Start Class</button>
                <button class="btn btn-danger btn-sm" onclick="cancelClass(${classItem.id})" data-translate="liveClasses.cancel">Cancel</button>
            `;
        } else if (status === 'live') {
            teacherControls = `<button class="btn btn-danger btn-sm" onclick="endClass(${classItem.id})" data-translate="liveClasses.endClass">End Class</button>`;
        }
    }

    // Admin controls
    let adminControls = '';
    if (user.role === 'admin') {
        adminControls = `<button class="btn btn-danger btn-sm" onclick="deleteClass(${classItem.id})" data-translate="common.delete">Delete</button>`;
    }

    return `
        <div class="card" style="margin-bottom: 1.5rem;">
            <div class="card-body">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                    <div>
                        <h3 style="margin: 0 0 0.5rem 0;">${classItem.title}</h3>
                        <p class="text-muted" style="margin: 0;">
                            <span data-translate="subject.${classItem.subject.toLowerCase()}">${classItem.subject}</span> - 
                            <span data-translate="grade.${classItem.grade}">${classItem.grade}</span>
                        </p>
                    </div>
                    ${statusBadge}
                </div>
                
                <div style="margin-bottom: 1rem;">
                    <p style="margin: 0.25rem 0;"><strong>👨‍🏫 <span data-translate="liveClasses.teacher">Teacher</span>:</strong> ${classItem.teacherName}</p>
                    <p style="margin: 0.25rem 0;"><strong>📅 <span data-translate="liveClasses.date">Date</span>:</strong> ${formatDate(classDate)}</p>
                    <p style="margin: 0.25rem 0;"><strong>⏰ <span data-translate="liveClasses.time">Time</span>:</strong> ${formatTime(classDate)}</p>
                    <p style="margin: 0.25rem 0;"><strong>⏱️ <span data-translate="liveClasses.duration">Duration</span>:</strong> ${classItem.duration} <span data-translate="liveClasses.minutes">minutes</span></p>
                    ${classItem.description ? `<p style="margin: 0.5rem 0 0 0;">${classItem.description}</p>` : ''}
                </div>

                ${status === 'upcoming' ? `
                    <div class="countdown" data-class-id="${classItem.id}" data-datetime="${classItem.dateTime}" style="background: var(--light-bg); padding: 0.75rem; border-radius: 5px; text-align: center; margin-bottom: 1rem;">
                        <strong data-translate="liveClasses.startsIn">Starts in:</strong> <span class="countdown-timer">Calculating...</span>
                    </div>
                ` : ''}

                <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    ${actionButton}
                    ${teacherControls}
                    ${adminControls}
                </div>

                ${classItem.attendees && classItem.attendees.length > 0 ? `
                    <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                        <small class="text-muted">
                            <span data-translate="liveClasses.attendees">Attendees</span>: ${classItem.attendees.length}
                        </small>
                    </div>
                ` : ''}
            </div>
        </div>
    `;
}

// Update countdowns
function updateCountdowns() {
    const countdowns = document.querySelectorAll('.countdown');
    const now = new Date();

    countdowns.forEach(countdown => {
        const classDateTime = new Date(countdown.dataset.datetime);
        const diff = classDateTime - now;

        if (diff <= 0) {
            countdown.querySelector('.countdown-timer').textContent = 'Starting now...';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        let timeString = '';
        if (days > 0) timeString += `${days}d `;
        if (hours > 0 || days > 0) timeString += `${hours}h `;
        timeString += `${minutes}m ${seconds}s`;

        countdown.querySelector('.countdown-timer').textContent = timeString;
    });
}

// Filter classes
function filterClasses(filter) {
    // Update active tab
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    // Reload with filter
    const user = auth.getCurrentUser();
    let classes = JSON.parse(localStorage.getItem('liveClasses')) || [];

    if (user.role === 'student') {
        classes = classes.filter(c => c.grade === user.grade);
    } else if (user.role === 'teacher') {
        classes = classes.filter(c => c.teacherId === user.id);
    }

    displayLiveClasses(classes, filter);
}

// Schedule class modal
function openScheduleModal() {
    document.getElementById('scheduleModal').style.display = 'block';
}

function closeScheduleModal() {
    document.getElementById('scheduleModal').style.display = 'none';
    document.getElementById('scheduleClassForm').reset();
}

// Populate teacher subjects
function populateTeacherSubjects() {
    const user = auth.getCurrentUser();
    const subjectSelect = document.getElementById('classSubject');
    const gradeSelect = document.getElementById('classGrade');

    if (!user.teachingSubjects || user.teachingSubjects.length === 0) {
        subjectSelect.innerHTML = '<option value="">No subjects assigned</option>';
        return;
    }

    // Populate subjects
    subjectSelect.innerHTML = '<option value="">Select Subject</option>';
    user.teachingSubjects.forEach(subjectId => {
        const subject = getSubjectById(subjectId);
        if (subject) {
            subjectSelect.innerHTML += `<option value="${subject.name}">${subject.name}</option>`;
        }
    });

    // Populate grades
    gradeSelect.innerHTML = '<option value="">Select Grade</option>';
    for (let i = 1; i <= 12; i++) {
        gradeSelect.innerHTML += `<option value="${i}">Grade ${i}</option>`;
    }
}

// Handle schedule class
function handleScheduleClass(e) {
    e.preventDefault();

    const user = auth.getCurrentUser();
    const formData = {
        id: Date.now(),
        teacherId: user.id,
        teacherName: user.name,
        subject: document.getElementById('classSubject').value,
        grade: document.getElementById('classGrade').value,
        title: document.getElementById('classTitle').value,
        date: document.getElementById('classDate').value,
        time: document.getElementById('classTime').value,
        duration: parseInt(document.getElementById('classDuration').value),
        description: document.getElementById('classDescription').value,
        recordSession: document.getElementById('recordClass').checked,
        status: 'upcoming',
        attendees: [],
        createdAt: new Date().toISOString()
    };

    // Combine date and time
    formData.dateTime = `${formData.date}T${formData.time}`;

    // Save to localStorage
    let classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
    classes.push(formData);
    localStorage.setItem('liveClasses', JSON.stringify(classes));

    showAlert('Class scheduled successfully!', 'success');
    closeScheduleModal();
    loadLiveClasses();
}

// Start class (Teacher)
function startClass(classId) {
    const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
    const classIndex = classes.findIndex(c => c.id === classId);

    if (classIndex !== -1) {
        classes[classIndex].status = 'live';
        classes[classIndex].startedAt = new Date().toISOString();
        localStorage.setItem('liveClasses', JSON.stringify(classes));

        showAlert('Class started! Students can now join.', 'success');
        loadLiveClasses();
        
        // Auto-join the class
        joinClass(classId);
    }
}

// End class (Teacher)
function endClass(classId) {
    showConfirm('Are you sure you want to end this class?', () => {
        const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        const classIndex = classes.findIndex(c => c.id === classId);

        if (classIndex !== -1) {
            classes[classIndex].status = 'ended';
            classes[classIndex].endedAt = new Date().toISOString();
            
            // If recording was enabled, add a placeholder URL
            if (classes[classIndex].recordSession) {
                classes[classIndex].recordingUrl = `recording_${classId}.mp4`;
            }

            localStorage.setItem('liveClasses', JSON.stringify(classes));

            showAlert('Class ended successfully!', 'success');
            closeJoinModal();
            loadLiveClasses();
        }
    });
}

// Cancel class
function cancelClass(classId) {
    showConfirm('Are you sure you want to cancel this class?', () => {
        let classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        classes = classes.filter(c => c.id !== classId);
        localStorage.setItem('liveClasses', JSON.stringify(classes));

        showAlert('Class cancelled', 'info');
        loadLiveClasses();
    });
}

// Delete class (Admin)
function deleteClass(classId) {
    showConfirm('Are you sure you want to delete this class?', () => {
        let classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
        classes = classes.filter(c => c.id !== classId);
        localStorage.setItem('liveClasses', JSON.stringify(classes));

        showAlert('Class deleted', 'info');
        loadLiveClasses();
    });
}

// Join class
function joinClass(classId) {
    const user = auth.getCurrentUser();
    const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
    const classItem = classes.find(c => c.id === classId);

    if (!classItem) {
        showAlert('Class not found', 'error');
        return;
    }

    // Add user to attendees if not already there
    if (!classItem.attendees) classItem.attendees = [];
    if (!classItem.attendees.includes(user.id)) {
        classItem.attendees.push(user.id);
        localStorage.setItem('liveClasses', JSON.stringify(classes));
    }

    // Open join modal
    document.getElementById('joinModalTitle').textContent = classItem.title;
    document.getElementById('joinModal').style.display = 'block';

    // Initialize chat
    loadChatMessages(classId);
}

function closeJoinModal() {
    document.getElementById('joinModal').style.display = 'none';
}

// Watch recording
function watchRecording(classId) {
    const classes = JSON.parse(localStorage.getItem('liveClasses')) || [];
    const classItem = classes.find(c => c.id === classId);

    if (!classItem || !classItem.recordingUrl) {
        showAlert('Recording not available', 'error');
        return;
    }

    // Open recording in modal
    document.getElementById('joinModalTitle').textContent = classItem.title + ' (Recording)';
    document.getElementById('joinModal').style.display = 'block';
}

// Chat functionality
function loadChatMessages(classId) {
    const messages = JSON.parse(localStorage.getItem(`chat_${classId}`)) || [];
    const chatMessages = document.getElementById('chatMessages');

    if (messages.length === 0) {
        chatMessages.innerHTML = '<p class="text-muted" style="text-align: center;">No messages yet</p>';
        return;
    }

    chatMessages.innerHTML = messages.map(msg => `
        <div style="margin-bottom: 0.75rem;">
            <strong>${msg.userName}:</strong> ${msg.message}
            <br><small class="text-muted">${formatTime(new Date(msg.timestamp))}</small>
        </div>
    `).join('');

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function sendChatMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message) return;

    const user = auth.getCurrentUser();
    const classId = getCurrentClassId(); // You'll need to track this

    const chatMessage = {
        userId: user.id,
        userName: user.name,
        message: message,
        timestamp: new Date().toISOString()
    };

    // Save message
    const messages = JSON.parse(localStorage.getItem(`chat_${classId}`)) || [];
    messages.push(chatMessage);
    localStorage.setItem(`chat_${classId}`, JSON.stringify(messages));

    // Clear input
    input.value = '';

    // Reload messages
    loadChatMessages(classId);
}

// Helper functions
function formatDate(date) {
    return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

function formatTime(date) {
    return date.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function getSubjectById(id) {
    const subjects = [
        { id: 1, name: 'Mathematics' },
        { id: 2, name: 'English Language' },
        { id: 3, name: 'Arabic Language' },
        { id: 4, name: 'Science' },
        { id: 5, name: 'Physics' },
        { id: 6, name: 'Chemistry' },
        { id: 7, name: 'Biology' },
        { id: 8, name: 'History' },
        { id: 9, name: 'Geography' },
        { id: 10, name: 'Computer Science' }
    ];
    return subjects.find(s => s.id === id);
}

let currentClassId = null;
function getCurrentClassId() {
    return currentClassId;
}

// Close modals on outside click
window.onclick = function(event) {
    const scheduleModal = document.getElementById('scheduleModal');
    const joinModal = document.getElementById('joinModal');
    
    if (event.target === scheduleModal) {
        closeScheduleModal();
    }
    if (event.target === joinModal) {
        closeJoinModal();
    }
}
