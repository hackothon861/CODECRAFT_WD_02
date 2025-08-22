// Stopwatch Class
class Stopwatch {
    constructor() {
        this.time = 0;
        this.interval = null;
        this.running = false;
        this.lapTimes = [];
        this.lapStartTime = 0;
        this.soundEnabled = true;
        
        this.initializeElements();
        this.bindEvents();
        this.updateDisplay();
    }
    
    initializeElements() {
        // Main controls
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.lapBtn = document.getElementById('lapBtn');
        
        // Display elements
        this.timeDisplay = document.getElementById('timeDisplay');
        this.minutesSpan = this.timeDisplay.querySelector('.minutes');
        this.secondsSpan = this.timeDisplay.querySelector('.seconds');
        this.millisecondsSpan = this.timeDisplay.querySelector('.milliseconds');
        
        // Statistics
        this.totalLapsElement = document.getElementById('totalLaps');
        this.bestLapElement = document.getElementById('bestLap');
        this.averageLapElement = document.getElementById('averageLap');
        
        // Lap times
        this.lapTimesContainer = document.getElementById('lapTimes');
        this.clearLapsBtn = document.getElementById('clearLapsBtn');
        
        // Floating menu
        this.floatingMenu = document.getElementById('floatingMenu');
        this.fabMain = document.getElementById('fabMain');
        this.themeToggle = document.getElementById('themeToggle');
        this.soundToggle = document.getElementById('soundToggle');
        this.fullscreenToggle = document.getElementById('fullscreenToggle');
    }
    
    bindEvents() {
        // Main controls
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        this.lapBtn.addEventListener('click', () => this.recordLap());
        
        // Clear laps
        this.clearLapsBtn.addEventListener('click', () => this.clearLaps());
        
        // Floating menu
        this.fabMain.addEventListener('click', () => this.toggleFloatingMenu());
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.soundToggle.addEventListener('click', () => this.toggleSound());
        this.fullscreenToggle.addEventListener('click', () => this.toggleFullscreen());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Prevent context menu on long press (mobile)
        document.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    
    start() {
        if (!this.running) {
            this.running = true;
            this.lapStartTime = this.time;
            
            this.interval = setInterval(() => {
                this.time += 10; // Increment by 10ms for smooth animation
                this.updateDisplay();
            }, 10);
            
            this.updateButtonStates();
            this.timeDisplay.classList.add('running');
            this.playSound('start');
            this.flashContainer('success');
        }
    }
    
    pause() {
        if (this.running) {
            this.running = false;
            clearInterval(this.interval);
            this.updateButtonStates();
            this.timeDisplay.classList.remove('running');
            this.timeDisplay.classList.add('paused');
            this.playSound('pause');
            this.flashContainer('warning');
        }
    }
    
    reset() {
        this.running = false;
        clearInterval(this.interval);
        this.time = 0;
        this.lapStartTime = 0;
        this.updateDisplay();
        this.updateButtonStates();
        this.timeDisplay.classList.remove('running', 'paused');
        this.playSound('reset');
        this.flashContainer('error');
    }
    
    recordLap() {
        if (this.running && this.time > 0) {
            const lapTime = this.time - this.lapStartTime;
            this.lapTimes.push({
                lapNumber: this.lapTimes.length + 1,
                lapTime: lapTime,
                totalTime: this.time,
                timestamp: new Date()
            });
            
            this.lapStartTime = this.time;
            this.updateLapDisplay();
            this.updateStatistics();
            this.playSound('lap');
            this.flashContainer('success');
        }
    }
    
    clearLaps() {
        this.lapTimes = [];
        this.updateLapDisplay();
        this.updateStatistics();
        this.playSound('clear');
    }
    
    updateDisplay() {
        const { minutes, seconds, milliseconds } = this.formatTime(this.time);
        
        this.minutesSpan.textContent = minutes;
        this.secondsSpan.textContent = seconds;
        this.millisecondsSpan.textContent = milliseconds;
    }
    
    updateButtonStates() {
        this.startBtn.disabled = this.running;
        this.pauseBtn.disabled = !this.running;
        this.lapBtn.disabled = !this.running;
        
        // Update button text based on state
        if (this.running) {
            this.startBtn.classList.add('active');
            this.pauseBtn.classList.remove('active');
        } else {
            this.startBtn.classList.remove('active');
            this.pauseBtn.classList.add('active');
        }
    }
    
    updateLapDisplay() {
        const lapTimesContainer = this.lapTimesContainer;
        
        if (this.lapTimes.length === 0) {
            lapTimesContainer.innerHTML = `
                <div class="no-laps">
                    <span class="empty-icon">⏱️</span>
                    <p>No lap times recorded yet</p>
                    <p class="empty-subtitle">Start the timer and click "Lap" to record times</p>
                </div>
            `;
            return;
        }
        
        // Find best and worst lap times
        const lapTimesOnly = this.lapTimes.map(lap => lap.lapTime);
        const bestTime = Math.min(...lapTimesOnly);
        const worstTime = Math.max(...lapTimesOnly);
        
        lapTimesContainer.innerHTML = '';
        
        // Display laps in reverse order (newest first)
        const reversedLaps = [...this.lapTimes].reverse();
        
        reversedLaps.forEach((lap, index) => {
            const lapElement = document.createElement('div');
            lapElement.className = 'lap-item';
            
            // Add special classes for best/worst laps
            if (lap.lapTime === bestTime && this.lapTimes.length > 1) {
                lapElement.classList.add('best-lap');
            }
            if (lap.lapTime === worstTime && this.lapTimes.length > 1) {
                lapElement.classList.add('worst-lap');
            }
            
            const { minutes, seconds, milliseconds } = this.formatTime(lap.lapTime);
            const formattedLapTime = `${minutes}:${seconds}:${milliseconds}`;
            
            // Calculate difference from average
            const avgTime = lapTimesOnly.reduce((a, b) => a + b, 0) / lapTimesOnly.length;
            const diff = lap.lapTime - avgTime;
            const diffFormatted = this.formatTimeDifference(Math.abs(diff));
            const diffClass = diff < 0 ? 'faster' : 'slower';
            const diffSign = diff < 0 ? '-' : '+';
            
            lapElement.innerHTML = `
                <div class="lap-info">
                    <span class="lap-number">Lap ${lap.lapNumber}</span>
                </div>
                <div class="lap-details">
                    <span class="lap-time">${formattedLapTime}</span>
                    ${this.lapTimes.length > 1 ? `<span class="lap-diff ${diffClass}">${diffSign}${diffFormatted}</span>` : ''}
                </div>
            `;
            
            lapTimesContainer.appendChild(lapElement);
        });
    }
    
    updateStatistics() {
        this.totalLapsElement.textContent = this.lapTimes.length;
        
        if (this.lapTimes.length === 0) {
            this.bestLapElement.textContent = '--:--:--';
            this.averageLapElement.textContent = '--:--:--';
            return;
        }
        
        const lapTimesOnly = this.lapTimes.map(lap => lap.lapTime);
        const bestTime = Math.min(...lapTimesOnly);
        const averageTime = lapTimesOnly.reduce((a, b) => a + b, 0) / lapTimesOnly.length;
        
        const bestFormatted = this.formatTime(bestTime);
        const avgFormatted = this.formatTime(averageTime);
        
        this.bestLapElement.textContent = `${bestFormatted.minutes}:${bestFormatted.seconds}:${bestFormatted.milliseconds}`;
        this.averageLapElement.textContent = `${avgFormatted.minutes}:${avgFormatted.seconds}:${avgFormatted.milliseconds}`;
    }
    
    formatTime(timeMs) {
        const totalSeconds = Math.floor(timeMs / 1000);
        const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
        const seconds = (totalSeconds % 60).toString().padStart(2, '0');
        const milliseconds = Math.floor((timeMs % 1000) / 10).toString().padStart(2, '0');
        
        return { minutes, seconds, milliseconds };
    }
    
    formatTimeDifference(diffMs) {
        const { minutes, seconds, milliseconds } = this.formatTime(diffMs);
        if (minutes !== '00') {
            return `${minutes}:${seconds}`;
        } else if (seconds !== '00') {
            return `${seconds}.${milliseconds}s`;
        } else {
            return `${milliseconds}ms`;
        }
    }
    
    playSound(type) {
        if (!this.soundEnabled) return;
        
        // Create audio context for sound effects
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different frequencies for different actions
        const frequencies = {
            start: 800,
            pause: 600,
            reset: 400,
            lap: 1000,
            clear: 300
        };
        
        oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime);
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.1);
    }
    
    flashContainer(type) {
        this.timeDisplay.parentElement.classList.add(`${type}-flash`);
        setTimeout(() => {
            this.timeDisplay.parentElement.classList.remove(`${type}-flash`);
        }, 500);
    }
    
    toggleFloatingMenu() {
        this.floatingMenu.classList.toggle('active');
    }
    
    toggleTheme() {
        document.body.classList.toggle('light-theme');
        const isDark = !document.body.classList.contains('light-theme');
        this.themeToggle.innerHTML = `<span>${isDark ? '🌙' : '☀️'}</span>`;
        
        // Save theme preference
        localStorage.setItem('stopwatch-theme', isDark ? 'dark' : 'light');
    }
    
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.soundToggle.innerHTML = `<span>${this.soundEnabled ? '🔊' : '🔇'}</span>`;
        
        // Save sound preference
        localStorage.setItem('stopwatch-sound', this.soundEnabled);
        
        // Play test sound
        if (this.soundEnabled) {
            this.playSound('start');
        }
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Fullscreen not supported');
            });
            this.fullscreenToggle.innerHTML = '<span>⛶</span>';
        } else {
            document.exitFullscreen();
            this.fullscreenToggle.innerHTML = '<span>⛶</span>';
        }
    }
    
    handleKeyboard(e) {
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                if (this.running) {
                    this.pause();
                } else {
                    this.start();
                }
                break;
            case 'KeyR':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.reset();
                }
                break;
            case 'KeyL':
                if (this.running) {
                    this.recordLap();
                }
                break;
            case 'Escape':
                this.floatingMenu.classList.remove('active');
                break;
        }
    }
    
    loadPreferences() {
        // Load theme preference
        const savedTheme = localStorage.getItem('stopwatch-theme');
        if (savedTheme === 'light') {
            document.body.classList.add('light-theme');
            this.themeToggle.innerHTML = '<span>☀️</span>';
        }
        
        // Load sound preference
        const savedSound = localStorage.getItem('stopwatch-sound');
        if (savedSound === 'false') {
            this.soundEnabled = false;
            this.soundToggle.innerHTML = '<span>🔇</span>';
        }
    }
    
    exportLapTimes() {
        if (this.lapTimes.length === 0) {
            alert('No lap times to export');
            return;
        }
        
        const data = this.lapTimes.map(lap => {
            const formattedTime = this.formatTime(lap.lapTime);
            return `Lap ${lap.lapNumber}: ${formattedTime.minutes}:${formattedTime.seconds}:${formattedTime.milliseconds}`;
        }).join('\n');
        
        const blob = new Blob([data], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stopwatch-lap-times-${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize the stopwatch
let stopwatch;

document.addEventListener('DOMContentLoaded', () => {
    stopwatch = new Stopwatch();
    stopwatch.loadPreferences();
    
    // Add additional event listeners
    setupAdditionalFeatures();
});

function setupAdditionalFeatures() {
    // Add ripple effect to buttons
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            createRipple(e, this);
        });
    });
    
    // Add export functionality
    const exportBtn = document.createElement('button');
    exportBtn.className = 'fab-option';
    exportBtn.title = 'Export Lap Times';
    exportBtn.innerHTML = '<span>📄</span>';
    exportBtn.addEventListener('click', () => stopwatch.exportLapTimes());
    
    const fabOptions = document.querySelector('.fab-options');
    fabOptions.appendChild(exportBtn);
    
    // Add double-click to reset
    stopwatch.timeDisplay.addEventListener('dblclick', () => {
        if (!stopwatch.running) {
            stopwatch.reset();
        }
    });
    
    // Add long press for mobile
    let pressTimer = null;
    stopwatch.resetBtn.addEventListener('touchstart', (e) => {
        pressTimer = setTimeout(() => {
            stopwatch.clearLaps();
            navigator.vibrate && navigator.vibrate(100);
        }, 1000);
    });
    
    stopwatch.resetBtn.addEventListener('touchend', () => {
        clearTimeout(pressTimer);
    });
    
    // Visibility change handling (pause when tab is hidden)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && stopwatch.running) {
            // Optional: Auto-pause when tab is hidden
            // stopwatch.pause();
        }
    });
}

function createRipple(event, element) {
    const circle = document.createElement('span');
    const diameter = Math.max(element.clientWidth, element.clientHeight);
    const radius = diameter / 2;
    
    const rect = element.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');
    
    circle.style.cssText += `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;
    
    const ripple = element.querySelector('.ripple');
    if (ripple) {
        ripple.remove();
    }
    
    element.appendChild(circle);
    
    setTimeout(() => {
        circle.remove();
    }, 600);
}

// Performance monitoring
function trackPerformance() {
    const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
            if (entry.duration > 16) { // Frame drops if over 16ms
                console.warn('Performance issue detected:', entry);
            }
        }
    });
    
    observer.observe({ entryTypes: ['measure'] });
}

// Initialize performance monitoring
trackPerformance();

// Service Worker for offline functionality (if needed)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Could register a service worker here for offline functionality
        console.log('Stopwatch app ready');
    });
}

// Wake Lock API to prevent screen sleep (if supported)
let wakeLock = null;

async function requestWakeLock() {
    try {
        if ('wakeLock' in navigator) {
            wakeLock = await navigator.wakeLock.request('screen');
        }
    } catch (err) {
        console.log('Wake Lock not supported');
    }
}

// Request wake lock when stopwatch starts
document.addEventListener('DOMContentLoaded', () => {
    const originalStart = stopwatch?.start || (() => {});
    if (stopwatch) {
        const originalStartMethod = stopwatch.start;
        stopwatch.start = function() {
            originalStartMethod.call(this);
            requestWakeLock();
        };
    }
});

// Additional utility functions
function formatTimeForShare(timeMs) {
    const { minutes, seconds, milliseconds } = stopwatch.formatTime(timeMs);
    return `${minutes}:${seconds}.${milliseconds}`;
}

function shareResult() {
    if (navigator.share && stopwatch.lapTimes.length > 0) {
        const bestLap = Math.min(...stopwatch.lapTimes.map(lap => lap.lapTime));
        const totalTime = stopwatch.time;
        
        navigator.share({
            title: 'Stopwatch Results',
            text: `⏱️ Total Time: ${formatTimeForShare(totalTime)}\n🏁 Best Lap: ${formatTimeForShare(bestLap)}\n📊 Total Laps: ${stopwatch.lapTimes.length}`,
        });
    }
}

// Add share button to floating menu
document.addEventListener('DOMContentLoaded', () => {
    if (navigator.share) {
        const shareBtn = document.createElement('button');
        shareBtn.className = 'fab-option';
        shareBtn.title = 'Share Results';
        shareBtn.innerHTML = '<span>📤</span>';
        shareBtn.addEventListener('click', shareResult);
        
        const fabOptions = document.querySelector('.fab-options');
        fabOptions.appendChild(shareBtn);
    }
});

// Add keyboard shortcuts help
function showKeyboardHelp() {
    const helpText = `
    Keyboard Shortcuts:
    • SPACE - Start/Pause
    • L - Record Lap
    • Ctrl+R - Reset
    • ESC - Close Menu
    `;
    alert(helpText);
}

// Add help button
document.addEventListener('DOMContentLoaded', () => {
    const helpBtn = document.createElement('button');
    helpBtn.className = 'fab-option';
    helpBtn.title = 'Keyboard Shortcuts';
    helpBtn.innerHTML = '<span>❓</span>';
    helpBtn.addEventListener('click', showKeyboardHelp);
    
    const fabOptions = document.querySelector('.fab-options');
    fabOptions.appendChild(helpBtn);
});

// Auto-save lap times to localStorage
function saveLapTimes() {
    if (stopwatch && stopwatch.lapTimes.length > 0) {
        localStorage.setItem('stopwatch-lap-times', JSON.stringify(stopwatch.lapTimes));
    }
}

function loadLapTimes() {
    const saved = localStorage.getItem('stopwatch-lap-times');
    if (saved && stopwatch) {
        try {
            stopwatch.lapTimes = JSON.parse(saved);
            stopwatch.updateLapDisplay();
            stopwatch.updateStatistics();
        } catch (e) {
            console.log('Could not load saved lap times');
        }
    }
}

// Save lap times periodically
setInterval(saveLapTimes, 5000);

// Load lap times on startup
window.addEventListener('load', () => {
    setTimeout(loadLapTimes, 1000);
});
