// Particle system for visual effects

class Particle {
    constructor(x, y, vx, vy, color, size, life, type = 'default') {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.type = type;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.2;
    }

    update(deltaTime) {
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.life -= deltaTime;
        this.rotation += this.rotationSpeed * deltaTime;
        
        // Apply gravity for some particle types
        if (this.type === 'spark' || this.type === 'debris') {
            this.vy += 0.3 * deltaTime;
        }
        
        // Fade out
        this.vx *= 0.98;
        this.vy *= 0.98;
    }

    draw(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        if (this.type === 'spark') {
            // Draw spark
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
        } else if (this.type === 'explosion') {
            // Draw explosion particle
            const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size);
            gradient.addColorStop(0, this.color);
            gradient.addColorStop(1, 'transparent');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'glow') {
            // Draw glow particle
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 15;
            ctx.shadowColor = this.color;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Default particle
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    addParticle(particle) {
        this.particles.push(particle);
    }

    createExplosion(x, y, color = '#ff6600', count = 30) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
            const speed = Utils.random(50, 150);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Utils.random(3, 8);
            const life = Utils.random(0.3, 0.8);
            
            this.addParticle(new Particle(x, y, vx, vy, color, size, life, 'explosion'));
        }
    }

    createSparks(x, y, color = '#ffff00', count = 10) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(30, 80);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Utils.random(2, 4);
            const life = Utils.random(0.2, 0.5);
            
            this.addParticle(new Particle(x, y, vx, vy, color, size, life, 'spark'));
        }
    }

    createGlow(x, y, color = '#00ffff', count = 5) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.random(10, 30);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = Utils.random(4, 8);
            const life = Utils.random(0.5, 1.0);
            
            this.addParticle(new Particle(x, y, vx, vy, color, size, life, 'glow'));
        }
    }

    createTrail(x, y, vx, vy, color = '#00ffff') {
        const speed = Math.sqrt(vx * vx + vy * vy);
        const normalized = Utils.normalize(vx, vy);
        const trailVx = -normalized.x * speed * 0.3;
        const trailVy = -normalized.y * speed * 0.3;
        
        this.addParticle(new Particle(x, y, trailVx, trailVy, color, 3, 0.2, 'glow'));
    }

    update(deltaTime) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(deltaTime);
            if (this.particles[i].isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(particle => {
            particle.draw(ctx);
        });
    }

    clear() {
        this.particles = [];
    }
}

