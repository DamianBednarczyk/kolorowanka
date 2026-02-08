export default class Tool {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.ctx = canvasManager.ctxDrawing; // Domyślnie rysujemy po warstwie drawing
        this.isDrawing = false;
        this.color = '#000000';
        this.size = 10;
    }

    activate() {
        // Podpinamy zdarzenia z CanvasManager do tego narzędzia
        this.canvasManager.setToolCallbacks(
            this.onDown.bind(this),
            this.onMove.bind(this),
            this.onUp.bind(this)
        );
    }

    deactivate() {
        this.canvasManager.setToolCallbacks(null, null, null);
    }

    setColor(color) {
        this.color = color;
    }

    setSize(size) {
        this.size = size;
    }

    // Do nadpisania
    onDown(x, y) { }
    onMove(x, y) { }
    onUp() { }
}
