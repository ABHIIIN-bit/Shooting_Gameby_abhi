// Utility functions for the game

class Utils {
    // Vector math utilities
    static distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    }

    static angle(x1, y1, x2, y2) {
        return Math.atan2(y2 - y1, x2 - x1);
    }

    static normalize(x, y) {
        const length = Math.sqrt(x * x + y * y);
        if (length === 0) return { x: 0, y: 0 };
        return { x: x / length, y: y / length };
    }

    static lerp(start, end, t) {
        return start + (end - start) * t;
    }

    static clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    static random(min, max) {
        return Math.random() * (max - min) + min;
    }

    static randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // Color utilities
    static hslToRgb(h, s, l) {
        h /= 360;
        s /= 100;
        l /= 100;
        let r, g, b;
        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }
        return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
    }

    // Screen shake utility
    static createShake() {
        return {
            intensity: 0,
            duration: 0,
            offsetX: 0,
            offsetY: 0
        };
    }

    static updateShake(shake, deltaTime) {
        if (shake.duration > 0) {
            shake.duration -= deltaTime;
            shake.intensity *= 0.95;
            shake.offsetX = (Math.random() - 0.5) * shake.intensity;
            shake.offsetY = (Math.random() - 0.5) * shake.intensity;
        } else {
            shake.intensity = 0;
            shake.offsetX = 0;
            shake.offsetY = 0;
        }
    }

    static addShake(shake, intensity, duration) {
        shake.intensity = Math.max(shake.intensity, intensity);
        shake.duration = Math.max(shake.duration, duration);
    }

    // Haptic feedback (if available)
    static vibrate(pattern) {
        if (navigator.vibrate) {
            navigator.vibrate(pattern);
        }
    }

    // Asset preloader
    static preloadAssets(assets, callback) {
        let loaded = 0;
        const total = assets.length;

        if (total === 0) {
            callback();
            return;
        }

        assets.forEach(asset => {
            if (asset.type === 'image') {
                const img = new Image();
                img.onload = () => {
                    loaded++;
                    if (loaded === total) callback();
                };
                img.onerror = () => {
                    loaded++;
                    if (loaded === total) callback();
                };
                img.src = asset.src;
            } else if (asset.type === 'audio') {
                const audio = new Audio();
                audio.oncanplaythrough = () => {
                    loaded++;
                    if (loaded === total) callback();
                };
                audio.onerror = () => {
                    loaded++;
                    if (loaded === total) callback();
                };
                audio.src = asset.src;
            }
        });
    }
}

