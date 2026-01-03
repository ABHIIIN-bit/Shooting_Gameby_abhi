// Parallax scrolling background

class Background {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.stars = [];
        this.nebulaColors = [
            { r: 100, g: 0, b: 150 },
            { r: 0, g: 100, b: 200 },
            { r: 150, g: 0, b: 100 }
        ];
        
        this.generateStars();
    }

    generateStars() {
        this.stars = [];
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * this.canvasWidth,
                y: Math.random() * this.canvasHeight,
                size: Math.random() * 2 + 0.5,
                speed: Math.random() * 50 + 20,
                brightness: Math.random()
            });
        }
    }

    update(deltaTime, scrollSpeed = 100) {
        this.stars.forEach(star => {
            star.y += star.speed * deltaTime;
            if (star.y > this.canvasHeight) {
                star.y = -10;
                star.x = Math.random() * this.canvasWidth;
            }
        });
    }

    draw(ctx) {
        // Draw nebula gradient background
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvasHeight);
        gradient.addColorStop(0, 'rgba(10, 0, 30, 1)');
        gradient.addColorStop(0.5, 'rgba(20, 0, 50, 1)');
        gradient.addColorStop(1, 'rgba(0, 0, 20, 1)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        // Draw nebula clouds
        this.drawNebula(ctx);
        
        // Draw stars
        ctx.fillStyle = '#ffffff';
        this.stars.forEach(star => {
            ctx.globalAlpha = star.brightness;
            ctx.shadowBlur = 3;
            ctx.shadowColor = '#ffffff';
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }

    drawNebula(ctx) {
        // Draw colorful nebula clouds
        const time = Date.now() * 0.0001;
        
        for (let i = 0; i < 3; i++) {
            const color = this.nebulaColors[i];
            const x = (Math.sin(time + i) * 0.3 + 0.5) * this.canvasWidth;
            const y = (Math.cos(time * 0.7 + i) * 0.3 + 0.5) * this.canvasHeight;
            
            const gradient = ctx.createRadialGradient(x, y, 0, x, y, 300);
            gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.3)`);
            gradient.addColorStop(1, 'transparent');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(x, y, 300, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    resize(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.generateStars();
    }
}

