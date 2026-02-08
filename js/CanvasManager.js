export default class CanvasManager {
    constructor(container) {
        this.container = container;
        this.width = 800;
        this.height = 600;

        // Warstwy
        this.bgLayer = this.createCanvas('bg-layer');
        this.drawingLayer = this.createCanvas('drawing-layer');
        this.outlineLayer = this.createCanvas('outline-layer');

        this.ctxBg = this.bgLayer.getContext('2d');
        this.ctxDrawing = this.drawingLayer.getContext('2d');
        this.ctxOutline = this.outlineLayer.getContext('2d');

        // Inicjalizacja
        this.resize();
        this.initEvents();
        this.clearCanvas(); // Ustawia białe tło
        this.clearCanvas(); // Ustawia białe tło
    }

    drawTemplate(templateData) {
        const ctx = this.ctxOutline;
        ctx.clearRect(0, 0, this.width, this.height);

        ctx.strokeStyle = 'black';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.fillStyle = 'black'; // Domyślny fill

        templateData.forEach(shape => {
            ctx.beginPath();

            if (shape.type === 'arc' || shape.type === 'fillArc') {
                ctx.arc(shape.x, shape.y, shape.r, shape.start || 0, shape.end || Math.PI * 2);
            } else if (shape.type === 'path' || shape.type === 'fillPath' || shape.type === 'line') {
                ctx.moveTo(shape.points[0][0], shape.points[0][1]);
                for (let i = 1; i < shape.points.length; i++) {
                    ctx.lineTo(shape.points[i][0], shape.points[i][1]);
                }
                if (shape.type.includes('fill')) ctx.closePath();
            }

            if (shape.type.includes('fill')) {
                const oldFill = ctx.fillStyle;
                if (shape.color) ctx.fillStyle = shape.color;
                ctx.fill();
                ctx.fillStyle = oldFill; // reset
            } else {
                ctx.stroke();
            }
        });
    }

    createCanvas(id) {
        const canvas = document.createElement('canvas');
        canvas.id = id;
        canvas.width = this.width;
        canvas.height = this.height;
        this.container.appendChild(canvas);
        return canvas;
    }

    resize() {
        // Tu można dodać logikę responsywności
        // Na razie stały rozmiar
    }

    clearCanvas() {
        this.ctxDrawing.clearRect(0, 0, this.width, this.height);

        // Reset tła na białe
        this.ctxBg.fillStyle = '#FFFFFF';
        this.ctxBg.fillRect(0, 0, this.width, this.height);
    }

    // Metoda do ustawiania aktywnego narzędzia (callbacki)
    setToolCallbacks(onDown, onMove, onUp) {
        this.onDown = onDown;
        this.onMove = onMove;
        this.onUp = onUp;
    }

    initEvents() {
        // Nasłuchujemy na najwyższej warstwie (outline)
        const canvas = this.outlineLayer;

        const getPos = (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;

            let x, y;
            if (e.touches) {
                x = (e.touches[0].clientX - rect.left) * scaleX;
                y = (e.touches[0].clientY - rect.top) * scaleY;
            } else {
                x = (e.clientX - rect.left) * scaleX;
                y = (e.clientY - rect.top) * scaleY;
            }
            return { x, y };
        };

        const start = (e) => {
            e.preventDefault();
            const pos = getPos(e);
            if (this.onDown) this.onDown(pos.x, pos.y);
        };

        const move = (e) => {
            e.preventDefault();
            const pos = getPos(e);
            if (this.onMove) this.onMove(pos.x, pos.y);
        };

        const end = (e) => {
            e.preventDefault();
            if (this.onUp) this.onUp();
        };

        canvas.addEventListener('mousedown', start);
        canvas.addEventListener('mousemove', move);
        canvas.addEventListener('mouseup', end);
        canvas.addEventListener('mouseout', end);

        canvas.addEventListener('touchstart', start);
        canvas.addEventListener('touchmove', move);
        canvas.addEventListener('touchend', end);
    }
}
