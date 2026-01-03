// Enemy class with various types

class Enemy {
    constructor(x, y, type = 'basic') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.health = 0;
        this.maxHealth = 0;
        this.speed = 0;
        this.width = 0;
        this.height = 0;
        this.color = '#ff0000';
        this.scoreValue = 0;
        this.shootCooldown = 0;
        this.shootInterval = 0;
        this.rotation = 0;
        this.hitFlash = 0;
        
        this.initType(type);
    }

    initType(type) {
        switch (type) {
            case 'basic':
                this.width = 30;
                this.height = 30;
                this.health = 20;
                this.maxHealth = 20;
                this.speed = 80;
                this.color = '#ff4444';
                this.scoreValue = 10;
                this.shootInterval = 2;
                break;
            case 'fast':
                this.width = 25;
                this.height = 25;
                this.health = 15;
                this.maxHealth = 15;
                this.speed = 150;
                this.color = '#ff8844';
                this.scoreValue = 15;
                this.shootInterval = 1.5;
                break;
            case 'tank':
                this.width = 50;
                this.height = 50;
                this.health = 60;
                this.maxHealth = 60;
                this.speed = 40;
                this.color = '#ff0000';
                this.scoreValue = 30;
                this.shootInterval = 1;
                break;
            case 'shooter':
                this.width = 35;
                this.height = 35;
                this.health = 25;
                this.maxHealth = 25;
                this.speed = 60;
                this.color = '#ff00ff';
                this.scoreValue = 20;
                this.shootInterval = 0.8;
                break;
        }
    }

    update(deltaTime, playerX, playerY) {
        // Move towards player
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            const moveX = (dx / distance) * this.speed * deltaTime;
            const moveY = (dy / distance) * this.speed * deltaTime;
            this.x += moveX;
            this.y += moveY;
            this.rotation = Math.atan2(dy, dx);
        }
        
        // Update shoot cooldown
        this.shootCooldown -= deltaTime;
        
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
            this.shootCooldown = this.shootInterval;
            return true;
        }
        return false;
    }

    shoot(playerX, playerY) {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance === 0) return null;
        
        const speed = 200;
        const vx = (dx / distance) * speed;
        const vy = (dy / distance) * speed;
        
        return new Bullet(this.x, this.y, vx, vy, 5, this.color, 'enemy', 4);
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
        
        // Draw enemy body
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        // Different shapes for different types
        if (this.type === 'tank') {
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
            ctx.fillStyle = '#ff6666';
            ctx.fillRect(-this.width / 4, -this.height / 4, this.width / 2, this.height / 2);
        } else {
            ctx.beginPath();
            ctx.moveTo(this.width / 2, 0);
            ctx.lineTo(-this.width / 2, -this.height / 2);
            ctx.lineTo(-this.width / 2, this.height / 2);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
    }

    isOffScreen(canvasWidth, canvasHeight) {
        return this.x < -100 || this.x > canvasWidth + 100 ||
               this.y < -100 || this.y > canvasHeight + 100;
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

