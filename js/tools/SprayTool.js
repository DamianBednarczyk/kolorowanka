import Tool from './Tool.js';

export default class SprayTool extends Tool {
    constructor(canvasManager) {
        super(canvasManager);
        this.intervalId = null;
    }

    onDown(x, y) {
        this.isDrawing = true;
        this.spray(x, y);
        this.startSpraying(x, y);
    }

    onMove(x, y) {
        if (!this.isDrawing) return;
        // Aktualizujemy pozycję dla interwału
        this.currentX = x;
        this.currentY = y;
        this.spray(x, y);
    }

    onUp() {
        this.isDrawing = false;
        this.stopSpraying();
    }

    startSpraying(x, y) {
        this.currentX = x;
        this.currentY = y;
        if (this.intervalId) clearInterval(this.intervalId);
        this.intervalId = setInterval(() => {
            this.spray(this.currentX, this.currentY);
        }, 50);
    }

    stopSpraying() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    spray(cx, cy) {
        const density = this.size * 2; // Ilość kropek zależna od rozmiaru
        const radius = this.size;

        this.ctx.fillStyle = this.color;

        for (let i = 0; i < density; i++) {
            // Losowa pozycja w kole
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * radius;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;

            this.ctx.fillRect(x, y, 1, 1);
        }
    }
}
