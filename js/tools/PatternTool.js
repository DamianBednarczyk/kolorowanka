import Tool from './Tool.js';

export default class PatternTool extends Tool {
    constructor(canvasManager) {
        super(canvasManager);
        this.pattern = 'dots'; // domyślny wzór
    }

    setPattern(patternName) {
        this.pattern = patternName;
    }

    onDown(x, y) {
        this.isDrawing = true;
        this.drawPattern(x, y);
    }

    onMove(x, y) {
        if (!this.isDrawing) return;
        this.drawPattern(x, y);
    }

    onUp() {
        this.isDrawing = false;
    }

    drawPattern(x, y) {
        const ctx = this.ctx;
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.color;

        const size = this.size;

        if (this.pattern === 'dots') {
            ctx.beginPath();
            ctx.arc(x, y, size / 2, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.pattern === 'lines') {
            ctx.beginPath();
            ctx.moveTo(x - size, y - size);
            ctx.lineTo(x + size, y + size);
            ctx.lineWidth = size / 5;
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(x + size, y - size);
            ctx.lineTo(x - size, y + size);
            ctx.stroke();
        } else {
            // Domyślnie kwadraty
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
    }
}
