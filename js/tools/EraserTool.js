import BrushTool from './BrushTool.js';

export default class EraserTool extends BrushTool {
    constructor(canvasManager) {
        super(canvasManager);
    }

    onDown(x, y) {
        this.ctx.globalCompositeOperation = 'destination-out';
        super.onDown(x, y);
    }

    onUp() {
        super.onUp();
        this.ctx.globalCompositeOperation = 'source-over';
    }
}
