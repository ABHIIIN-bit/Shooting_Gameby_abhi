# Nebula Strike - Mobile Space Shooter

A professional-quality, mobile-first web shooting game built with HTML5 Canvas, CSS3, and vanilla JavaScript. Experience a console-like arcade shooter optimized for mobile browsers with smooth 60 FPS performance.

## Features

### Core Gameplay
- **Top-down space shooter** with smooth player movement
- **Virtual joystick controls** optimized for touch devices
- **Auto-fire shooting** with particle-based bullet effects
- **Progressive enemy waves** with increasing difficulty
- **Boss fights** every 5 waves with unique attack patterns
- **Power-up system** (Rapid Fire, Shield, Laser, Health)

### Visual Quality
- **High-quality particle effects** (explosions, sparks, glow, trails)
- **Parallax scrolling background** with animated nebula clouds
- **Neon sci-fi color palette** with cinematic lighting
- **Screen shake effects** for impactful moments
- **Polished HUD** with score, health, wave, and combo displays

### Mobile Optimization
- **60 FPS performance** on mid-range mobile devices
- **RequestAnimationFrame** for smooth animations
- **Responsive design** supporting portrait and landscape
- **Haptic feedback** support (vibration on events)
- **Touch-optimized controls** with virtual joystick
- **No layout shift** - fixed viewport handling

### Game Systems
- **Combo scoring system** - chain kills for higher scores
- **Power-up indicators** - visual feedback for active abilities
- **Sound effects** - Web Audio API generated sounds
- **Pause/Resume** - double-tap to pause
- **Game over screen** with final statistics
- **Wave progression** - enemies get tougher each wave

## Controls

- **Virtual Joystick** (bottom-left): Move your ship
- **Fire Button** (bottom-right): Shoot continuously while held
- **Double-tap screen**: Pause game

## Power-ups

- **⚡ Rapid Fire** (Yellow): Increases fire rate
- **🛡️ Shield** (Cyan): Blocks all damage for 5 seconds
- **💥 Laser** (Magenta): Powerful laser shots
- **❤️ Health** (Green): Restores 30 health

## Technical Details

### Architecture
- **Modular JavaScript** - Clean separation of concerns
- **Game Engine** - Centralized game loop and state management
- **Entity System** - Player, enemies, bullets, power-ups
- **Particle System** - Efficient visual effects
- **Input Manager** - Touch and mouse input handling
- **Audio Manager** - Web Audio API sound generation

### Performance
- Optimized rendering with Canvas 2D
- Object pooling ready architecture
- Efficient collision detection
- Minimal memory allocations during gameplay

### Browser Compatibility
- Modern mobile browsers (Chrome, Safari, Firefox, Edge)
- Desktop browsers for testing
- Progressive Web App ready structure

## Deployment

### GitHub Pages
1. Push this repository to GitHub
2. Go to Settings > Pages
3. Select your branch and folder
4. The game will be available at `https://yourusername.github.io/repository-name/`

### Local Development
1. Clone or download this repository
2. Open `index.html` in a web browser
3. For best experience, use a local server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Node.js (with http-server)
   npx http-server
   ```
4. Navigate to `http://localhost:8000`

## File Structure

```
nebula-strike/
├── index.html          # Main HTML file
├── styles.css          # All styling and responsive design
├── README.md           # This file
└── js/
    ├── main.js         # Initialization and UI handling
    ├── game.js         # Main game engine
    ├── player.js       # Player ship class
    ├── enemy.js        # Enemy classes
    ├── boss.js         # Boss enemy class
    ├── bullet.js       # Bullet class
    ├── powerup.js      # Power-up items
    ├── particles.js    # Particle system
    ├── background.js   # Parallax background
    ├── input.js        # Input handling
    ├── audio.js        # Audio system
    └── utils.js        # Utility functions
```

## Game Mechanics

### Scoring
- Base score per enemy type
- Combo multiplier increases with rapid kills
- Bosses worth 500 points (multiplied by combo)
- Combo resets after 3 seconds without a kill

### Waves
- Each wave spawns 5 + wave number enemies (max 15)
- Boss appears every 5 waves
- Spawn rate increases with wave progression
- Enemy types vary: Basic, Fast, Tank, Shooter

### Difficulty Scaling
- More enemies per wave
- Faster spawn rates
- Boss phases (2 phases based on health)
- Enemy variety increases

## Credits

Built with:
- HTML5 Canvas API
- CSS3 Animations
- Vanilla JavaScript (ES6+)
- Web Audio API

No external dependencies or libraries required!

## License

Free to use and modify for personal or commercial projects.

---

**Enjoy the game!** 🚀💥

