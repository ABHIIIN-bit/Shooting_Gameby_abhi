// Bullet class for player and enemy projectiles

class Bullet {
    constructor(x, y, vx, vy, damage = 10, color = '#00ffff', owner = 'player', size = 5) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.color = color;
        this.owner = owner;
        this.size = size;
        this.life = 5; // Max lifetime in seconds
        this.age = 0;
    }

    update(deltaTime) {
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.age += deltaTime;
    }

    draw(ctx) {
        ctx.save();
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 15;
        ctx.shadowColor = this.color;
        
        if (this.owner === 'player' && this.damage > 20) {
            // Laser bullet
            ctx.fillRect(this.x - this.size, this.y - this.size * 2, this.size * 2, this.size * 4);
        } else {
            // Regular bullet
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }

    isOffScreen(canvasWidth, canvasHeight) {
        return this.x < -50 || this.x > canvasWidth + 50 ||
               this.y < -50 || this.y > canvasHeight + 50;
    }

    isExpired() {
        return this.age >= this.life;
    }

    getBounds() {
        return {
            x: this.x - this.size,
            y: this.y - this.size,
            width: this.size * 2,
            height: this.size * 2
        };
    }
}

