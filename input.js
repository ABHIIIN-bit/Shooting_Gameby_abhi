// Input handling for touch and virtual joystick

class InputManager {
    constructor(canvas, joystickContainer, fireButton) {
        this.canvas = canvas;
        this.joystickContainer = joystickContainer;
        this.fireButton = fireButton;
        
        this.joystickBase = document.getElementById('joystick-base');
        this.joystickHandle = document.getElementById('joystick-handle');
        
        this.moveX = 0;
        this.moveY = 0;
        this.isFiring = false;
        
        this.joystickActive = false;
        this.joystickStartX = 0;
        this.joystickStartY = 0;
        this.joystickCurrentX = 0;
        this.joystickCurrentY = 0;
        this.joystickRadius = 50;
        
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Joystick events
        this.joystickContainer.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.handleJoystickStart(e.touches[0]);
        }, { passive: false });
        
        this.joystickContainer.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.handleJoystickMove(e.touches[0]);
        }, { passive: false });
        
        this.joystickContainer.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.handleJoystickEnd();
        }, { passive: false });
        
        // Mouse events for desktop testing
        this.joystickContainer.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.handleJoystickStart(e);
        });
        
        document.addEventListener('mousemove', (e) => {
            if (this.joystickActive) {
                this.handleJoystickMove(e);
            }
        });
        
        document.addEventListener('mouseup', () => {
            if (this.joystickActive) {
                this.handleJoystickEnd();
            }
        });
        
        // Fire button events
        this.fireButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.isFiring = true;
            Utils.vibrate(10);
        }, { passive: false });
        
        this.fireButton.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.isFiring = false;
        }, { passive: false });
        
        this.fireButton.addEventListener('touchcancel', (e) => {
            e.preventDefault();
            this.isFiring = false;
        }, { passive: false });
        
        this.fireButton.addEventListener('mousedown', (e) => {
            e.preventDefault();
            this.isFiring = true;
        });
        
        this.fireButton.addEventListener('mouseup', (e) => {
            e.preventDefault();
            this.isFiring = false;
        });
        
        // Prevent context menu on long press
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
    }

    handleJoystickStart(touch) {
        const rect = this.joystickContainer.getBoundingClientRect();
        this.joystickStartX = rect.left + rect.width / 2;
        this.joystickStartY = rect.top + rect.height / 2;
        this.joystickActive = true;
        this.joystickCurrentX = touch.clientX;
        this.joystickCurrentY = touch.clientY;
        this.updateJoystick();
    }

    handleJoystickMove(touch) {
        if (!this.joystickActive) return;
        this.joystickCurrentX = touch.clientX;
        this.joystickCurrentY = touch.clientY;
        this.updateJoystick();
    }

    handleJoystickEnd() {
        this.joystickActive = false;
        this.moveX = 0;
        this.moveY = 0;
        this.joystickHandle.style.transform = 'translate(-50%, -50%)';
    }

    updateJoystick() {
        const dx = this.joystickCurrentX - this.joystickStartX;
        const dy = this.joystickCurrentY - this.joystickStartY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > this.joystickRadius) {
            const angle = Math.atan2(dy, dx);
            this.joystickCurrentX = this.joystickStartX + Math.cos(angle) * this.joystickRadius;
            this.joystickCurrentY = this.joystickStartY + Math.sin(angle) * this.joystickRadius;
        }
        
        const normalizedDx = (this.joystickCurrentX - this.joystickStartX) / this.joystickRadius;
        const normalizedDy = (this.joystickCurrentY - this.joystickStartY) / this.joystickRadius;
        
        this.moveX = Utils.clamp(normalizedDx, -1, 1);
        this.moveY = Utils.clamp(normalizedDy, -1, 1);
        
        const rect = this.joystickContainer.getBoundingClientRect();
        const handleX = this.joystickCurrentX - rect.left;
        const handleY = this.joystickCurrentY - rect.top;
        
        this.joystickHandle.style.transform = `translate(${handleX - 25}px, ${handleY - 25}px)`;
    }

    getMoveDirection() {
        return { x: this.moveX, y: this.moveY };
    }

    getFiring() {
        return this.isFiring;
    }
}

