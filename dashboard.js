// Global variables
let currentPage = 'dashboard';
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let notificationCount = 3;
let isLightTheme = false;

// Check login status
function checkAuth() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    if (!isLoggedIn || isLoggedIn !== 'true') {
    window.location.href = 'index.html';
        return false;
    }
    return true;
}

// Initialize the app
// This function sets up the initial state of the application
document.addEventListener('DOMContentLoaded', function() {
    if (checkAuth()) {
        initializeApp();
    }
});

function initializeApp() {
    // Initialize calendar
    updateCalendar();

    // Initialize progress bars with animation
    setTimeout(() => {
        animateProgressBars();
    }, 500);

    // Close dropdowns when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.notification-btn') && !e.target.closest('.user-menu')) {
            closeAllDropdowns();
        }
    });

    // Initialize search functionality
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', handleSearchInput);
    }

    // Add form submit handlers
    const assignmentForm = document.getElementById('assignmentForm');
    const profileForm = document.getElementById('profileForm');

    if (assignmentForm) {
        assignmentForm.addEventListener('submit', handleAssignmentSubmit);
    }

    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileSubmit);
    }

    // Load saved theme preference
    try {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'light') {
            isLightTheme = true;
            document.body.classList.add('light-theme');
        }
    } catch (e) {
        console.log('localStorage not available');
    }

    showToast('Welcome to YMIT Student Portal!', 'success');
}

// Theme Toggle Function - Improved readability
// Logout function
function logout() {
    // Clear all session data
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    localStorage.removeItem('theme');
    
    // Redirect to login page
    window.location.href = 'index.html';
}

function toggleTheme() {
    isLightTheme = !isLightTheme;
    const body = document.body;
    const themeIcon = document.getElementById('theme-icon');

    if (isLightTheme) {
        body.classList.add('light-theme');
        themeIcon.className = 'fas fa-moon';
        showToast('Switched to light theme', 'info');
    } else {
        body.classList.remove('light-theme');
        themeIcon.className = 'fas fa-sun';
        showToast('Switched to dark theme', 'info');
    }

    // Save theme preference to localStorage if available
    try {
        localStorage.setItem('theme', isLightTheme ? 'light' : 'dark');
    } catch (e) {
        console.log('localStorage not available');
    }
}

// Navigation functions
function navigateTo(page) {
    // Hide all pages
    const allPages = document.querySelectorAll('.page-content');
    allPages.forEach(p => p.classList.remove('active'));

    // Show selected page
    const targetPage = document.getElementById(page);
    if (targetPage) {
        targetPage.classList.add('active');
        currentPage = page;
    }

    // Update navigation links
    const allNavLinks = document.querySelectorAll('.nav-link');
    allNavLinks.forEach(link => link.classList.remove('active'));

    const activeLink = document.querySelector(`[onclick="navigateTo('${page}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }

    // Close sidebar on mobile
    if (window.innerWidth <= 768) {
        toggleSidebar();
    }

    // Reinitialize progress bars for the new page
    setTimeout(() => {
        animateProgressBars();
    }, 100);

    showToast(`Navigated to ${page.charAt(0).toUpperCase() + page.slice(1)}`, 'info');
}

// Ensure calendar is updated on page load
updateCalendar();

// Rest of JavaScript functions remain the same as original...
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('open');
}

function toggleDropdown(dropdownId) {
    const dropdown = document.getElementById(dropdownId);
    const isOpen = dropdown.classList.contains('show');

    closeAllDropdowns();

    if (!isOpen) {
        dropdown.classList.add('show');
    }
}

function closeAllDropdowns() {
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
        dropdown.classList.remove('show');
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

function animateProgressBars() {
    const progressBars = document.querySelectorAll('.progress-fill');
    progressBars.forEach(bar => {
        const width = bar.getAttribute('data-width');
        if (width) {
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = width + '%';
            }, 200);
        }
    });
}

function updateCalendar() {
    console.log('Updating calendar...');
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const currentMonthElement = document.getElementById('current-month');
    const calendarDays = document.getElementById('calendar-days');
    
    console.log('Current month element:', currentMonthElement);
    console.log('Calendar days element:', calendarDays);

    // Update month and year display
    if (currentMonthElement) {
        currentMonthElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;
    }

    if (calendarDays) {
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const today = new Date();
        const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

        calendarDays.innerHTML = '';

        // Add previous month's days
        for (let i = firstDay - 1; i >= 0; i--) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'day other-month';
            emptyDay.textContent = prevMonthDays - i;
            calendarDays.appendChild(emptyDay);
        }

        // Add current month's days
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'day';
            dayElement.textContent = day;

            if (currentYear === today.getFullYear() &&
                currentMonth === today.getMonth() &&
                day === today.getDate()) {
                dayElement.classList.add('today');
            }

            // Example events - you can customize these
            if ([5, 12, 19, 26].includes(day)) {
                dayElement.classList.add('has-event');
                dayElement.setAttribute('title', 'Event scheduled');
            }

            dayElement.addEventListener('click', () => {
                showToast(`Selected date: ${monthNames[currentMonth]} ${day}, ${currentYear}`, 'info');
            });

            calendarDays.appendChild(dayElement);
        }

        // Add next month's days to fill the remaining grid
        const totalDays = firstDay + daysInMonth;
        const remainingDays = 42 - totalDays; // 6 rows × 7 days = 42 total grid spots

        for (let i = 1; i <= remainingDays; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'day other-month';
            emptyDay.textContent = i;
            calendarDays.appendChild(emptyDay);
        }
    }
}

function previousMonth() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    updateCalendar();
}

function nextMonth() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    updateCalendar();
}

function handleSearch(event) {
    if (event.key === 'Enter') {
        const query = event.target.value;
        if (query.trim()) {
            showToast(`Searching for: "${query}"`, 'info');
        }
    }
}

function handleSearchInput(event) {
    const query = event.target.value.toLowerCase();
}

function markAsRead(element) {
    element.style.opacity = '0.6';
    element.style.transform = 'translateX(-10px)';

    setTimeout(() => {
        element.remove();
        notificationCount--;
        updateNotificationBadge();
        showToast('Notification marked as read', 'success');
    }, 300);
}

function updateNotificationBadge() {
    const badge = document.getElementById('notificationCount');
    if (badge) {
        badge.textContent = notificationCount;
        if (notificationCount === 0) {
            badge.style.display = 'none';
        }
    }
}

function handleAssignmentSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.target);

    const submitButton = event.target.querySelector('button[type="submit"]');
    submitButton.innerHTML = '<div class="loading"></div> Creating...';
    submitButton.disabled = true;

    setTimeout(() => {
        closeModal('assignmentModal');
        showToast('Assignment created successfully!', 'success');
        submitButton.innerHTML = '<i class="fas fa-plus"></i> Create Assignment';
        submitButton.disabled = false;
        event.target.reset();
    }, 2000);
}

function handleProfileSubmit(event) {
    event.preventDefault();

    const submitButton = event.target.querySelector('button[type="submit"]');
    submitButton.innerHTML = '<div class="loading"></div> Saving...';
    submitButton.disabled = true;

    setTimeout(() => {
        closeModal('profileModal');
        showToast('Profile updated successfully!', 'success');
        submitButton.innerHTML = '<i class="fas fa-save"></i> Save Changes';
        submitButton.disabled = false;
    }, 2000);
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icon = type === 'success' ? 'check-circle' :
                type === 'error' ? 'exclamation-circle' : 'info-circle';

    toast.innerHTML = `
        <i class="fas fa-${icon} toast-icon"></i>
        <span>${message}</span>
    `;

    const container = document.getElementById('toastContainer');
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}

function downloadReport() {
    showToast('Downloading report...', 'info');
    setTimeout(() => {
        showToast('Report downloaded successfully!', 'success');
    }, 2000);
}

function logout() {
    showToast('Logging out...', 'info');
    
    // Clear all session data
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_data');
    localStorage.removeItem('theme');
    
    // Small delay to show the logout message
    setTimeout(() => {
    // Redirect to login page
    window.location.href = 'index.html';
    }, 1000);
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    if (event.target.classList.contains('modal')) {
        const modalId = event.target.id;
        closeModal(modalId);
    }
});

// Handle escape key to close modals
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
            closeModal(openModal.id);
        }
        closeAllDropdowns();
    }
});

// Responsive sidebar handling
window.addEventListener('resize', function() {
    if (window.innerWidth > 768) {
        const sidebar = document.getElementById('sidebar');
        sidebar.classList.remove('open');
    }
});

// Quiz Enhancement Features

// Initialize pending quizzes
const pendingQuizzes = [
    {
        title: "TypeScript Fundamentals",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        questions: 20,
        minutes: 25,
        points: 80,
        topics: ["Types", "Interfaces", "Generics", "Advanced Types"]
    },
    {
        title: "React State Management",
        description: "Full Stack Web Development",
        difficulty: "Hard",
        questions: 30,
        minutes: 40,
        points: 120,
        topics: ["Redux", "Context API", "Hooks", "State Patterns"]
    },
    {
        title: "Node.js Backend Development",
        description: "Full Stack Web Development",
        difficulty: "Hard",
        questions: 25,
        minutes: 35,
        points: 100,
        topics: ["Express", "MongoDB", "RESTful APIs", "Authentication"]
    }
];

// Function to create quiz cards
function createQuizCards() {
    const pendingQuizzesContainer = document.getElementById('pending-quizzes');
    if (!pendingQuizzesContainer) return;
    
    // Clear any existing quiz cards
    pendingQuizzesContainer.innerHTML = '';

    pendingQuizzes.forEach(quiz => {
        const card = document.createElement('div');
        card.className = 'quiz-card';
        
        card.innerHTML = `
            <div class="quiz-header">
                <div class="difficulty ${quiz.difficulty.toLowerCase()}">${quiz.difficulty}</div>
                <h3>${quiz.title}</h3>
                <p class="quiz-desc">${quiz.description}</p>
            </div>
            <div class="quiz-meta">
                <div class="meta-item">
                    <i class="fas fa-question-circle"></i>
                    <div>
                        <h3>${quiz.questions}</h3>
                        <span>Questions</span>
                    </div>
                </div>
                <div class="meta-item">
                    <i class="fas fa-clock"></i>
                    <div>
                        <h3>${quiz.minutes}</h3>
                        <span>Minutes</span>
                    </div>
                </div>
                <div class="meta-item">
                    <i class="fas fa-star"></i>
                    <div>
                        <h3>${quiz.points}</h3>
                        <span>Points</span>
                    </div>
                </div>
            </div>
            <div class="topics-covered">
                <h4>Topics Covered:</h4>
                <div class="topics-list">
                    ${quiz.topics.map(topic => `<span class="topic-tag">${topic}</span>`).join('')}
                </div>
            </div>
            <button class="start-quiz-btn">
                <span>Start Quiz</span>
                <i class="fas fa-arrow-right"></i>
            </button>
        `;

        // Add click handler for the start button
        const startBtn = card.querySelector('.start-quiz-btn');
        startBtn.addEventListener('click', () => startQuiz(quiz.title));

        pendingQuizzesContainer.appendChild(card);
    });
}

// Completed quizzes data
const completedQuizzes = [
    {
        title: "HTML5 Advanced Features",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        score: 92,
        totalPoints: 100,
        completedDate: "2025-08-25",
        topics: ["Canvas", "WebSocket", "Storage", "Media"]
    },
    {
        title: "CSS Grid & Flexbox",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        score: 88,
        totalPoints: 100,
        completedDate: "2025-08-23",
        topics: ["Grid Layout", "Flexbox", "Responsive Design"]
    },
    {
        title: "JavaScript Basics",
        description: "Full Stack Web Development",
        difficulty: "Easy",
        score: 95,
        totalPoints: 80,
        completedDate: "2025-08-20",
        topics: ["Variables", "Functions", "Objects", "Arrays"]
    },
    {
        title: "JavaScript ES6+",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        score: 85,
        totalPoints: 100,
        completedDate: "2025-08-18",
        topics: ["Arrow Functions", "Destructuring", "Modules"]
    },
    {
        title: "Git Version Control",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        score: 90,
        totalPoints: 90,
        completedDate: "2025-08-15",
        topics: ["Branches", "Merge", "Rebase", "Git Flow"]
    },
    {
        title: "RESTful API Design",
        description: "Full Stack Web Development",
        difficulty: "Hard",
        score: 87,
        totalPoints: 120,
        completedDate: "2025-08-12",
        topics: ["REST Principles", "API Security", "Documentation"]
    },
    {
        title: "Database Fundamentals",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        score: 93,
        totalPoints: 100,
        completedDate: "2025-08-10",
        topics: ["SQL", "NoSQL", "Indexing", "Transactions"]
    },
    {
        title: "Web Security",
        description: "Full Stack Web Development",
        difficulty: "Hard",
        score: 82,
        totalPoints: 120,
        completedDate: "2025-08-08",
        topics: ["XSS", "CSRF", "Authentication", "HTTPS"]
    },
    {
        title: "React Basics",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        score: 89,
        totalPoints: 100,
        completedDate: "2025-08-05",
        topics: ["Components", "Props", "State", "Lifecycle"]
    },
    {
        title: "UI/UX Principles",
        description: "Full Stack Web Development",
        difficulty: "Easy",
        score: 96,
        totalPoints: 80,
        completedDate: "2025-08-03",
        topics: ["User Experience", "Design Patterns", "Accessibility"]
    },
    {
        title: "Responsive Design",
        description: "Full Stack Web Development",
        difficulty: "Medium",
        score: 91,
        totalPoints: 100,
        completedDate: "2025-08-01",
        topics: ["Media Queries", "Mobile First", "Breakpoints"]
    },
    {
        title: "Testing Fundamentals",
        description: "Full Stack Web Development",
        difficulty: "Hard",
        score: 84,
        totalPoints: 120,
        completedDate: "2025-07-30",
        topics: ["Unit Testing", "Integration Testing", "E2E Testing"]
    }
];

// Function to create completed quiz cards
function createCompletedQuizCards() {
    const completedQuizzesContainer = document.getElementById('completed-quizzes');
    if (!completedQuizzesContainer) return;

    // Clear existing content
    completedQuizzesContainer.innerHTML = '';

    completedQuizzes.forEach(quiz => {
        const card = document.createElement('div');
        card.className = 'quiz-card completed';
        
        const scorePercentage = Math.round((quiz.score / quiz.totalPoints) * 100);
        const scoreClass = scorePercentage >= 90 ? 'excellent' : 
                          scorePercentage >= 80 ? 'good' : 
                          scorePercentage >= 70 ? 'average' : 'needs-improvement';

        card.innerHTML = `
            <div class="quiz-content">
                <div class="quiz-header">
                    <div class="difficulty ${quiz.difficulty.toLowerCase()}">${quiz.difficulty}</div>
                    <h3>${quiz.title}</h3>
                    <p class="quiz-desc">${quiz.description}</p>
                </div>
                <div class="score-display ${scoreClass}">
                    <div class="score-circle">
                        <svg viewBox="0 0 36 36" class="circular-chart">
                            <path class="circle-bg" d="M18 2.0845
                                a 15.9155 15.9155 0 0 1 0 31.831
                                a 15.9155 15.9155 0 0 1 0 -31.831"/>
                            <path class="circle" stroke-dasharray="${scorePercentage}, 100" d="M18 2.0845
                                a 15.9155 15.9155 0 0 1 0 31.831
                                a 15.9155 15.9155 0 0 1 0 -31.831"/>
                        </svg>
                        <div class="score-text">
                            <span class="score-percentage">${scorePercentage}%</span>
                            <span class="score-label">Score</span>
                        </div>
                    </div>
                </div>
                <div class="topics-covered">
                    <h4>Topics Covered:</h4>
                    <div class="topics-list">
                        ${quiz.topics.map(topic => `<span class="topic-tag">${topic}</span>`).join('')}
                    </div>
                </div>
                <div class="completion-date">
                    Completed on ${new Date(quiz.completedDate).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                    })}
                </div>
            </div>
            <button class="review-quiz-btn">
                <span>Review Quiz</span>
                <i class="fas fa-book"></i>
            </button>`;

        // Add click handler for the review button
        const reviewBtn = card.querySelector('.review-quiz-btn');
        reviewBtn.addEventListener('click', () => reviewQuiz(quiz.title));

        completedQuizzesContainer.appendChild(card);
    });
}

// Start quiz function
function startQuiz(quizTitle) {
    showToast(`Starting ${quizTitle}...`, 'success');
    // Additional quiz start logic can be added here
}

// Review quiz function
function reviewQuiz(quizTitle) {
    showToast(`Reviewing ${quizTitle}...`, 'info');
    // Additional review logic can be added here
}

// Certificate data
const certificates = [
    {
        id: "YMIT-JS-2025-001",
        title: "JavaScript Mastery",
        issueDate: "2025-08-15",
        grade: "A+",
        score: 95,
        instructor: "Dr. Sarah Mitchell",
        courseDuration: "12 weeks",
        skills: ["ES6+", "Async Programming", "DOM Manipulation", "Design Patterns"],
        projectTitle: "E-commerce Platform",
        imageUrl: "https://example.com/cert-js.jpg"
    },
    {
        id: "YMIT-REACT-2025-002",
        title: "React Development",
        issueDate: "2025-07-30",
        grade: "A",
        score: 92,
        instructor: "Prof. James Wilson",
        courseDuration: "10 weeks",
        skills: ["React Hooks", "Redux", "React Router", "Testing"],
        projectTitle: "Social Media Dashboard",
        imageUrl: "https://example.com/cert-react.jpg"
    },
    {
        id: "YMIT-NODE-2025-003",
        title: "Node.js Backend",
        issueDate: "2025-07-15",
        grade: "A",
        score: 90,
        instructor: "Dr. Michael Chen",
        courseDuration: "8 weeks",
        skills: ["Express.js", "MongoDB", "REST APIs", "Authentication"],
        projectTitle: "Task Management API",
        imageUrl: "https://example.com/cert-node.jpg"
    }
];

// Function to create certificate cards
function createCertificateCards() {
    const certificateGrid = document.querySelector('.certificate-grid');
    if (!certificateGrid) return;

    certificateGrid.innerHTML = '';

    certificates.forEach((cert, index) => {
        const card = document.createElement('div');
        card.className = 'certificate-card-detailed';
        card.setAttribute('data-aos', 'fade-up');
        card.setAttribute('data-aos-delay', `${index * 100}`);

        const dateFormatted = new Date(cert.issueDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        card.innerHTML = `
            <div class="cert-header">
                <div class="cert-badge">
                    <i class="fas fa-certificate"></i>
                </div>
                <div class="cert-title">
                    <h3>${cert.title}</h3>
                    <p>Issued on ${dateFormatted}</p>
                </div>
                <div class="cert-grade ${getGradeClass(cert.grade)}">
                    ${cert.grade}
                </div>
            </div>
            <div class="cert-body">
                <div class="cert-stats">
                    <div class="stat-item">
                        <span class="label">Score</span>
                        <span class="value">${cert.score}%</span>
                    </div>
                    <div class="stat-item">
                        <span class="label">Duration</span>
                        <span class="value">${cert.courseDuration}</span>
                    </div>
                </div>
                <div class="cert-skills">
                    <h4>Skills Acquired</h4>
                    <div class="skills-list">
                        ${cert.skills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                    </div>
                </div>
                <div class="cert-project">
                    <h4>Final Project</h4>
                    <p>${cert.projectTitle}</p>
                </div>
            </div>
            <div class="cert-footer">
                <p class="cert-id">Certificate ID: ${cert.id}</p>
                <button class="view-cert-btn" onclick="viewCertificate('${cert.id}')">
                    View Certificate
                    <i class="fas fa-external-link-alt"></i>
                </button>
            </div>
        `;

        certificateGrid.appendChild(card);
    });
}

// Function to get grade class for styling
function getGradeClass(grade) {
    switch(grade) {
        case 'A+': return 'grade-aplus';
        case 'A': return 'grade-a';
        case 'B': return 'grade-b';
        default: return 'grade-other';
    }
}

// Billing and Payment Data
const paymentMethods = {
    easypaisa: {
        name: "Easypaisa",
        icon: "fas fa-mobile-alt",
        accountName: "YMIT Education",
        accountNumber: "0311-XXXXXXX",
        instructions: [
            "Open Easypaisa mobile app or dial *786#",
            "Select 'Pay Bill'",
            "Enter YMIT merchant ID: 783XXX",
            "Enter your Student ID as reference",
            "Enter amount and confirm payment"
        ]
    },
    jazzcash: {
        name: "JazzCash",
        icon: "fas fa-wallet",
        accountName: "YMIT Learning",
        accountNumber: "0300-XXXXXXX",
        instructions: [
            "Open JazzCash mobile app or dial *786#",
            "Select 'Pay Bill'",
            "Enter YMIT merchant code: 785XXX",
            "Enter your Student ID as reference",
            "Enter amount and confirm payment"
        ]
    },
    bankTransfer: {
        name: "Bank Transfer",
        icon: "fas fa-university",
        bankName: "HBL (Habib Bank Limited)",
        accountTitle: "YMIT Education Services",
        accountNumber: "1234-XXXXXXXXX",
        iban: "PK36 HABB XXXX XXXX XXXX XXXX",
        branchCode: "0123",
        instructions: [
            "Use your bank's app or visit nearest branch",
            "Select fund transfer or deposit",
            "Enter YMIT account details",
            "Add your Student ID in reference",
            "Keep screenshot/receipt of payment"
        ]
    }
};

const tuitionFees = {
    currentSemester: {
        name: "Fall Semester 2025",
        totalFee: 45000,
        paid: 30000,
        remaining: 15000,
        dueDate: "2025-09-15",
        breakdown: [
            { item: "Tuition Fee", amount: 35000 },
            { item: "Lab Charges", amount: 5000 },
            { item: "Library Fee", amount: 3000 },
            { item: "Extra Curricular", amount: 2000 }
        ]
    },
    installments: [
        {
            dueDate: "2025-09-15",
            amount: 15000,
            status: "pending",
            installmentNo: 3,
            lastDate: "2025-09-20"
        }
    ],
    previousPayments: [
        {
            date: "2025-08-15",
            amount: 15000,
            method: "JazzCash",
            status: "completed",
            receiptNo: "YMIT-25-0815-001",
            installmentNo: 2
        },
        {
            date: "2025-07-15",
            amount: 15000,
            method: "Bank Transfer",
            status: "completed",
            receiptNo: "YMIT-25-0715-001",
            installmentNo: 1
        }
    ]
};

// Initialize billing section
function initializeBilling() {
    const billingContent = document.getElementById('billing');
    if (!billingContent) return;

    // Add billing section header
    const header = document.createElement('div');
    header.className = 'billing-section-header';
    header.innerHTML = `
        <h2>Billing & Payments</h2>
        <p>Manage your subscription, view payment history, and make secure payments through our trusted payment partners.</p>
    `;
    billingContent.appendChild(header);

    const billingGrid = document.querySelector('.billing-grid');
    if (!billingGrid) return;

    // Clear existing content
    billingGrid.innerHTML = '';

    // Current Plan Card
    const currentPlanCard = createCurrentPlanCard();
    billingGrid.appendChild(currentPlanCard);

    // Payment Methods Card
    const paymentMethodsCard = createPaymentMethodsCard();
    billingGrid.appendChild(paymentMethodsCard);

    // Payment History Card
    const historyCard = createPaymentHistoryCard();
    billingGrid.appendChild(historyCard);
}

function createCurrentPlanCard() {
    const card = document.createElement('div');
    card.className = 'billing-card';
    card.setAttribute('data-aos', 'fade-up');
    card.setAttribute('data-aos-duration', '1000');
    
    const paidPercentage = (tuitionFees.currentSemester.paid / tuitionFees.currentSemester.totalFee) * 100;
    const formattedDueDate = new Date(tuitionFees.installments[0].dueDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    card.innerHTML = `
        <div class="billing-card-header">
            <h3>Semester Fees</h3>
            <span class="status ${paidPercentage === 100 ? 'completed' : 'pending'}">
                ${paidPercentage === 100 ? 'Paid' : 'Pending'}
            </span>
        </div>
        <div class="billing-card-body">
            <div class="current-plan">
                <h4>${tuitionFees.currentSemester.name}</h4>
                <div class="fee-summary">
                    <div class="fee-item">
                        <span class="label">Total Fee</span>
                        <span class="amount">PKR ${tuitionFees.currentSemester.totalFee.toLocaleString()}</span>
                    </div>
                    <div class="fee-item">
                        <span class="label">Paid Amount</span>
                        <span class="amount success">PKR ${tuitionFees.currentSemester.paid.toLocaleString()}</span>
                    </div>
                    <div class="fee-item">
                        <span class="label">Remaining</span>
                        <span class="amount warning">PKR ${tuitionFees.currentSemester.remaining.toLocaleString()}</span>
                    </div>
                </div>
                <p class="due-date">Next installment due: ${formattedDueDate}</p>
                <div class="progress-bar">
                    <div class="progress" style="width: ${paidPercentage}%"></div>
                </div>
                <p class="days-left">Last date: ${new Date(tuitionFees.installments[0].lastDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                })}</p>
            </div>
            <button class="pay-now-btn" onclick="showPaymentModal('fee')">
                <i class="fas fa-money-bill-wave"></i> Pay Installment
            </button>
        </div>
    `;
    return card;
}

function createPaymentMethodsCard() {
    const card = document.createElement('div');
    card.className = 'billing-card payment-methods';
    
    const methodsHTML = Object.entries(paymentMethods).map(([key, method]) => `
        <div class="payment-method" onclick="showPaymentInstructions('${key}')">
            <div class="method-icon">
                <i class="${method.icon}"></i>
            </div>
            <div class="method-details">
                <h4>${method.name}</h4>
                <p>${method.accountNumber || method.iban}</p>
            </div>
            <i class="fas fa-chevron-right"></i>
        </div>
    `).join('');

    card.innerHTML = `
        <div class="billing-card-header">
            <h3>Payment Methods</h3>
        </div>
        <div class="billing-card-body">
            ${methodsHTML}
        </div>
    `;
    return card;
}

function createPaymentHistoryCard() {
    const card = document.createElement('div');
    card.className = 'billing-card history';
    
    const paymentHistory = tuitionFees.previousPayments.map(payment => {
        const date = new Date(payment.date).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
        
        return `
            <div class="history-item">
                <div class="payment-info">
                    <i class="${payment.method === 'JazzCash' ? 'fas fa-mobile-alt' : 
                             payment.method === 'Easypaisa' ? 'fas fa-wallet' : 
                             'fas fa-university'}"></i>
                    <div>
                        <h4>Installment ${payment.installmentNo}</h4>
                        <p>Via ${payment.method} • ${date}</p>
                        <span class="receipt-no">${payment.receiptNo}</span>
                    </div>
                </div>
                <div class="payment-amount successful">
                    PKR ${payment.amount.toLocaleString()}
                </div>
            </div>
        `;
    }).join('');

    card.innerHTML = `
        <div class="billing-card-header">
            <h3>Payment History</h3>
            <button class="view-all-btn" onclick="showAllPayments()">View All</button>
        </div>
        <div class="billing-card-body">
            <div class="payment-history">
                ${paymentHistory}
            </div>
        </div>
    `;
    return card;
}

function showAllPayments() {
    const modal = document.getElementById('paymentModal');
    if (!modal) return;

    const allPayments = [...tuitionFees.previousPayments].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    const paymentsByMonth = allPayments.reduce((acc, payment) => {
        const date = new Date(payment.date);
        const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        
        if (!acc[monthYear]) {
            acc[monthYear] = [];
        }
        acc[monthYear].push(payment);
        return acc;
    }, {});

    const historyHTML = Object.entries(paymentsByMonth).map(([monthYear, payments]) => `
        <div class="payment-month">
            <h3>${monthYear}</h3>
            ${payments.map(payment => `
                <div class="history-item">
                    <div class="payment-info">
                        <i class="${payment.method === 'JazzCash' ? 'fas fa-mobile-alt' : 
                                 payment.method === 'Easypaisa' ? 'fas fa-wallet' : 
                                 'fas fa-university'}"></i>
                        <div>
                            <h4>Installment ${payment.installmentNo}</h4>
                            <p>Via ${payment.method} • ${new Date(payment.date).toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric'
                            })}</p>
                            <span class="receipt-no">${payment.receiptNo}</span>
                        </div>
                    </div>
                    <div class="payment-amount successful">
                        PKR ${payment.amount.toLocaleString()}
                    </div>
                </div>
            `).join('')}
        </div>
    `).join('');

    modal.innerHTML = `
        <div class="modal-content payment-history-full">
            <div class="modal-header">
                <h2>Payment History</h2>
                <button class="close-btn" onclick="closeModal('paymentModal')">&times;</button>
            </div>
            <div class="history-summary">
                <div class="summary-item">
                    <span class="label">Total Paid</span>
                    <span class="amount">PKR ${tuitionFees.currentSemester.paid.toLocaleString()}</span>
                </div>
                <div class="summary-item">
                    <span class="label">Remaining</span>
                    <span class="amount warning">PKR ${tuitionFees.currentSemester.remaining.toLocaleString()}</span>
                </div>
                <div class="summary-item">
                    <span class="label">Next Due</span>
                    <span class="amount">${new Date(tuitionFees.installments[0].dueDate).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric'
                    })}</span>
                </div>
            </div>
            <div class="payment-history-list">
                ${historyHTML}
            </div>
        </div>
    `;

    openModal('paymentModal');
}

function showPaymentInstructions(methodKey) {
    const method = paymentMethods[methodKey];
    if (!method) return;

    const modal = document.getElementById('paymentModal');
    if (!modal) return;

    modal.innerHTML = `
        <div class="modal-content payment-instructions">
            <button class="close-btn" onclick="closeModal('paymentModal')">&times;</button>
            <div class="payment-method-header">
                <i class="${method.icon}"></i>
                <h2>${method.name} Payment Instructions</h2>
            </div>
            <div class="account-details">
                ${method.bankName ? `<p><strong>Bank:</strong> ${method.bankName}</p>` : ''}
                <p><strong>Account Title:</strong> ${method.accountTitle || method.accountName}</p>
                <p><strong>Account Number:</strong> ${method.accountNumber}</p>
                ${method.iban ? `<p><strong>IBAN:</strong> ${method.iban}</p>` : ''}
                ${method.branchCode ? `<p><strong>Branch Code:</strong> ${method.branchCode}</p>` : ''}
            </div>
            <div class="instructions-list">
                <h3>Steps to Pay:</h3>
                <ol>
                    ${method.instructions.map(instruction => `<li>${instruction}</li>`).join('')}
                </ol>
            </div>
            <div class="payment-note">
                <i class="fas fa-info-circle"></i>
                <p>After making the payment, please email the payment proof to support@ymit.edu with your Student ID.</p>
            </div>
            <div class="qr-code-section">
                <img src="path/to/qr-code.png" alt="Payment QR Code">
                <p>Scan QR code for quick payment</p>
            </div>
        </div>
    `;

    openModal('paymentModal');
}

function showPaymentModal(type) {
    const modal = document.getElementById('paymentModal');
    if (!modal) return;

    const currentInstallment = tuitionFees.installments[0];
    
    modal.innerHTML = `
        <div class="modal-content payment-form">
            <button class="close-btn" onclick="closeModal('paymentModal')">&times;</button>
            <h2>Pay Semester Fee</h2>
            
            <div class="fee-details">
                <div class="semester-info">
                    <h3>${tuitionFees.currentSemester.name}</h3>
                    <div class="installment-details">
                        <p class="label">Installment ${currentInstallment.installmentNo} of 3</p>
                        <div class="amount">PKR ${currentInstallment.amount.toLocaleString()}</div>
                    </div>
                </div>
                
                <div class="fee-breakdown">
                    <h4>Fee Breakdown</h4>
                    <div class="breakdown-list">
                        ${tuitionFees.currentSemester.breakdown.map(item => `
                            <div class="breakdown-item">
                                <span class="item-name">${item.item}</span>
                                <span class="item-amount">PKR ${item.amount.toLocaleString()}</span>
                            </div>
                        `).join('')}
                        <div class="breakdown-total">
                            <span>Total Semester Fee</span>
                            <span>PKR ${tuitionFees.currentSemester.totalFee.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
                
                <div class="payment-schedule">
                    <h4>Payment Schedule</h4>
                    <div class="due-dates">
                        <p><strong>Due Date:</strong> ${new Date(currentInstallment.dueDate).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })}</p>
                        <p><strong>Last Date:</strong> ${new Date(currentInstallment.lastDate).toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })}</p>
                        <p class="note">Note: Late payment will incur additional charges</p>
                    </div>
                </div>
            </div>

            <button class="proceed-payment-btn" onclick="showPaymentMethodSelection({ 
                amount: ${currentInstallment.amount}, 
                type: 'fee',
                installmentNo: ${currentInstallment.installmentNo}
            })">
                Proceed to Payment
                <i class="fas fa-arrow-right"></i>
            </button>
        </div>
    `;

    openModal('paymentModal');
}

function proceedToPayment() {
    const selectedPlan = document.querySelector('input[name="plan"]:checked');
    if (!selectedPlan) {
        showToast('Please select a plan to continue', 'error');
        return;
    }

    const planDetails = subscriptionPlans.find(plan => plan.name === selectedPlan.value);
    if (!planDetails) return;

    showPaymentMethodSelection(planDetails);
}

function showPaymentMethodSelection(details) {
    const modal = document.getElementById('paymentModal');
    if (!modal) return;

    modal.innerHTML = `
        <div class="modal-content payment-selection">
            <button class="close-btn" onclick="closeModal('paymentModal')">&times;</button>
            <h2>Select Payment Method</h2>
            <div class="selected-plan-summary">
                <h3>${details.type === 'fee' ? `Installment ${details.installmentNo}` : details.name}</h3>
                <div class="plan-amount">PKR ${details.amount.toLocaleString()}</div>
            </div>
            <div class="payment-methods-grid">
                ${Object.entries(paymentMethods).map(([key, method]) => `
                    <div class="payment-method-option" onclick="showPaymentInstructions('${key}')">
                        <i class="${method.icon}"></i>
                        <h4>${method.name}</h4>
                        <p>Pay via ${method.name}</p>
                        ${method.recommended ? '<span class="recommended-badge">Recommended</span>' : ''}
                    </div>
                `).join('')}
            </div>
            <p class="payment-note">
                <i class="fas fa-info-circle"></i>
                Please ensure to include your Student ID and Installment Number in the payment reference
            </p>
        </div>
    `;
}

// Function to view certificate
function viewCertificate(certId) {
    const cert = certificates.find(c => c.id === certId);
    if (!cert) return;

    const modal = document.getElementById('certificateModal');
    if (!modal) return;

    const certView = modal.querySelector('.certificate-full-view');
    if (!certView) return;

    certView.innerHTML = `
        <div class="cert-content">
            <h2>Certificate of Completion</h2>
            <p class="cert-awarded-to">This is to certify that</p>
            <h3 class="cert-student-name">${localStorage.getItem('userName') || 'Student Name'}</h3>
            <p class="cert-description">has successfully completed the course</p>
            <h1 class="cert-course-title">${cert.title}</h1>
            <div class="cert-details">
                <p><strong>Grade:</strong> ${cert.grade}</p>
                <p><strong>Score:</strong> ${cert.score}%</p>
                <p><strong>Instructor:</strong> ${cert.instructor}</p>
                <p><strong>Duration:</strong> ${cert.courseDuration}</p>
                <p><strong>Completed:</strong> ${new Date(cert.issueDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                })}</p>
                <p><strong>Certificate ID:</strong> ${cert.id}</p>
            </div>
            <div class="cert-footer">
                <div class="cert-signatures">
                    <div class="signature">
                        <img src="path/to/signature1.png" alt="Instructor Signature">
                        <p>${cert.instructor}</p>
                        <span>Course Instructor</span>
                    </div>
                    <div class="signature">
                        <img src="path/to/signature2.png" alt="Director Signature">
                        <p>Dr. Robert Johnson</p>
                        <span>Program Director</span>
                    </div>
                </div>
            </div>
        </div>
    `;

    openModal('certificateModal');
}

// Call createQuizCards when the page loads
document.addEventListener('DOMContentLoaded', function() {
    if (checkAuth()) {
        createQuizCards();
        createCompletedQuizCards();
        createCertificateCards();
        initializeBilling();
    }
});

// Animated progress chart for quiz performance with improved visualization
function initializeQuizChart() {
    const ctx = document.getElementById('quizPerformanceChart').getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 400);
    gradient.addColorStop(0, 'rgba(46, 125, 138, 0.3)'); // Slightly more visible gradient
    gradient.addColorStop(1, 'rgba(46, 125, 138, 0)');

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            datasets: [{
                label: 'Monthly Average',
                data: [75, 82, 88, 85, 92, 90, 88, 95, 92, 96, 94, 92],
                borderColor: '#2e7d8a',
                backgroundColor: gradient,
                tension: 0.4,
                fill: true,
                borderWidth: 2.5, // Slightly thicker line
                pointRadius: 4, // Larger points
                pointHoverRadius: 6,
                pointBackgroundColor: '#fff'
            },
            {
                label: 'Target Score',
                data: [80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80, 80],
                borderColor: '#ff8854',
                borderDash: [5, 5],
                fill: false,
                borderWidth: 2,
                pointRadius: 0 // Hide points on target line
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#fff',
                        usePointStyle: true,
                        padding: 20,
                        font: {
                            size: 12
                        }
                    }
                },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: {
                        size: 14,
                        weight: 'bold'
                    },
                    bodyFont: {
                        size: 13
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#fff',
                        font: {
                            size: 11
                        },
                        padding: 8
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    },
                    ticks: {
                        color: '#fff',
                        font: {
                            size: 11
                        },
                        padding: 8
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'nearest'
            }
        }
    });
}

// Quiz tab switching
document.querySelectorAll('.quiz-tabs .tab-btn').forEach(button => {
    button.addEventListener('click', () => {
        document.querySelectorAll('.quiz-tabs .tab-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        const tabId = button.getAttribute('data-tab');
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
            if (content.id === `${tabId}-quizzes`) {
                content.classList.add('active');
            }
        });
    });
});

// Animated circular progress for completed quizzes
function initializeQuizScores() {
    document.querySelectorAll('.quiz-score-circle').forEach(circle => {
        const score = parseInt(circle.querySelector('.score-text').textContent);
        const path = circle.querySelector('path');
        const circumference = 100;
        const offset = circumference - (score / 100) * circumference;
        path.style.strokeDasharray = `${circumference} ${circumference}`;
        path.style.strokeDashoffset = offset;
    });
}

// Enhanced quiz timer functionality with warning states
function startQuizTimer(duration, display) {
    let timer = duration;
    const warningThreshold = Math.floor(duration * 0.25); // Warning at 25% time remaining
    const interval = setInterval(() => {
        const minutes = parseInt(timer / 60, 10);
        const seconds = parseInt(timer % 60, 10);
        const timeString = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        // Update display with warning states
        if (timer <= warningThreshold) {
            display.classList.add('timer-warning');
            if (timer <= 60) { // Last minute
                display.classList.add('timer-critical');
                display.style.animation = 'pulse 1s infinite';
            }
        }

        display.textContent = timeString;

        if (--timer < 0) {
            clearInterval(interval);
            display.textContent = "Time's up!";
            display.classList.remove('timer-warning', 'timer-critical');
            display.classList.add('timer-ended');
            
            // Show timeout notification
            showToast("Time's up! Your quiz will be submitted automatically.", 'warning');
            
            // Trigger auto-submit after a short delay
            setTimeout(() => {
                const quizId = display.closest('.quiz-section')?.dataset.quizId;
                if (quizId) {
                    submitQuiz(quizId);
                }
            }, 2000);
        }
    }, 1000);
}

// Quiz results chart with enhanced visualization and animations
function showQuizResults(correct, total) {
    const percentage = (correct / total) * 100;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Correct', 'Incorrect'],
            datasets: [{
                data: [correct, total - correct],
                backgroundColor: ['#2e7d8a', 'rgba(255, 255, 255, 0.1)'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            cutout: '70%',
            animation: {
                animateScale: true,
                animateRotate: true,
                duration: 1000
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        color: '#fff',
                        padding: 15,
                        usePointStyle: true,
                        font: {
                            size: 12
                        },
                        generateLabels: (chart) => [{
                            text: `Correct: ${correct}/${total} (${percentage.toFixed(1)}%)`,
                            fillStyle: '#2e7d8a',
                            index: 0
                        }, {
                            text: `Incorrect: ${total - correct}`,
                            fillStyle: 'rgba(255, 255, 255, 0.1)',
                            index: 1
                        }]
                    }
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    callbacks: {
                        label: (context) => {
                            const value = context.raw;
                            const percent = ((value / total) * 100).toFixed(1);
                            return `${context.label}: ${value} (${percent}%)`;
                        }
                    }
                }
            }
        }
    });

    // Add to results modal with fade-in effect
    const chartContainer = document.querySelector('.quiz-results-chart');
    chartContainer.style.opacity = '0';
    chartContainer.appendChild(canvas);
    setTimeout(() => {
        chartContainer.style.transition = 'opacity 0.5s ease';
        chartContainer.style.opacity = '1';
    }, 100);
}

// Initialize quiz features
document.addEventListener('DOMContentLoaded', () => {
    initializeQuizChart();
    initializeQuizScores();
    
    // Example usage
    const quizTimer = document.querySelector('.quiz-timer');
    if (quizTimer) {
        startQuizTimer(1800, quizTimer); // 30 minutes
    }
});

// Enhanced interactive quiz filters with smooth transitions
document.querySelectorAll('.filter-select').forEach(select => {
    select.addEventListener('change', () => {
        // Filter quiz cards based on selection
        const course = document.querySelector('.filter-select[data-type="course"]').value;
        const difficulty = document.querySelector('.filter-select[data-type="difficulty"]').value;
        
        document.querySelectorAll('.quiz-card').forEach(card => {
            const cardCourse = card.getAttribute('data-course');
            const cardDifficulty = card.getAttribute('data-difficulty');
            
            const courseMatch = course === 'all' || cardCourse === course;
            const difficultyMatch = difficulty === 'all' || cardDifficulty === difficulty;
            
            // Add smooth transition
            if (courseMatch && difficultyMatch) {
                card.style.opacity = '0';
                card.style.display = 'block';
                setTimeout(() => {
                    card.style.transition = 'opacity 0.3s ease';
                    card.style.opacity = '1';
                }, 50);
            } else {
                card.style.transition = 'opacity 0.3s ease';
                card.style.opacity = '0';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });

        // Update counter
        const visibleCards = document.querySelectorAll('.quiz-card[style*="display: block"]').length;
        const counterElem = document.querySelector('.quiz-counter');
        if (counterElem) {
            counterElem.textContent = `Showing ${visibleCards} quiz${visibleCards !== 1 ? 'zes' : ''}`;
        }
    });
});

// Save quiz progress
function saveQuizProgress(quizId, answers) {
    localStorage.setItem(`quiz_${quizId}_progress`, JSON.stringify({
        answers,
        timestamp: new Date().toISOString()
    }));
}

// Load quiz progress
function loadQuizProgress(quizId) {
    return JSON.parse(localStorage.getItem(`quiz_${quizId}_progress`));
}

// Handle quiz submission
function submitQuiz(quizId) {
    const answers = loadQuizProgress(quizId);
    if (!answers) return;
    
    // Simulate API call
    setTimeout(() => {
        const results = {
            score: 92,
            correctAnswers: 23,
            totalQuestions: 25,
            timeTaken: '25:30',
            topicBreakdown: {
                'HTML5 Semantics': 100,
                'CSS Selectors': 90,
                'Flexbox Layout': 95
            }
        };
        
        showQuizResults(results.correctAnswers, results.totalQuestions);
        localStorage.removeItem(`quiz_${quizId}_progress`); // Clear progress after submission
    }, 1000);
}

// Add tooltips to quiz actions
tippy('[data-tippy-content]', {
    placement: 'top',
    theme: 'custom',
    animation: 'scale'
});