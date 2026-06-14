// ====================================
// Typing Speed Tester - JavaScript
// ====================================

/**
 * Sample paragraphs for typing tests
 * At least 10 diverse paragraphs for variety
 */
const SAMPLE_PARAGRAPHS = [
    "The quick brown fox jumps over the lazy dog. This pangram contains every letter of the English alphabet at least once, making it a useful phrase for testing typewriters and computer keyboards.",
    "Technology has revolutionized the way we communicate and work. From smartphones to artificial intelligence, innovation continues to shape our daily lives in unprecedented ways.",
    "Reading is a gateway to new worlds and ideas. Through books, we can explore different cultures, time periods, and perspectives that expand our understanding of the human experience.",
    "The beauty of nature lies in its diversity and complexity. Mountains, forests, oceans, and deserts each offer unique ecosystems that support countless species of plants and animals.",
    "Music is often called the universal language because it transcends cultural and linguistic barriers. Whether classical, jazz, rock, or electronic, music has the power to evoke emotions and bring people together.",
    "Learning to code opens doors to countless career opportunities in our digital age. Programming skills are increasingly valuable across industries, from finance to healthcare to creative arts.",
    "Climate change is one of the most pressing challenges facing humanity today. Scientists agree that immediate action is necessary to reduce greenhouse gas emissions and protect our planet for future generations.",
    "The human brain is an incredibly complex organ capable of remarkable feats of memory, creativity, and problem-solving. Understanding how it works has fascinated researchers for centuries.",
    "Travel enriches the soul by exposing us to new experiences, cultures, and ways of thinking. Whether exploring ancient ruins or modern cities, each journey leaves lasting memories and personal growth.",
    "Exercise is essential for maintaining physical and mental health. Regular physical activity not only strengthens our bodies but also improves mood, reduces stress, and enhances overall well-being.",
    "The internet has fundamentally transformed how we access information and connect with others. From social media to online education, digital platforms have created unprecedented opportunities for communication and learning.",
    "Art and creativity are expressions of human imagination and emotion. Whether painting, sculpture, dance, or theater, artistic endeavors allow us to interpret and share our unique perspectives with the world."
];

/**
 * Application State
 */
const appState = {
    // Timer and Timing
    timeLeft: 60,
    totalTime: 60,
    timerInterval: null,
    testStarted: false,
    testEnded: false,
    
    // Typing Data
    currentParagraph: "",
    userInput: "",
    characterIndex: 0,
    
    // Statistics
    correctCharacters: 0,
    incorrectCharacters: 0,
    totalCharactersTyped: 0,
    
    // Best Scores (from localStorage)
    bestWpm: 0,
    bestAccuracy: 100,
    
    // Settings
    soundEnabled: true,
    darkMode: false
};

/**
 * DOM Elements Cache
 */
const elements = {
    // Display Elements
    timeDisplay: document.getElementById('timeDisplay'),
    wpmDisplay: document.getElementById('wpmDisplay'),
    accuracyDisplay: document.getElementById('accuracyDisplay'),
    errorsDisplay: document.getElementById('errorsDisplay'),
    
    // Input & Content
    inputField: document.getElementById('inputField'),
    paragraph: document.getElementById('paragraph'),
    
    // Buttons
    restartBtn: document.getElementById('restartBtn'),
    soundToggle: document.getElementById('soundToggle'),
    themeToggle: document.getElementById('themeToggle'),
    
    // Best Scores
    bestWpm: document.getElementById('bestWpm'),
    bestAccuracy: document.getElementById('bestAccuracy'),
    
    // Modal
    resultsModal: document.getElementById('resultsModal'),
    closeBtn: document.querySelector('.close-btn'),
    retakeBtn: document.getElementById('retakeBtn'),
    finalWpm: document.getElementById('finalWpm'),
    finalAccuracy: document.getElementById('finalAccuracy'),
    finalErrors: document.getElementById('finalErrors'),
    finalChars: document.getElementById('finalChars'),
    resultMessage: document.getElementById('resultMessage'),
    
    // Progress Bar
    progressBar: document.getElementById('progressBar'),
    
    // Audio
    typingSound: document.getElementById('typingSound')
};

// ====================================
// Initialization
// ====================================

/**
 * Initialize the application
 */
function init() {
    console.log('Initializing Typing Speed Tester...');
    
    // Load saved preferences
    loadTheme();
    loadBestScores();
    
    // Load initial paragraph
    loadNewParagraph();
    
    // Attach event listeners
    attachEventListeners();
    
    // Update display
    updateStatisticsDisplay();
    
    console.log('Application initialized successfully');
}

/**
 * Attach all event listeners
 */
function attachEventListeners() {
    // Input field - Main typing handler
    elements.inputField.addEventListener('input', handleTyping);
    
    // Buttons
    elements.restartBtn.addEventListener('click', restartTest);
    elements.soundToggle.addEventListener('click', toggleSound);
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    // Modal
    elements.closeBtn.addEventListener('click', closeModal);
    elements.retakeBtn.addEventListener('click', closeModal);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);
    
    // Window close warning
    window.addEventListener('beforeunload', (e) => {
        if (appState.testStarted && !appState.testEnded) {
            e.preventDefault();
            e.returnValue = '';
        }
    });
    
    console.log('Event listeners attached');
}

// ====================================
// Paragraph Loading
// ====================================

/**
 * Load a new random paragraph
 */
function loadNewParagraph() {
    const randomIndex = Math.floor(Math.random() * SAMPLE_PARAGRAPHS.length);
    appState.currentParagraph = SAMPLE_PARAGRAPHS[randomIndex];
    renderParagraph();
    console.log(`Loaded paragraph ${randomIndex + 1}`);
}

/**
 * Render paragraph with character highlighting
 */
function renderParagraph() {
    const paragraphDiv = elements.paragraph;
    paragraphDiv.innerHTML = '';
    
    // Create spans for each character
    appState.currentParagraph.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.textContent = char;
        
        // Apply styling based on character status
        if (index < appState.characterIndex) {
            if (appState.userInput[index] === char) {
                span.classList.add('correct');
            } else {
                span.classList.add('incorrect');
            }
        } else if (index === appState.characterIndex) {
            span.classList.add('current');
        }
        
        paragraphDiv.appendChild(span);
    });
}

// ====================================
// Timer & Typing Handler
// ====================================

/**
 * Handle typing input
 */
function handleTyping(event) {
    // Prevent typing after test ends
    if (appState.testEnded) {
        elements.inputField.disabled = true;
        event.preventDefault();
        return;
    }
    
    // Start timer on first keystroke
    if (!appState.testStarted) {
        startTimer();
    }
    
    // Get current input
    appState.userInput = elements.inputField.value;
    appState.characterIndex = appState.userInput.length;
    
    // Count errors
    calculateStatistics();
    
    // Play typing sound
    if (appState.soundEnabled) {
        playTypingSound();
    }
    
    // Update display
    updateStatisticsDisplay();
    renderParagraph();
    
    // Check if test should end
    if (appState.characterIndex === appState.currentParagraph.length) {
        endTest();
    }
}

/**
 * Start the timer
 */
function startTimer() {
    if (appState.testStarted) return;
    
    appState.testStarted = true;
    console.log('Timer started');
    
    appState.timerInterval = setInterval(() => {
        appState.timeLeft--;
        updateTimerDisplay();
        
        // Update progress bar
        const progressPercent = ((appState.totalTime - appState.timeLeft) / appState.totalTime) * 100;
        elements.progressBar.style.width = progressPercent + '%';
        
        // End test when time reaches zero
        if (appState.timeLeft <= 0) {
            clearInterval(appState.timerInterval);
            endTest();
        }
    }, 1000);
}

/**
 * Update timer display
 */
function updateTimerDisplay() {
    elements.timeDisplay.textContent = appState.timeLeft + 's';
    
    // Change color when time is low
    if (appState.timeLeft <= 10) {
        elements.timeDisplay.style.color = 'var(--danger-color)';
    } else {
        elements.timeDisplay.style.color = 'var(--primary-color)';
    }
}

// ====================================
// Statistics Calculation
// ====================================

/**
 * Calculate WPM, accuracy, and errors
 */
function calculateStatistics() {
    // Count correct and incorrect characters
    appState.correctCharacters = 0;
    appState.incorrectCharacters = 0;
    
    for (let i = 0; i < appState.userInput.length; i++) {
        if (i < appState.currentParagraph.length) {
            if (appState.userInput[i] === appState.currentParagraph[i]) {
                appState.correctCharacters++;
            } else {
                appState.incorrectCharacters++;
            }
        } else {
            // Extra characters typed
            appState.incorrectCharacters++;
        }
    }
    
    appState.totalCharactersTyped = appState.userInput.length;
}

/**
 * Calculate Words Per Minute
 */
function calculateWPM() {
    const timeElapsed = appState.totalTime - appState.timeLeft || 1;
    const timeInMinutes = timeElapsed / 60;
    const words = appState.correctCharacters / 5; // Average word length is 5 characters
    const wpm = Math.round(words / timeInMinutes);
    return Math.max(0, wpm);
}

/**
 * Calculate Accuracy Percentage
 */
function calculateAccuracy() {
    if (appState.totalCharactersTyped === 0) return 100;
    const accuracy = (appState.correctCharacters / appState.totalCharactersTyped) * 100;
    return Math.round(accuracy);
}

/**
 * Update statistics display
 */
function updateStatisticsDisplay() {
    const wpm = calculateWPM();
    const accuracy = calculateAccuracy();
    const errors = appState.incorrectCharacters;
    
    elements.wpmDisplay.textContent = wpm;
    elements.accuracyDisplay.textContent = accuracy + '%';
    elements.errorsDisplay.textContent = errors;
}

// ====================================
// Test Control
// ====================================

/**
 * End the test and show results
 */
function endTest() {
    if (appState.testEnded) return;
    
    appState.testEnded = true;
    clearInterval(appState.timerInterval);
    
    // Disable input
    elements.inputField.disabled = true;
    
    console.log('Test ended');
    
    // Calculate final statistics
    const finalWpm = calculateWPM();
    const finalAccuracy = calculateAccuracy();
    const finalErrors = appState.incorrectCharacters;
    const finalChars = appState.totalCharactersTyped;
    
    // Update best scores
    updateBestScores(finalWpm, finalAccuracy);
    
    // Show results modal
    showResults(finalWpm, finalAccuracy, finalErrors, finalChars);
}

/**
 * Restart the test
 */
function restartTest() {
    console.log('Restarting test...');
    
    // Clear timer
    clearInterval(appState.timerInterval);
    
    // Reset state
    appState.timeLeft = appState.totalTime;
    appState.testStarted = false;
    appState.testEnded = false;
    appState.userInput = '';
    appState.characterIndex = 0;
    appState.correctCharacters = 0;
    appState.incorrectCharacters = 0;
    appState.totalCharactersTyped = 0;
    
    // Close modal if open
    closeModal();
    
    // Load new paragraph
    loadNewParagraph();
    
    // Reset UI
    elements.inputField.value = '';
    elements.inputField.disabled = false;
    elements.inputField.focus();
    elements.progressBar.style.width = '100%';
    updateTimerDisplay();
    updateStatisticsDisplay();
    
    // Reset timer display color
    elements.timeDisplay.style.color = 'var(--primary-color)';
}

// ====================================
// Results Modal
// ====================================

/**
 * Show results modal with performance metrics
 */
function showResults(wpm, accuracy, errors, chars) {
    elements.finalWpm.textContent = wpm;
    elements.finalAccuracy.textContent = accuracy + '%';
    elements.finalErrors.textContent = errors;
    elements.finalChars.textContent = chars;
    
    // Generate result message
    let message = '';
    if (wpm >= 80) {
        message = "🎉 Excellent typing! You're a speed demon!";
    } else if (wpm >= 60) {
        message = "👏 Great job! Your typing speed is impressive!";
    } else if (wpm >= 40) {
        message = "😊 Good effort! Keep practicing to improve!";
    } else if (wpm >= 20) {
        message = "💪 Not bad! Practice makes perfect!";
    } else {
        message = "👍 Keep practicing and you'll improve!";
    }
    
    elements.resultMessage.textContent = message;
    
    // Show modal
    elements.resultsModal.classList.add('show');
    console.log(`Results shown: WPM=${wpm}, Accuracy=${accuracy}%`);
}

/**
 * Close results modal
 */
function closeModal() {
    elements.resultsModal.classList.remove('show');
    // Automatically restart test
    restartTest();
}

// ====================================
// Local Storage
// ====================================

/**
 * Load best scores from localStorage
 */
function loadBestScores() {
    const savedScores = localStorage.getItem('typingTestBestScores');
    
    if (savedScores) {
        const scores = JSON.parse(savedScores);
        appState.bestWpm = scores.wpm || 0;
        appState.bestAccuracy = scores.accuracy || 100;
        
        elements.bestWpm.textContent = appState.bestWpm;
        elements.bestAccuracy.textContent = appState.bestAccuracy + '%';
        
        console.log('Best scores loaded:', scores);
    }
}

/**
 * Update and save best scores
 */
function updateBestScores(wpm, accuracy) {
    let updated = false;
    
    if (wpm > appState.bestWpm) {
        appState.bestWpm = wpm;
        elements.bestWpm.textContent = wpm;
        updated = true;
        console.log('New best WPM:', wpm);
    }
    
    if (accuracy > appState.bestAccuracy) {
        appState.bestAccuracy = accuracy;
        elements.bestAccuracy.textContent = accuracy + '%';
        updated = true;
        console.log('New best accuracy:', accuracy);
    }
    
    if (updated) {
        const scores = {
            wpm: appState.bestWpm,
            accuracy: appState.bestAccuracy,
            lastUpdated: new Date().toISOString()
        };
        localStorage.setItem('typingTestBestScores', JSON.stringify(scores));
        console.log('Best scores saved to localStorage');
    }
}

// ====================================
// Theme Management
// ====================================

/**
 * Load theme preference from localStorage
 */
function loadTheme() {
    const savedTheme = localStorage.getItem('typingTestTheme');
    
    if (savedTheme === 'dark') {
        appState.darkMode = true;
        enableDarkMode();
    } else {
        appState.darkMode = false;
        enableLightMode();
    }
    
    console.log('Theme loaded:', appState.darkMode ? 'dark' : 'light');
}

/**
 * Toggle between dark and light mode
 */
function toggleTheme() {
    if (appState.darkMode) {
        enableLightMode();
    } else {
        enableDarkMode();
    }
}

/**
 * Enable dark mode
 */
function enableDarkMode() {
    document.documentElement.setAttribute('data-theme', 'dark');
    appState.darkMode = true;
    elements.themeToggle.querySelector('.toggle-icon').textContent = '☀️';
    localStorage.setItem('typingTestTheme', 'dark');
    console.log('Dark mode enabled');
}

/**
 * Enable light mode
 */
function enableLightMode() {
    document.documentElement.removeAttribute('data-theme');
    appState.darkMode = false;
    elements.themeToggle.querySelector('.toggle-icon').textContent = '🌙';
    localStorage.setItem('typingTestTheme', 'light');
    console.log('Light mode enabled');
}

// ====================================
// Sound Effects
// ====================================

/**
 * Toggle sound effects
 */
function toggleSound() {
    appState.soundEnabled = !appState.soundEnabled;
    
    if (appState.soundEnabled) {
        elements.soundToggle.textContent = '🔊 Sound: ON';
        elements.soundToggle.classList.remove('active');
    } else {
        elements.soundToggle.textContent = '🔇 Sound: OFF';
        elements.soundToggle.classList.add('active');
    }
    
    localStorage.setItem('typingTestSoundEnabled', appState.soundEnabled);
    console.log('Sound toggled:', appState.soundEnabled ? 'ON' : 'OFF');
}

/**
 * Play typing sound effect
 */
function playTypingSound() {
    try {
        // Create a simple beep using Web Audio API for better compatibility
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        
        oscillator.connect(gain);
        gain.connect(audioContext.destination);
        
        oscillator.frequency.value = 800; // Frequency in Hz
        oscillator.type = 'sine';
        
        gain.gain.setValueAtTime(0.1, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
        // Silently fail if audio context is not available
        // This is expected in some browsers or contexts
    }
}

// ====================================
// Keyboard Shortcuts
// ====================================

/**
 * Handle keyboard shortcuts
 */
function handleKeyboardShortcuts(event) {
    // Restart test with 'R' key
    if (event.key.toLowerCase() === 'r' && event.ctrlKey) {
        event.preventDefault();
        restartTest();
        console.log('Test restarted via keyboard shortcut');
    }
}

// ====================================
// Error Handling
// ====================================

/**
 * Global error handler
 */
window.addEventListener('error', (event) => {
    console.error('Global error caught:', event.error);
});

/**
 * Unhandled promise rejection handler
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});

// ====================================
// Start Application
// ====================================

// Initialize the application when DOM is fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

console.log('Typing Speed Tester script loaded successfully');
