// Power-up items

class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.width = 30;
        this.height = 30;
        this.speed = 50;
        this.life = 10; // Disappears after 10 seconds
        this.age = 0;
        this.rotation = 0;
        this.rotationSpeed = 2;
        
        this.colors = {
            rapidFire: '#ffff00',
            shield: '#00ffff',
            laser: '#ff00ff',
            health: '#00ff00'
        };
    }

    update(deltaTime) {
        this.y += this.speed * deltaTime;
        this.rotation += this.rotationSpeed * deltaTime;
        this.age += deltaTime;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        const color = this.colors[this.type] || '#ffffff';
        
        // Draw glow
        ctx.fillStyle = color;
        ctx.shadowBlur = 20;
        ctx.shadowColor = color;
        
        // Draw power-up shape
        if (this.type === 'rapidFire') {
            // Lightning bolt
            ctx.beginPath();
            ctx.moveTo(0, -this.height / 2);
            ctx.lineTo(-this.width / 4, 0);
            ctx.lineTo(0, this.height / 4);
            ctx.lineTo(this.width / 4, 0);
            ctx.lineTo(0, this.height / 2);
            ctx.lineTo(-this.width / 4, this.height / 4);
            ctx.lineTo(0, 0);
            ctx.lineTo(this.width / 4, -this.height / 4);
            ctx.closePath();
            ctx.fill();
        } else if (this.type === 'shield') {
            // Shield shape
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000000';
            ctx.beginPath();
            ctx.arc(0, 0, this.width / 3, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'laser') {
            // Laser icon
            ctx.fillRect(-this.width / 2, -this.height / 6, this.width, this.height / 3);
            ctx.fillRect(-this.width / 6, -this.height / 2, this.width / 3, this.height);
        } else if (this.type === 'health') {
            // Health icon
            ctx.beginPath();
            ctx.moveTo(0, -this.height / 2);
            ctx.lineTo(-this.width / 3, -this.height / 6);
            ctx.lineTo(-this.width / 3, this.height / 6);
            ctx.lineTo(0, this.height / 2);
            ctx.lineTo(this.width / 3, this.height / 6);
            ctx.lineTo(this.width / 3, -this.height / 6);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
        
        // Draw pulsing glow
        const pulse = Math.sin(this.age * 5) * 0.3 + 0.7;
        ctx.globalAlpha = pulse;
        ctx.fillStyle = color;
        ctx.shadowBlur = 30;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2 + 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    isExpired() {
        return this.age >= this.life;
    }

    isOffScreen(canvasHeight) {
        return this.y > canvasHeight + 50;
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

