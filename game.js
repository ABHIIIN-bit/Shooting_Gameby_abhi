// Main game engine

class Game {
    constructor(canvas, inputManager, audioManager) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.inputManager = inputManager;
        this.audioManager = audioManager;
        
        this.width = canvas.width;
        this.height = canvas.height;
        
        // Game state
        this.state = 'start'; // start, playing, paused, gameover
        this.score = 0;
        this.wave = 1;
        this.combo = 1;
        this.comboTimer = 0;
        this.maxCombo = 1;
        
        // Game objects
        this.player = null;
        this.bullets = [];
        this.enemies = [];
        this.boss = null;
        this.powerUps = [];
        this.particleSystem = new ParticleSystem();
        this.background = new Background(this.width, this.height);
        
        // Game timing
        this.lastTime = 0;
        this.deltaTime = 0;
        
        // Shooting
        this.shootCooldown = 0;
        this.shootInterval = 0.2;
        
        // Wave management
        this.enemiesSpawned = 0;
        this.enemiesPerWave = 5;
        this.waveTimer = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 1.5;
        this.bossWave = false;
        this.bossSpawned = false;
        
        // Screen shake
        this.screenShake = Utils.createShake();
        
        // UI elements
        this.scoreElement = document.getElementById('score');
        this.waveElement = document.getElementById('wave');
        this.comboElement = document.getElementById('combo');
        this.healthBar = document.getElementById('healthBar');
        this.rapidFireIndicator = document.getElementById('rapidFireIndicator');
        this.shieldIndicator = document.getElementById('shieldIndicator');
        this.laserIndicator = document.getElementById('laserIndicator');
        this.bossWarning = document.getElementById('boss-warning');
        
        this.setupCanvas();
        this.setupEventListeners();
    }

    setupCanvas() {
        const resize = () => {
            this.width = window.innerWidth;
            this.height = window.innerHeight;
            this.canvas.width = this.width;
            this.canvas.height = this.height;
            this.background.resize(this.width, this.height);
            
            if (this.player) {
                this.player.x = this.width / 2;
                this.player.y = this.height - 100;
            }
        };
        
        resize();
        window.addEventListener('resize', resize);
    }

    setupEventListeners() {
        // Pause on visibility change
        document.addEventListener('visibilitychange', () => {
            if (this.state === 'playing' && document.hidden) {
                this.pause();
            }
        });
    }

    start() {
        this.state = 'playing';
        this.score = 0;
        this.wave = 1;
        this.combo = 1;
        this.maxCombo = 1;
        this.comboTimer = 0;
        
        // Initialize player
        this.player = new Player(this.width / 2, this.height - 100);
        
        // Clear game objects
        this.bullets = [];
        this.enemies = [];
        this.boss = null;
        this.powerUps = [];
        this.particleSystem.clear();
        
        // Reset wave
        this.enemiesSpawned = 0;
        this.enemiesPerWave = 5;
        this.waveTimer = 0;
        this.spawnTimer = 0;
        this.bossWave = false;
        this.bossSpawned = false;
        
        this.updateUI();
        this.gameLoop(0);
    }

    pause() {
        if (this.state === 'playing') {
            this.state = 'paused';
        }
    }

    resume() {
        if (this.state === 'paused') {
            this.state = 'playing';
            this.lastTime = performance.now();
            this.gameLoop(0);
        }
    }

    gameOver() {
        this.state = 'gameover';
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('final-wave').textContent = this.wave;
        document.getElementById('final-combo').textContent = `x${this.maxCombo}`;
        document.getElementById('gameover-screen').style.display = 'flex';
    }

    gameLoop(currentTime) {
        if (this.state !== 'playing') return;
        
        this.deltaTime = Math.min((currentTime - this.lastTime) / 1000, 0.1);
        this.lastTime = currentTime;
        
        this.update(this.deltaTime);
        this.draw();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
        // Update background
        this.background.update(deltaTime);
        
        // Update screen shake
        Utils.updateShake(this.screenShake, deltaTime);
        
        // Update player
        const moveDir = this.inputManager.getMoveDirection();
        this.player.update(deltaTime, moveDir.x, moveDir.y, this.width, this.height);
        
        // Update shooting
        this.shootCooldown -= deltaTime;
        if (this.inputManager.getFiring() && this.shootCooldown <= 0) {
            this.shoot();
            this.shootCooldown = this.player.rapidFire ? this.shootInterval * 0.3 : this.shootInterval;
        }
        
        // Update bullets
        this.bullets.forEach(bullet => bullet.update(deltaTime));
        this.bullets = this.bullets.filter(bullet => 
            !bullet.isOffScreen(this.width, this.height) && !bullet.isExpired()
        );
        
        // Update enemies
        this.enemies.forEach(enemy => {
            enemy.update(deltaTime, this.player.x, this.player.y);
            
            // Enemy shooting
            if (enemy.canShoot()) {
                const bullet = enemy.shoot(this.player.x, this.player.y);
                if (bullet) {
                    this.bullets.push(bullet);
                    this.audioManager.playShoot();
                }
            }
        });
        this.enemies = this.enemies.filter(enemy => !enemy.isOffScreen(this.width, this.height));
        
        // Update boss
        if (this.boss) {
            this.boss.update(deltaTime, this.player.x, this.player.y, this.width, this.height);
            
            if (this.boss.canShoot()) {
                const bullets = this.boss.shoot(this.player.x, this.player.y);
                bullets.forEach(bullet => this.bullets.push(bullet));
                this.audioManager.playShoot();
            }
            
            if (this.boss.health <= 0) {
                this.particleSystem.createExplosion(this.boss.x, this.boss.y, '#ff00ff', 50);
                this.audioManager.playExplosion();
                Utils.addShake(this.screenShake, 20, 0.5);
                this.score += this.boss.scoreValue * this.combo;
                this.boss = null;
                this.bossWave = false;
                this.bossSpawned = false;
                this.wave++;
                this.enemiesSpawned = 0;
                this.enemiesPerWave = Math.min(5 + this.wave, 15);
            }
        }
        
        // Update power-ups
        this.powerUps.forEach(powerUp => powerUp.update(deltaTime));
        this.powerUps = this.powerUps.filter(powerUp => 
            !powerUp.isOffScreen(this.height) && !powerUp.isExpired()
        );
        
        // Update particles
        this.particleSystem.update(deltaTime);
        
        // Update combo timer
        this.comboTimer -= deltaTime;
        if (this.comboTimer <= 0) {
            this.combo = 1;
        }
        
        // Collision detection
        this.checkCollisions();
        
        // Wave management
        this.updateWave(deltaTime);
        
        // Update UI
        this.updateUI();
    }

    shoot() {
        const bulletSpeed = 500;
        let bullets = [];
        
        if (this.player.laser) {
            // Laser shot
            bullets.push(new Bullet(
                this.player.x,
                this.player.y - this.player.height / 2,
                0, -bulletSpeed,
                30, '#00ffff', 'player', 8
            ));
        } else {
            // Regular shot
            bullets.push(new Bullet(
                this.player.x,
                this.player.y - this.player.height / 2,
                0, -bulletSpeed,
                10, '#00ffff', 'player', 5
            ));
        }
        
        this.bullets.push(...bullets);
        this.audioManager.playShoot();
        
        // Create muzzle flash
        this.particleSystem.createGlow(
            this.player.x,
            this.player.y - this.player.height / 2,
            '#00ffff',
            3
        );
    }

    checkCollisions() {
        // Player bullets vs enemies
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (bullet.owner !== 'player') continue;
            
            if (this.boss) {
                if (this.checkCollision(bullet, this.boss)) {
                    if (this.boss.takeDamage(bullet.damage)) {
                        // Boss defeated handled in update
                    }
                    this.bullets.splice(i, 1);
                    this.particleSystem.createSparks(bullet.x, bullet.y, '#ff00ff', 5);
                    this.audioManager.playHit();
                    continue;
                }
            }
            
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                if (this.checkCollision(bullet, enemy)) {
                    if (enemy.takeDamage(bullet.damage)) {
                        // Enemy destroyed
                        this.particleSystem.createExplosion(enemy.x, enemy.y, enemy.color, 20);
                        this.audioManager.playExplosion();
                        Utils.addShake(this.screenShake, 5, 0.2);
                        
                        // Drop power-up
                        if (Math.random() < 0.15) {
                            const types = ['rapidFire', 'shield', 'laser', 'health'];
                            const type = types[Math.floor(Math.random() * types.length)];
                            this.powerUps.push(new PowerUp(enemy.x, enemy.y, type));
                        }
                        
                        this.score += enemy.scoreValue * this.combo;
                        this.combo++;
                        this.comboTimer = 3;
                        this.maxCombo = Math.max(this.maxCombo, this.combo);
                        this.enemies.splice(j, 1);
                    }
                    this.bullets.splice(i, 1);
                    this.particleSystem.createSparks(bullet.x, bullet.y, '#ffff00', 3);
                    this.audioManager.playHit();
                    break;
                }
            }
        }
        
        // Enemy bullets vs player
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (bullet.owner !== 'enemy') continue;
            
            if (this.checkCollision(bullet, this.player)) {
                if (this.player.takeDamage(bullet.damage)) {
                    this.gameOver();
                }
                this.bullets.splice(i, 1);
                this.particleSystem.createExplosion(bullet.x, bullet.y, '#ff0000', 10);
                this.audioManager.playHit();
            }
        }
        
        // Enemies vs player
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            if (this.checkCollision(enemy, this.player)) {
                if (this.player.takeDamage(20)) {
                    this.gameOver();
                }
                this.particleSystem.createExplosion(enemy.x, enemy.y, enemy.color, 30);
                this.audioManager.playExplosion();
                Utils.addShake(this.screenShake, 10, 0.3);
                this.enemies.splice(i, 1);
            }
        }
        
        // Boss vs player
        if (this.boss && this.checkCollision(this.boss, this.player)) {
            if (this.player.takeDamage(30)) {
                this.gameOver();
            }
            Utils.addShake(this.screenShake, 15, 0.4);
        }
        
        // Power-ups vs player
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            if (this.checkCollision(powerUp, this.player)) {
                if (powerUp.type === 'health') {
                    this.player.heal(30);
                } else {
                    this.player.activatePowerUp(powerUp.type, 5);
                }
                const powerUpColor = powerUp.colors[powerUp.type] || '#ffffff';
                this.particleSystem.createGlow(powerUp.x, powerUp.y, powerUpColor, 10);
                this.audioManager.playPowerUp();
                this.powerUps.splice(i, 1);
            }
        }
    }

    checkCollision(obj1, obj2) {
        const bounds1 = obj1.getBounds();
        const bounds2 = obj2.getBounds();
        
        return bounds1.x < bounds2.x + bounds2.width &&
               bounds1.x + bounds1.width > bounds2.x &&
               bounds1.y < bounds2.y + bounds2.height &&
               bounds1.y + bounds1.height > bounds2.y;
    }

    updateWave(deltaTime) {
        this.waveTimer += deltaTime;
        
        // Spawn boss every 5 waves
        if (this.wave % 5 === 0 && !this.bossWave && this.enemies.length === 0 && !this.boss) {
            this.bossWave = true;
            this.bossSpawned = false;
            this.bossWarning.style.display = 'block';
            setTimeout(() => {
                this.bossWarning.style.display = 'none';
            }, 2000);
        }
        
        if (this.bossWave && !this.bossSpawned && this.enemies.length === 0) {
            this.boss = new Boss(this.width / 2, 100);
            this.bossSpawned = true;
        }
        
        // Spawn regular enemies
        if (!this.bossWave && this.enemiesSpawned < this.enemiesPerWave) {
            this.spawnTimer += deltaTime;
            if (this.spawnTimer >= this.spawnInterval) {
                this.spawnEnemy();
                this.spawnTimer = 0;
            }
        }
        
        // Next wave
        if (!this.bossWave && this.enemies.length === 0 && this.enemiesSpawned >= this.enemiesPerWave) {
            this.wave++;
            this.enemiesSpawned = 0;
            this.enemiesPerWave = Math.min(5 + this.wave, 15);
            this.spawnInterval = Math.max(0.8, 1.5 - this.wave * 0.05);
        }
    }

    spawnEnemy() {
        const types = ['basic', 'fast', 'tank', 'shooter'];
        const weights = [0.4, 0.3, 0.15, 0.15];
        let rand = Math.random();
        let type = 'basic';
        
        for (let i = 0; i < types.length; i++) {
            if (rand < weights[i]) {
                type = types[i];
                break;
            }
            rand -= weights[i];
        }
        
        // Spawn from top or sides
        let x, y;
        if (Math.random() < 0.5) {
            x = Math.random() * this.width;
            y = -50;
        } else {
            x = Math.random() < 0.5 ? -50 : this.width + 50;
            y = Math.random() * this.height * 0.5;
        }
        
        this.enemies.push(new Enemy(x, y, type));
        this.enemiesSpawned++;
    }

    updateUI() {
        this.scoreElement.textContent = this.score.toLocaleString();
        this.waveElement.textContent = this.wave;
        this.comboElement.textContent = `x${this.combo}`;
        
        const healthPercent = this.player ? this.player.health / this.player.maxHealth : 0;
        this.healthBar.style.width = `${healthPercent * 100}%`;
        
        // Power-up indicators
        this.rapidFireIndicator.style.display = this.player?.rapidFire ? 'block' : 'none';
        this.shieldIndicator.style.display = this.player?.shield ? 'block' : 'none';
        this.laserIndicator.style.display = this.player?.laser ? 'block' : 'none';
    }

    draw() {
        // Clear canvas with shake offset
        this.ctx.save();
        this.ctx.translate(this.screenShake.offsetX, this.screenShake.offsetY);
        
        // Draw background
        this.background.draw(this.ctx);
        
        // Draw game objects
        if (this.player) {
            this.player.draw(this.ctx);
        }
        
        this.bullets.forEach(bullet => bullet.draw(this.ctx));
        this.enemies.forEach(enemy => enemy.draw(this.ctx));
        
        if (this.boss) {
            this.boss.draw(this.ctx);
        }
        
        this.powerUps.forEach(powerUp => powerUp.draw(this.ctx));
        this.particleSystem.draw(this.ctx);
        
        this.ctx.restore();
    }
}

