// Player ship class

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.speed = 300;
        this.health = 100;
        this.maxHealth = 100;
        this.rotation = 0;
        
        // Power-up states
        this.rapidFire = false;
        this.rapidFireTime = 0;
        this.shield = false;
        this.shieldTime = 0;
        this.laser = false;
        this.laserTime = 0;
        
        // Visual effects
        this.thrustParticles = [];
        this.hitFlash = 0;
    }

    update(deltaTime, moveX, moveY, canvasWidth, canvasHeight) {
        // Update power-ups
        if (this.rapidFire) {
            this.rapidFireTime -= deltaTime;
            if (this.rapidFireTime <= 0) {
                this.rapidFire = false;
            }
        }
        
        if (this.shield) {
            this.shieldTime -= deltaTime;
            if (this.shieldTime <= 0) {
                this.shield = false;
            }
        }
        
        if (this.laser) {
            this.laserTime -= deltaTime;
            if (this.laserTime <= 0) {
                this.laser = false;
            }
        }
        
        // Update movement
        const moveSpeed = this.speed * deltaTime;
        this.x += moveX * moveSpeed;
        this.y += moveY * moveSpeed;
        
        // Keep player on screen
        this.x = Utils.clamp(this.x, this.width / 2, canvasWidth - this.width / 2);
        this.y = Utils.clamp(this.y, this.height / 2, canvasHeight - this.height / 2);
        
        // Update rotation based on movement
        if (moveX !== 0 || moveY !== 0) {
            this.rotation = Math.atan2(moveY, moveX);
        }
        
        // Update hit flash
        if (this.hitFlash > 0) {
            this.hitFlash -= deltaTime;
        }
    }

    takeDamage(amount) {
        if (this.shield) {
            return false; // Shield blocks damage
        }
        
        this.health -= amount;
        this.hitFlash = 0.2;
        Utils.vibrate(50);
        
        if (this.health <= 0) {
            this.health = 0;
            return true; // Player is dead
        }
        return false;
    }

    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    }

    activatePowerUp(type, duration = 5) {
        switch (type) {
            case 'rapidFire':
                this.rapidFire = true;
                this.rapidFireTime = duration;
                break;
            case 'shield':
                this.shield = true;
                this.shieldTime = duration;
                break;
            case 'laser':
                this.laser = true;
                this.laserTime = duration;
                break;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Draw thrust particles
        if (Math.abs(this.rotation) > 0.1) {
            const thrustX = -Math.cos(this.rotation) * 20;
            const thrustY = -Math.sin(this.rotation) * 20;
            ctx.fillStyle = '#00ffff';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ffff';
            ctx.fillRect(thrustX - 5, thrustY - 3, 10, 6);
        }
        
        // Draw shield
        if (this.shield) {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 3;
            ctx.shadowBlur = 20;
            ctx.shadowColor = '#00ffff';
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2 + 5, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // Draw hit flash
        if (this.hitFlash > 0) {
            ctx.globalAlpha = this.hitFlash / 0.2;
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
            ctx.globalAlpha = 1;
        }
        
        // Draw ship body
        ctx.fillStyle = '#00ffff';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00ffff';
        
        // Ship shape (triangle)
        ctx.beginPath();
        ctx.moveTo(this.width / 2, 0);
        ctx.lineTo(-this.width / 2, -this.height / 3);
        ctx.lineTo(-this.width / 4, 0);
        ctx.lineTo(-this.width / 2, this.height / 3);
        ctx.closePath();
        ctx.fill();
        
        // Ship details
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-this.width / 4, -this.height / 6, this.width / 4, this.height / 3);
        
        ctx.restore();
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

