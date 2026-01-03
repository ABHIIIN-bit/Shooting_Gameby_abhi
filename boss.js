// Boss enemy with unique attack patterns

class Boss {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 100;
        this.height = 100;
        this.health = 500;
        this.maxHealth = 500;
        this.speed = 50;
        this.color = '#ff00ff';
        this.scoreValue = 500;
        
        this.shootCooldown = 0;
        this.attackPattern = 0;
        this.attackTimer = 0;
        this.rotation = 0;
        this.hitFlash = 0;
        this.phase = 1;
        
        // Movement pattern
        this.moveDirection = 1;
        this.moveTimer = 0;
    }

    update(deltaTime, playerX, playerY, canvasWidth, canvasHeight) {
        // Update movement
        this.moveTimer += deltaTime;
        if (this.moveTimer > 2) {
            this.moveDirection *= -1;
            this.moveTimer = 0;
        }
        
        this.x += this.moveDirection * this.speed * deltaTime;
        this.x = Utils.clamp(this.x, this.width / 2, canvasWidth - this.width / 2);
        
        // Rotate towards player
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        this.rotation = Math.atan2(dy, dx);
        
        // Update attack pattern
        this.attackTimer += deltaTime;
        this.shootCooldown -= deltaTime;
        
        // Phase changes based on health
        if (this.health < this.maxHealth * 0.5) {
            this.phase = 2;
        }
        
        // Update hit flash
        if (this.hitFlash > 0) {
            this.hitFlash -= deltaTime;
        }
    }

    takeDamage(amount) {
        this.health -= amount;
        this.hitFlash = 0.1;
        return this.health <= 0;
    }

    canShoot() {
        if (this.shootCooldown <= 0) {
            this.shootCooldown = this.phase === 1 ? 0.5 : 0.3;
            return true;
        }
        return false;
    }

    shoot(playerX, playerY) {
        const bullets = [];
        
        if (this.phase === 1) {
            // Phase 1: Targeted shots
            const dx = playerX - this.x;
            const dy = playerY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance > 0) {
                const speed = 250;
                const vx = (dx / distance) * speed;
                const vy = (dy / distance) * speed;
                bullets.push(new Bullet(this.x, this.y, vx, vy, 10, '#ff00ff', 'enemy', 6));
            }
        } else {
            // Phase 2: Spread shots
            for (let i = 0; i < 5; i++) {
                const angle = (Math.PI * 2 * i) / 5 + this.attackTimer;
                const speed = 200;
                const vx = Math.cos(angle) * speed;
                const vy = Math.sin(angle) * speed;
                bullets.push(new Bullet(this.x, this.y, vx, vy, 8, '#ff00ff', 'enemy', 5));
            }
        }
        
        return bullets;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw hit flash
        if (this.hitFlash > 0) {
            ctx.globalAlpha = this.hitFlash / 0.1;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
            ctx.globalAlpha = 1;
        }
        
        // Draw boss body
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = this.color;
        
        // Main body
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, this.width / 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Spikes
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 4;
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 * i) / 8;
            const x1 = Math.cos(angle) * (this.width / 2 - 10);
            const y1 = Math.sin(angle) * (this.width / 2 - 10);
            const x2 = Math.cos(angle) * (this.width / 2 + 10);
            const y2 = Math.sin(angle) * (this.width / 2 + 10);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
        
        ctx.restore();
        
        // Draw health bar above boss
        const barWidth = 120;
        const barHeight = 8;
        const barX = this.x - barWidth / 2;
        const barY = this.y - this.height / 2 - 20;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
        ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }
}

