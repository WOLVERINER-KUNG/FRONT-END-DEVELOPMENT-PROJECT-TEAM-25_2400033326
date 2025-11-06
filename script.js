// Global State Management
class CitizenConnectApp {
    constructor() {
        this.currentUser = null;
        this.currentSection = 'dashboard';
        this.issues = [];
        this.politicians = [];
        this.updates = [];
        this.activities = [];
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadInitialData();
        this.checkAuthState();
        this.updateStats();
    }

    // Event Binding
    bindEvents() {
        // Navigation events
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.navigateToSection(section);
            });
        });

        // Auth events
        document.getElementById('loginBtn').addEventListener('click', () => this.showModal('loginModal'));
        document.getElementById('signupBtn').addEventListener('click', () => this.showModal('signupModal'));
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

        // Modal events
        document.querySelectorAll('.close').forEach(closeBtn => {
            closeBtn.addEventListener('click', (e) => {
                this.hideModal(e.target.closest('.modal').id);
            });
        });

        // Form events
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('signupForm').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('reportForm').addEventListener('submit', (e) => this.handleReportIssue(e));

        // Issue events
        document.getElementById('reportIssueBtn').addEventListener('click', () => this.showModal('reportModal'));
        document.getElementById('closeReport').addEventListener('click', () => this.hideModal('reportModal'));
        document.getElementById('cancelReport').addEventListener('click', () => this.hideModal('reportModal'));

        // Filter events
        document.getElementById('categoryFilter').addEventListener('change', () => this.filterIssues());
        document.getElementById('statusFilter').addEventListener('change', () => this.filterIssues());
        document.getElementById('searchIssues').addEventListener('input', () => this.filterIssues());
        document.getElementById('searchPoliticians').addEventListener('input', () => this.filterPoliticians());

        // Update filter events
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.filterUpdates(e.target.dataset.filter));
        });

        // Profile tab events
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Settings form event
        document.querySelector('.settings-form').addEventListener('submit', (e) => this.handleSettingsUpdate(e));

        // Issue action events
        this.bindIssueActions();
        this.bindPoliticianActions();
        this.bindUpdateActions();

        // Click outside modal to close
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.hideModal(e.target.id);
            }
        });
    }

    // Navigation
    navigateToSection(section) {
        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Show/hide sections
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        this.currentSection = section;

        // Load section-specific data
        this.loadSectionData(section);
    }

    // Authentication
    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');
        document.getElementById(modalId).style.display = 'flex';
    }

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        document.getElementById(modalId).style.display = 'none';
    }

    handleLogin(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        const role = document.getElementById('userRole').value;

        // Simulate login validation
        if (email && password && role) {
            this.currentUser = {
                name: this.generateUserName(email),
                email: email,
                role: role,
                location: 'Springfield, IL',
                joinDate: 'January 2024',
                avatar: this.generateAvatar(email)
            };

            this.updateAuthUI();
            this.hideModal('loginModal');
            this.showMessage('Login successful! Welcome back.', 'success');
            
            // Reset form
            e.target.reset();
        } else {
            this.showMessage('Please fill in all fields.', 'error');
        }
    }

    handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const role = document.getElementById('signupRole').value;
        const location = document.getElementById('signupLocation').value;

        // Simulate signup validation
        if (name && email && password && role && location) {
            this.currentUser = {
                name: name,
                email: email,
                role: role,
                location: location,
                joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
                avatar: this.generateAvatar(email)
            };

            this.updateAuthUI();
            this.hideModal('signupModal');
            this.showMessage('Account created successfully! Welcome to CitizenConnect.', 'success');
            
            // Reset form
            e.target.reset();
        } else {
            this.showMessage('Please fill in all fields.', 'error');
        }
    }

    logout() {
        this.currentUser = null;
        this.updateAuthUI();
        this.showMessage('You have been logged out successfully.', 'success');
        this.navigateToSection('dashboard');
    }

    updateAuthUI() {
        const loginBtn = document.getElementById('loginBtn');
        const signupBtn = document.getElementById('signupBtn');
        const userMenu = document.getElementById('userMenu');
        const userName = document.getElementById('userName');

        if (this.currentUser) {
            loginBtn.style.display = 'none';
            signupBtn.style.display = 'none';
            userMenu.style.display = 'flex';
            userName.textContent = this.currentUser.name;
            
            // Update profile section
            this.updateProfileUI();
        } else {
            loginBtn.style.display = 'block';
            signupBtn.style.display = 'block';
            userMenu.style.display = 'none';
        }
    }

    updateProfileUI() {
        if (this.currentUser) {
            document.getElementById('profileName').textContent = this.currentUser.name;
            document.getElementById('profileRole').textContent = this.currentUser.role.charAt(0).toUpperCase() + this.currentUser.role.slice(1);
            document.getElementById('profileLocation').textContent = this.currentUser.location;
            document.getElementById('profileMember').textContent = `Member since: ${this.currentUser.joinDate}`;
            
            // Update settings form
            document.getElementById('settingsName').value = this.currentUser.name;
            document.getElementById('settingsEmail').value = this.currentUser.email;
            document.getElementById('settingsLocation').value = this.currentUser.location;
        }
    }

    checkAuthState() {
        // Simulate checking stored auth state
        const storedUser = this.getStoredUser();
        if (storedUser) {
            this.currentUser = storedUser;
            this.updateAuthUI();
        }
    }

    // Issue Management
    handleReportIssue(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            this.showMessage('Please log in to report an issue.', 'error');
            this.showModal('loginModal');
            return;
        }

        const title = document.getElementById('issueTitle').value;
        const category = document.getElementById('issueCategory').value;
        const description = document.getElementById('issueDescription').value;
        const location = document.getElementById('issueLocation').value;
        const urgent = document.getElementById('issueUrgent').checked;

        if (title && category && description) {
            const newIssue = {
                id: Date.now(),
                title: title,
                category: category,
                description: description,
                location: location || 'Location not specified',
                status: urgent ? 'urgent' : 'open',
                author: this.currentUser.name,
                date: new Date().toLocaleDateString(),
                votes: Math.floor(Math.random() * 50) + 1,
                comments: Math.floor(Math.random() * 20) + 1,
                urgent: urgent
            };

            this.issues.unshift(newIssue);
            this.renderIssues();
            this.hideModal('reportModal');
            this.showMessage('Issue reported successfully!', 'success');
            
            // Add to activity feed
            this.addActivity('reported', `New issue: ${title}`);
            
            // Reset form
            e.target.reset();
            
            // Update stats
            this.updateStats();
        } else {
            this.showMessage('Please fill in all required fields.', 'error');
        }
    }

    renderIssues() {
        const issuesGrid = document.getElementById('issuesGrid');
        
        // Clear existing issues except the sample ones
        const sampleIssues = issuesGrid.querySelectorAll('.issue-card');
        
        // Add new issues
        this.issues.forEach(issue => {
            const issueCard = this.createIssueCard(issue);
            issuesGrid.insertBefore(issueCard, issuesGrid.firstChild);
        });
    }

    createIssueCard(issue) {
        const card = document.createElement('div');
        card.className = 'issue-card';
        card.setAttribute('data-category', issue.category);
        card.setAttribute('data-status', issue.status);
        
        card.innerHTML = `
            <div class="issue-header">
                <span class="issue-category ${issue.category}">${issue.category}</span>
                <span class="issue-status ${issue.status}">${issue.status}</span>
            </div>
            <h3 class="issue-title">${issue.title}</h3>
            <p class="issue-description">${issue.description}</p>
            <div class="issue-meta">
                <span class="issue-author">Reported by: ${issue.author}</span>
                <span class="issue-date">${issue.date}</span>
                <span class="issue-votes">👍 ${issue.votes} | 💬 ${issue.comments}</span>
            </div>
            <div class="issue-actions">
                <button class="btn-secondary vote-btn" data-issue-id="${issue.id}">Support</button>
                <button class="btn-secondary comment-btn" data-issue-id="${issue.id}">Comment</button>
                <button class="btn-secondary share-btn" data-issue-id="${issue.id}">Share</button>
            </div>
        `;
        
        return card;
    }

    filterIssues() {
        const categoryFilter = document.getElementById('categoryFilter').value;
        const statusFilter = document.getElementById('statusFilter').value;
        const searchQuery = document.getElementById('searchIssues').value.toLowerCase();
        
        const issueCards = document.querySelectorAll('.issue-card');
        
        issueCards.forEach(card => {
            const category = card.getAttribute('data-category');
            const status = card.getAttribute('data-status');
            const title = card.querySelector('.issue-title').textContent.toLowerCase();
            const description = card.querySelector('.issue-description').textContent.toLowerCase();
            
            let visible = true;
            
            // Category filter
            if (categoryFilter && category !== categoryFilter) {
                visible = false;
            }
            
            // Status filter
            if (statusFilter && status !== statusFilter) {
                visible = false;
            }
            
            // Search filter
            if (searchQuery && !title.includes(searchQuery) && !description.includes(searchQuery)) {
                visible = false;
            }
            
            card.style.display = visible ? 'block' : 'none';
        });
    }

    // Politicians Management
    filterPoliticians() {
        const searchQuery = document.getElementById('searchPoliticians').value.toLowerCase();
        const politicianCards = document.querySelectorAll('.politician-card');
        
        politicianCards.forEach(card => {
            const name = card.querySelector('h3').textContent.toLowerCase();
            const title = card.querySelector('.politician-title').textContent.toLowerCase();
            
            const visible = name.includes(searchQuery) || title.includes(searchQuery);
            card.style.display = visible ? 'block' : 'none';
        });
    }

    // Updates Management
    filterUpdates(filter) {
        // Update active filter button
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        const updateItems = document.querySelectorAll('.update-item');
        
        updateItems.forEach(item => {
            const type = item.getAttribute('data-type');
            const visible = filter === 'all' || type === filter;
            item.style.display = visible ? 'block' : 'none';
        });
    }

    // Profile Management
    switchTab(tab) {
        // Update active tab
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        
        // Show/hide tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tab).classList.add('active');
    }

    handleSettingsUpdate(e) {
        e.preventDefault();
        
        if (!this.currentUser) {
            this.showMessage('Please log in to update settings.', 'error');
            return;
        }
        
        const name = document.getElementById('settingsName').value;
        const email = document.getElementById('settingsEmail').value;
        const location = document.getElementById('settingsLocation').value;
        
        // Update user data
        this.currentUser.name = name;
        this.currentUser.email = email;
        this.currentUser.location = location;
        
        // Update UI
        this.updateAuthUI();
        this.showMessage('Settings updated successfully!', 'success');
        
        // Store updated user data
        this.storeUser();
    }

    // Event Binding for Dynamic Content
    bindIssueActions() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('vote-btn')) {
                this.handleIssueVote(e.target);
            } else if (e.target.classList.contains('comment-btn')) {
                this.handleIssueComment(e.target);
            } else if (e.target.classList.contains('share-btn')) {
                this.handleIssueShare(e.target);
            }
        });
    }

    bindPoliticianActions() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('message-btn')) {
                this.handleSendMessage(e.target);
            } else if (e.target.classList.contains('follow-btn')) {
                this.handleFollowPolitician(e.target);
            }
        });
    }

    bindUpdateActions() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('like-btn')) {
                this.handleLikeUpdate(e.target);
            } else if (e.target.classList.contains('rsvp-btn')) {
                this.handleRSVP(e.target);
            } else if (e.target.classList.contains('save-btn')) {
                this.handleSaveUpdate(e.target);
            }
        });
    }

    // Action Handlers
    handleIssueVote(button) {
        if (!this.currentUser) {
            this.showMessage('Please log in to vote on issues.', 'error');
            this.showModal('loginModal');
            return;
        }
        
        button.textContent = 'Supported ✓';
        button.disabled = true;
        button.style.background = '#96ceb4';
        this.showMessage('Your support has been recorded.', 'success');
        
        this.addActivity('voted', 'Supported an issue');
    }

    handleIssueComment(button) {
        if (!this.currentUser) {
            this.showMessage('Please log in to comment on issues.', 'error');
            this.showModal('loginModal');
            return;
        }
        
        const comment = prompt('Enter your comment:');
        if (comment) {
            this.showMessage('Comment added successfully!', 'success');
            this.addActivity('commented', 'Commented on an issue');
        }
    }

    handleIssueShare(button) {
        if (navigator.share) {
            navigator.share({
                title: 'CitizenConnect Issue',
                text: 'Check out this issue on CitizenConnect',
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            this.showMessage('Link copied to clipboard!', 'success');
        }
    }

    handleSendMessage(button) {
        if (!this.currentUser) {
            this.showMessage('Please log in to send messages.', 'error');
            this.showModal('loginModal');
            return;
        }
        
        const politicianName = button.closest('.politician-card').querySelector('h3').textContent;
        const message = prompt(`Send a message to ${politicianName}:`);
        
        if (message) {
            this.showMessage('Message sent successfully!', 'success');
            this.addActivity('messaged', `Sent message to ${politicianName}`);
        }
    }

    handleFollowPolitician(button) {
        if (!this.currentUser) {
            this.showMessage('Please log in to follow representatives.', 'error');
            this.showModal('loginModal');
            return;
        }
        
        const politicianName = button.closest('.politician-card').querySelector('h3').textContent;
        button.textContent = 'Following ✓';
        button.disabled = true;
        button.style.background = '#96ceb4';
        
        this.showMessage(`You are now following ${politicianName}!`, 'success');
        this.addActivity('followed', `Started following ${politicianName}`);
    }

    handleLikeUpdate(button) {
        if (!this.currentUser) {
            this.showMessage('Please log in to like updates.', 'error');
            this.showModal('loginModal');
            return;
        }
        
        const currentText = button.textContent;
        const match = currentText.match(/\((\d+)\)/);
        const currentCount = match ? parseInt(match[1]) : 0;
        
        button.textContent = `👍 Liked (${currentCount + 1})`;
        button.disabled = true;
        button.style.background = '#96ceb4';
        
        this.showMessage('Update liked!', 'success');
        this.addActivity('liked', 'Liked an update');
    }

    handleRSVP(button) {
        if (!this.currentUser) {
            this.showMessage('Please log in to RSVP to events.', 'error');
            this.showModal('loginModal');
            return;
        }
        
        button.textContent = 'RSVP\'d ✓';
        button.disabled = true;
        button.style.background = '#96ceb4';
        
        this.showMessage('RSVP confirmed!', 'success');
        this.addActivity('rsvp', 'RSVP\'d to an event');
    }

    handleSaveUpdate(button) {
        if (!this.currentUser) {
            this.showMessage('Please log in to save updates.', 'error');
            this.showModal('loginModal');
            return;
        }
        
        button.textContent = '📌 Saved';
        button.disabled = true;
        button.style.background = '#96ceb4';
        
        this.showMessage('Update saved!', 'success');
        this.addActivity('saved', 'Saved an update');
    }

    // Utility Functions
    addActivity(type, description) {
        const activity = {
            type: type,
            description: description,
            timestamp: new Date(),
            date: new Date().toLocaleDateString()
        };
        
        this.activities.unshift(activity);
        this.updateActivityFeed();
    }

    updateActivityFeed() {
        const activityList = document.getElementById('activityList');
        if (this.activities.length > 0 && activityList) {
            // Add the most recent activity to the feed
            const latestActivity = this.activities[0];
            const activityHTML = `
                <div class="activity-item">
                    <div class="activity-icon">
                        <i class="fas fa-${this.getActivityIcon(latestActivity.type)}"></i>
                    </div>
                    <div class="activity-content">
                        <span class="activity-text">${latestActivity.description}</span>
                        <span class="activity-time">Just now</span>
                    </div>
                </div>
            `;
            
            activityList.insertAdjacentHTML('afterbegin', activityHTML);
            
            // Remove old activities to keep the list manageable
            const activityItems = activityList.children;
            if (activityItems.length > 5) {
                activityList.removeChild(activityItems[activityItems.length - 1]);
            }
        }
    }

    getActivityIcon(type) {
        const icons = {
            reported: 'plus-circle',
            voted: 'thumbs-up',
            commented: 'comment',
            messaged: 'envelope',
            followed: 'user-plus',
            liked: 'heart',
            rsvp: 'calendar-check',
            saved: 'bookmark'
        };
        return icons[type] || 'circle';
    }

    updateStats() {
        // Update dashboard stats
        const totalIssuesEl = document.getElementById('totalIssues');
        const resolvedIssuesEl = document.getElementById('resolvedIssues');
        const activePoliticiansEl = document.getElementById('activePoliticians');
        
        if (totalIssuesEl) {
            const currentTotal = parseInt(totalIssuesEl.textContent.replace(',', ''));
            totalIssuesEl.textContent = (currentTotal + this.issues.length).toLocaleString();
        }
    }

    showMessage(message, type = 'success') {
        const messageContainer = document.getElementById('messageContainer');
        const messageEl = document.createElement('div');
        messageEl.className = `message ${type}`;
        messageEl.textContent = message;
        
        messageContainer.appendChild(messageEl);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (messageEl.parentNode) {
                messageEl.parentNode.removeChild(messageEl);
            }
        }, 5000);
    }

    generateUserName(email) {
        const username = email.split('@')[0];
        return username.split('.').map(part => 
            part.charAt(0).toUpperCase() + part.slice(1)
        ).join(' ');
    }

    generateAvatar(email) {
        // Generate a simple avatar based on email hash
        const hash = email.split('').reduce((a, b) => {
            a = ((a << 5) - a) + b.charCodeAt(0);
            return a & a;
        }, 0);
        const color = `hsl(${Math.abs(hash) % 360}, 70%, 50%)`;
        return color;
    }

    loadInitialData() {
        // Simulate loading initial data
        this.issues = [];
        this.politicians = [];
        this.updates = [];
        this.activities = [];
    }

    loadSectionData(section) {
        // Simulate loading section-specific data
        switch(section) {
            case 'issues':
                this.filterIssues();
                break;
            case 'politicians':
                this.filterPoliticians();
                break;
            case 'updates':
                // Data already loaded
                break;
            case 'profile':
                if (this.currentUser) {
                    this.updateProfileUI();
                }
                break;
        }
    }

    getStoredUser() {
        // Simulate getting stored user data (would use localStorage in real app)
        return null;
    }

    storeUser() {
        // Simulate storing user data (would use localStorage in real app)
        console.log('User data stored:', this.currentUser);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.citizenConnectApp = new CitizenConnectApp();
});

// Additional utility functions for enhanced functionality
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Enhanced search functionality with debouncing
document.addEventListener('DOMContentLoaded', () => {
    const searchInputs = document.querySelectorAll('input[type="text"][placeholder*="Search"]');
    searchInputs.forEach(input => {
        const debouncedSearch = debounce(() => {
            if (input.id === 'searchIssues') {
                window.citizenConnectApp.filterIssues();
            } else if (input.id === 'searchPoliticians') {
                window.citizenConnectApp.filterPoliticians();
            }
        }, 300);
        
        input.addEventListener('input', debouncedSearch);
    });
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K to open search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('.content-section.active input[type="text"]');
        if (searchInput) {
            searchInput.focus();
        }
    }
    
    // ESC to close modals
    if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal.active');
        if (activeModal) {
            window.citizenConnectApp.hideModal(activeModal.id);
        }
    }
});

// Progressive Web App features
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Notification system
class NotificationManager {
    constructor() {
        this.init();
    }
    
    async init() {
        if ('Notification' in window) {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                console.log('Notifications enabled');
            }
        }
    }
    
    showNotification(title, options = {}) {
        if (Notification.permission === 'granted') {
            new Notification(title, {
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                ...options
            });
        }
    }
}

// Initialize notification manager
window.notificationManager = new NotificationManager();