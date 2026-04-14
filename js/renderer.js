class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        // Avoid blurring, give it a pixel-art crispness
        this.ctx.imageSmoothingEnabled = false; 
        
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        // Adjust ground height for 400px tall canvas
        this.groundY = this.height - 40; 
        this.scaleX = 1;
        this.scaleY = 1;
        this.originX = 50; 
        this.animationId = null;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.drawBackground();
    }

    drawBackground() {
        // 16-bit Arcade Sky (Gradient)
        const grad = this.ctx.createLinearGradient(0, 0, 0, this.groundY);
        grad.addColorStop(0, '#1e1b4b'); // Deep space purple
        grad.addColorStop(1, '#312e81'); // Indigo horizon
        this.ctx.fillStyle = grad;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Retro Stars
        this.ctx.fillStyle = '#fde047';
        const starCoords = [
            [80, 50], [300, 80], [600, 40], [750, 90], 
            [200, 150], [500, 120], [680, 160], [40, 180]
        ];
        for(let pos of starCoords) {
            this.ctx.fillRect(pos[0], pos[1], 3, 3);
        }

        // Parallax Mountains
        this.ctx.fillStyle = '#1e293b'; 
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.groundY);
        this.ctx.lineTo(80, this.groundY - 120);
        this.ctx.lineTo(200, this.groundY - 40);
        this.ctx.lineTo(350, this.groundY - 180);
        this.ctx.lineTo(500, this.groundY - 60);
        this.ctx.lineTo(650, this.groundY - 200);
        this.ctx.lineTo(800, this.groundY - 90);
        this.ctx.lineTo(800, this.groundY);
        this.ctx.fill();

        // 16-bit Ground (top grass edge)
        this.ctx.fillStyle = '#166534';
        this.ctx.fillRect(0, this.groundY, this.width, 10);
        
        // Ground body (dirt)
        this.ctx.fillStyle = '#451a03';
        this.ctx.fillRect(0, this.groundY + 10, this.width, this.height - this.groundY - 10);
        
        // Pixel dirt details
        this.ctx.fillStyle = '#78350f';
        for(let i = 0; i < this.width; i+=40) {
            this.ctx.fillRect(i, this.groundY + 18, 12, 6);
            this.ctx.fillRect(i+20, this.groundY + 30, 12, 6);
        }
    }

    drawCatapult(angleDegrees) {
        // Scale proportionally but clamp size so it doesn't disappear
        let boxWidth = Math.max(35, 6 * this.scaleX);
        let boxHeight = Math.max(12, 2 * this.scaleY);
        let armLength = Math.max(45, 7 * this.scaleX);
        
        this.ctx.save();
        this.ctx.translate(this.originX, this.groundY);
        
        // Catapult Base (Wood)
        this.ctx.fillStyle = '#8B4513';
        this.ctx.fillRect(-boxWidth/2, -boxHeight, boxWidth, boxHeight);
        // Base highlight (pixel shading)
        this.ctx.fillStyle = '#A0522D';
        this.ctx.fillRect(-boxWidth/2, -boxHeight, boxWidth, 3);
        
        // Wheels
        this.ctx.fillStyle = '#1f2937';
        this.ctx.beginPath();
        this.ctx.arc(-boxWidth/3, 0, boxHeight * 0.6, 0, Math.PI * 2);
        this.ctx.arc(boxWidth/3, 0, boxHeight * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#9ca3af'; // Wheel center
        this.ctx.beginPath();
        this.ctx.arc(-boxWidth/3, 0, boxHeight * 0.2, 0, Math.PI * 2);
        this.ctx.arc(boxWidth/3, 0, boxHeight * 0.2, 0, Math.PI * 2);
        this.ctx.fill();

        // Throwing Arm
        this.ctx.rotate(Physics.toRadians(-angleDegrees));
        this.ctx.strokeStyle = '#CD853F';
        this.ctx.lineWidth = Math.max(4, 0.8 * this.scaleY);
        this.ctx.lineCap = 'butt';
        this.ctx.beginPath();
        this.ctx.moveTo(0, 0);
        this.ctx.lineTo(armLength, 0);
        this.ctx.stroke();
        
        // Spoon/Basket
        this.ctx.fillStyle = '#475569';
        let scoopSize = Math.max(8, 1.5 * this.scaleX);
        this.ctx.beginPath();
        this.ctx.arc(armLength, -scoopSize/2, scoopSize, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.restore();
    }

    drawTargetCastle(xRange) {
        // Castle dimensions
        let tW = Math.max(40, 10 * this.scaleX);
        let tH = Math.max(60, 15 * this.scaleY);
        let bW = tW / 4; // Battlement width
        
        let pxTargetX = this.originX + (xRange * this.scaleX);
        if (pxTargetX > this.width - tW/2) pxTargetX = this.width - tW/2; 

        this.ctx.save();
        this.ctx.translate(pxTargetX, this.groundY);
        
        // Main tower block (Stone)
        this.ctx.fillStyle = '#64748b'; 
        this.ctx.fillRect(-tW/2, -tH, tW, tH);
        
        // Left highlight / shading
        this.ctx.fillStyle = '#94a3b8';
        this.ctx.fillRect(-tW/2, -tH, tW*0.15, tH);
        
        // Bricks pattern
        this.ctx.fillStyle = '#475569';
        for (let y = -tH + 10; y < 0; y += 15) {
            this.ctx.fillRect(-tW/2.5, y, tW/3, 2);
            this.ctx.fillRect(tW/6, y + 7, tW/3, 2);
        }
        
        // Top Battlements
        this.ctx.fillStyle = '#64748b';
        this.ctx.fillRect(-tW/2, -tH - bW, bW, bW);
        this.ctx.fillRect(-tW/4 + bW/2, -tH - bW, bW, bW);
        this.ctx.fillRect(tW/2 - bW, -tH - bW, bW, bW);
        this.ctx.fillStyle = '#94a3b8';
        this.ctx.fillRect(-tW/2, -tH - bW, bW*0.3, bW);
        this.ctx.fillRect(-tW/4 + bW/2, -tH - bW, bW*0.3, bW);
        this.ctx.fillRect(tW/2 - bW, -tH - bW, bW*0.3, bW);
        
        // Gate / Door
        this.ctx.fillStyle = '#0f172a';
        let doorW = tW * 0.4;
        let doorH = tH * 0.35;
        this.ctx.beginPath();
        this.ctx.arc(0, -doorH, doorW/2, Math.PI, 0);
        this.ctx.fill();
        this.ctx.fillRect(-doorW/2, -doorH, doorW, doorH);

        this.ctx.restore();
    }

    drawTrajectory(v0, angle, g, tMax) {
        this.ctx.save();
        this.ctx.beginPath();
        // Bright arcade yellow for contrast
        this.ctx.strokeStyle = 'rgba(250, 204, 21, 0.8)'; 
        this.ctx.lineWidth = 2.5;
        this.ctx.setLineDash([8, 6]); // Arcade dashed pattern
        
        const step = tMax / 50;
        for (let t = 0; t <= tMax; t += step) {
            const pos = Physics.getPositionAtTime(v0, angle, g, t);
            const pxX = this.originX + (pos.x * this.scaleX);
            const pxY = this.groundY - (pos.y * this.scaleY);
            if (t === 0) this.ctx.moveTo(pxX, pxY);
            else this.ctx.lineTo(pxX, pxY);
        }
        this.ctx.stroke();
        this.ctx.restore();
    }

    drawProjectile(pxX, pxY) {
        this.ctx.save();
        // Inner core
        this.ctx.fillStyle = '#ffffff';
        // Outer glow
        this.ctx.strokeStyle = '#38bdf8';
        this.ctx.lineWidth = 3;
        
        this.ctx.beginPath();
        this.ctx.arc(pxX, pxY, 6, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.restore();
    }

    renderStatic(v0, angle, g, xMax, yMax, tMax, targetDistance = null) {
        this.clear();
        
        let requiredX = targetDistance !== null ? Math.max(xMax || 1, targetDistance) : (xMax || 1);
        // Include some padding
        this.scaleX = (this.width - this.originX - 60) / requiredX;
        this.scaleY = (this.groundY - 60) / (yMax || 1);
        
        this.scaleX = Math.min(this.scaleX, 20);
        this.scaleY = Math.min(this.scaleY, 20);
        this.scaleX = Math.max(this.scaleX, 0.5);
        this.scaleY = Math.max(this.scaleY, 0.5);

        this.drawCatapult(angle);
        this.drawTargetCastle(targetDistance !== null ? targetDistance : xMax);
    }
    
    animateLaunch(v0, angle, g, xMax, yMax, tMax, targetDistance, onComplete) {
        if (this.animationId) cancelAnimationFrame(this.animationId);
        
        this.renderStatic(v0, angle, g, xMax, yMax, tMax, targetDistance);
        this.drawTrajectory(v0, angle, g, tMax);
        
        let startTime = null;
        // Faster animation for Arcade feel
        const animDurationMs = Math.min(1500, tMax * 1000); 
        const timeScale = tMax / (animDurationMs / 1000);

        const animate = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const elapsedMs = timestamp - startTime;
            const simTime = (elapsedMs / 1000) * timeScale;
            
            this.clear();
            this.drawCatapult(angle);
            this.drawTargetCastle(targetDistance !== null ? targetDistance : xMax);
            this.drawTrajectory(v0, angle, g, tMax);

            if (simTime >= tMax) {
                const finalPos = Physics.getPositionAtTime(v0, angle, g, tMax);
                const pxX = this.originX + (finalPos.x * this.scaleX);
                const pxY = this.groundY - (finalPos.y * this.scaleY);
                this.drawProjectile(pxX, pxY);
                if (onComplete) onComplete();
                return;
            }

            const pos = Physics.getPositionAtTime(v0, angle, g, simTime);
            const pxX = this.originX + (pos.x * this.scaleX);
            const pxY = this.groundY - (pos.y * this.scaleY);
            
            this.drawProjectile(pxX, pxY);
            this.animationId = requestAnimationFrame(animate);
        };

        this.animationId = requestAnimationFrame(animate);
    }
}
