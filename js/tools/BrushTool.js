import Tool from './Tool.js';

export default class BrushTool extends Tool {
    constructor(canvasManager) {
        super(canvasManager);
    }

    onDown(x, y) {
        this.isDrawing = true;
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = this.size;
    }

    onMove(x, y) {
        if (!this.isDrawing) return;
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    }

    onUp() {
        if (this.isDrawing) {
            this.ctx.closePath();
            this.isDrawing = false;
        }
    }
}
