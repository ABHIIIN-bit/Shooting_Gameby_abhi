// Main initialization and UI handling

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const joystickContainer = document.getElementById('joystick-container');
    const fireButton = document.getElementById('fire-button');
    
    // Initialize systems
    const inputManager = new InputManager(canvas, joystickContainer, fireButton);
    const audioManager = new AudioManager();
    const game = new Game(canvas, inputManager, audioManager);
    
    // UI Elements
    const startScreen = document.getElementById('start-screen');
    const pauseScreen = document.getElementById('pause-screen');
    const gameoverScreen = document.getElementById('gameover-screen');
    const startButton = document.getElementById('start-button');
    const resumeButton = document.getElementById('resume-button');
    const restartButton = document.getElementById('restart-button');
    const restartButton2 = document.getElementById('restart-button-2');
    const muteButton = document.getElementById('mute-button');
    
    // Start button
    startButton.addEventListener('click', () => {
        startScreen.style.display = 'none';
        game.start();
    });
    
    // Resume button
    resumeButton.addEventListener('click', () => {
        pauseScreen.style.display = 'none';
        game.resume();
    });
    
    // Restart buttons
    const restart = () => {
        startScreen.style.display = 'none';
        pauseScreen.style.display = 'none';
        gameoverScreen.style.display = 'none';
        game.start();
    };
    
    restartButton.addEventListener('click', restart);
    restartButton2.addEventListener('click', restart);
    
    // Mute button
    muteButton.addEventListener('click', () => {
        const muted = audioManager.toggleMute();
        muteButton.textContent = muted ? 'SOUND: OFF' : 'SOUND: ON';
    });
    
    // Pause on tap outside controls (double tap)
    let lastTap = 0;
    canvas.addEventListener('touchstart', (e) => {
        const currentTime = new Date().getTime();
        const tapLength = currentTime - lastTap;
        if (tapLength < 300 && tapLength > 0 && game.state === 'playing') {
            e.preventDefault();
            game.pause();
            pauseScreen.style.display = 'flex';
        }
        lastTap = currentTime;
    });
    
    // Prevent default touch behaviors
    document.addEventListener('touchmove', (e) => {
        if (e.target === canvas || e.target === joystickContainer || e.target === fireButton) {
            e.preventDefault();
        }
    }, { passive: false });
    
    // Prevent zoom on double tap
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (e) => {
        const now = Date.now();
        if (now - lastTouchEnd <= 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
    
    // Initialize audio context on first user interaction
    const initAudio = () => {
        if (audioManager.audioContext && audioManager.audioContext.state === 'suspended') {
            audioManager.audioContext.resume();
        }
    };
    
    document.addEventListener('touchstart', initAudio, { once: true });
    document.addEventListener('click', initAudio, { once: true });
    
    // Show start screen
    startScreen.style.display = 'flex';
});

