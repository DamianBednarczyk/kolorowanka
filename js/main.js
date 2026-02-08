/**
 * BUNDLE: Kolorowanka dla Dzieci v2.1 (Fix: btoa unicode extension)
 */

// --- Base Tool ---
class Tool {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.ctx = canvasManager.ctxDrawing;
        this.isDrawing = false;
        this.color = '#000000';
        this.size = 10;
    }

    activate() {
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

    onDown(x, y) { }
    onMove(x, y) { }
    onUp() { }
}

// --- Tools ---

class BrushTool extends Tool {
    constructor(canvasManager) {
        super(canvasManager);
        this.lastX = 0;
        this.lastY = 0;
    }

    onDown(x, y) {
        this.isDrawing = true;
        this.lastX = x;
        this.lastY = y;
        this.ctx.beginPath();
        this.ctx.moveTo(x, y);
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.strokeStyle = this.color;
        this.ctx.lineWidth = this.size;

        // Dot
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    }

    onMove(x, y) {
        if (!this.isDrawing) return;
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
        this.lastX = x;
        this.lastY = y;
    }

    onUp() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.canvasManager.saveState();
        }
    }
}

class EraserTool extends BrushTool {
    constructor(canvasManager) {
        super(canvasManager);
    }

    onDown(x, y) {
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'destination-out';
        super.onDown(x, y);
    }

    onMove(x, y) {
        if (!this.isDrawing) return;
        super.onMove(x, y);
    }

    onUp() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.ctx.restore();
            this.canvasManager.saveState();
        }
    }
}

class SprayTool extends Tool {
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
        this.currentX = x;
        this.currentY = y;
        this.spray(x, y);
    }

    onUp() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.stopSpraying();
            this.canvasManager.saveState();
        }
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
        const density = this.size * 2;
        const radius = this.size;
        this.ctx.fillStyle = this.color;
        for (let i = 0; i < density; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * radius;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;
            this.ctx.fillRect(x, y, 1, 1);
        }
    }
}

class BucketTool extends Tool {
    constructor(canvasManager) {
        super(canvasManager);
    }

    onDown(x, y) {
        const width = this.canvasManager.width;
        const height = this.canvasManager.height;
        const imageDataDraw = this.ctx.getImageData(0, 0, width, height);
        const imageDataOutline = this.canvasManager.ctxOutline.getImageData(0, 0, width, height);

        const pixelPos = (Math.floor(y) * width + Math.floor(x)) * 4;
        const startR = imageDataDraw.data[pixelPos];
        const startG = imageDataDraw.data[pixelPos + 1];
        const startB = imageDataDraw.data[pixelPos + 2];
        const startA = imageDataDraw.data[pixelPos + 3];

        const fillColor = this.hexToRgb(this.color);

        // Jeśli klikamy w ten sam kolor, nic nie rób
        if (startR === fillColor.r && startG === fillColor.g && startB === fillColor.b && startA === 255) {
            return;
        }

        this.floodFill(imageDataDraw, imageDataOutline, Math.floor(x), Math.floor(y), fillColor, startR, startG, startB, startA, width, height);
        this.ctx.putImageData(imageDataDraw, 0, 0);
        this.canvasManager.saveState();
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 0, g: 0, b: 0 };
    }

    floodFill(dataDraw, dataOutline, startX, startY, fillColor, startR, startG, startB, startA, width, height) {
        // Implementacja Scanline Flood Fill - szybsza i bezpieczniejsza dla stosu
        const pixelStack = [[startX, startY]];
        const pixelData = dataDraw.data;
        const outlineData = dataOutline.data;

        const matchStartColor = (pos) => {
            const r = pixelData[pos];
            const g = pixelData[pos + 1];
            const b = pixelData[pos + 2];
            const a = pixelData[pos + 3];
            // Tolerancja
            return (Math.abs(r - startR) < 30 && Math.abs(g - startG) < 30 &&
                Math.abs(b - startB) < 30 && Math.abs(a - startA) < 30);
        }

        const isOutline = (pos) => outlineData[pos + 3] > 100;

        // Kolor do wpisania
        const R = fillColor.r, G = fillColor.g, B = fillColor.b;

        while (pixelStack.length) {
            const newPos = pixelStack.pop();
            let x = newPos[0];
            let y = newPos[1];

            let pixelPos = (y * width + x) * 4;

            // Idź w górę (y), dopóki pasuje - to by było dla vertical scanline, my robimy horizontal
            // Wersja Horizontal Scanline:
            // 1. Weź punkt. Idź w lewo ile się da.
            // 2. Idź w prawo ile się da.
            // 3. Wypełnij linię.
            // 4. Skanuj linię powyżej i poniżej szukając nowych punktów startowych.

            let startY_pos = y * width * 4;

            // Jeśli już wypełniony lub outline - skip
            if (!matchStartColor(pixelPos) || isOutline(pixelPos)) continue;

            // Szukaj lewej krawędzi
            let leftX = x;
            while (leftX > 0) {
                const nextPos = startY_pos + (leftX - 1) * 4;
                if (matchStartColor(nextPos) && !isOutline(nextPos)) {
                    leftX--;
                } else {
                    break;
                }
            }

            // Szukaj prawej krawędzi
            let rightX = x;
            while (rightX < width - 1) {
                const nextPos = startY_pos + (rightX + 1) * 4;
                if (matchStartColor(nextPos) && !isOutline(nextPos)) {
                    rightX++;
                } else {
                    break;
                }
            }

            // Wypełnij linię i szukaj nowych seedów góra/dół
            for (let i = leftX; i <= rightX; i++) {
                const pos = startY_pos + i * 4;
                pixelData[pos] = R;
                pixelData[pos + 1] = G;
                pixelData[pos + 2] = B;
                pixelData[pos + 3] = 255;
            }

            // Skanuj linię POWYŻEJ
            if (y > 0) {
                let prevMatch = false;
                const rowUp = (y - 1) * width * 4;
                for (let i = leftX; i <= rightX; i++) {
                    const upPos = rowUp + i * 4;
                    const match = matchStartColor(upPos) && !isOutline(upPos);

                    if (match && !prevMatch) {
                        pixelStack.push([i, y - 1]);
                        prevMatch = true;
                    } else if (!match && prevMatch) {
                        prevMatch = false;
                    }
                }
            }

            // Skanuj linię PONIŻEJ
            if (y < height - 1) {
                let prevMatch = false;
                const rowDown = (y + 1) * width * 4;
                for (let i = leftX; i <= rightX; i++) {
                    const downPos = rowDown + i * 4;
                    const match = matchStartColor(downPos) && !isOutline(downPos);

                    if (match && !prevMatch) {
                        pixelStack.push([i, y + 1]);
                        prevMatch = true;
                    } else if (!match && prevMatch) {
                        prevMatch = false;
                    }
                }
            }
        }
    }
}

class PatternTool extends Tool {
    constructor(canvasManager) {
        super(canvasManager);
        this.pattern = 'dots';
        this.lastX = 0;
        this.lastY = 0;
    }

    setPattern(patternName) {
        this.pattern = patternName;
    }

    onDown(x, y) {
        this.isDrawing = true;
        this.lastX = x;
        this.lastY = y;
        this.drawPattern(x, y);
    }

    onMove(x, y) {
        if (!this.isDrawing) return;
        const dist = Math.hypot(x - this.lastX, y - this.lastY);
        if (dist > this.size / 2) {
            this.drawPattern(x, y);
            this.lastX = x;
            this.lastY = y;
        }
    }

    onUp() {
        if (this.isDrawing) {
            this.isDrawing = false;
            this.canvasManager.saveState();
        }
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
            ctx.moveTo(x - size / 2, y - size / 2);
            ctx.lineTo(x + size / 2, y + size / 2);
            ctx.lineWidth = size / 5;
            ctx.stroke();
        } else if (this.pattern === 'square') {
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
        } else if (this.pattern === 'triangle') {
            ctx.beginPath();
            ctx.moveTo(x, y - size / 2);
            ctx.lineTo(x + size / 2, y + size / 2);
            ctx.lineTo(x - size / 2, y + size / 2);
            ctx.closePath();
            ctx.fill();
        }
    }
}

// --- Managers ---

class CanvasManager {
    constructor(container) {
        this.container = container;
        this.width = 1024;
        this.height = 768;

        this.bgLayer = this.createCanvas('bg-layer');
        this.drawingLayer = this.createCanvas('drawing-layer');
        this.outlineLayer = this.createCanvas('outline-layer');

        this.ctxBg = this.bgLayer.getContext('2d');
        this.ctxDrawing = this.drawingLayer.getContext('2d');
        this.ctxOutline = this.outlineLayer.getContext('2d');

        this.history = [];
        this.historyIndex = -1;
        this.maxHistory = 20;

        this.initEvents();
        this.clearCanvas();
    }

    createCanvas(id) {
        const canvas = document.createElement('canvas');
        canvas.id = id;
        canvas.width = this.width;
        canvas.height = this.height;
        this.container.appendChild(canvas);
        return canvas;
    }

    clearCanvas() {
        this.ctxDrawing.clearRect(0, 0, this.width, this.height);
        this.ctxBg.fillStyle = '#FFFFFF';
        this.ctxBg.fillRect(0, 0, this.width, this.height);

        this.history = [];
        this.historyIndex = -1;
        this.saveState();
    }

    saveState() {
        const state = this.ctxDrawing.getImageData(0, 0, this.width, this.height);
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        this.history.push(state);
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        } else {
            this.historyIndex++;
        }
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            const state = this.history[this.historyIndex];
            this.ctxDrawing.putImageData(state, 0, 0);
        }
    }

    drawSvgImage(img) {
        const ctx = this.ctxOutline;
        ctx.clearRect(0, 0, this.width, this.height);
        const scale = Math.min(this.width / img.width, this.height / img.height) * 0.9;
        const w = img.width * scale;
        const h = img.height * scale;
        const x = (this.width - w) / 2;
        const y = (this.height - h) / 2;
        ctx.drawImage(img, x, y, w, h);
    }

    drawTemplate(templateData) {
        // Fallback dla legacy code
        this.ctxOutline.clearRect(0, 0, this.width, this.height);
    }

    setToolCallbacks(onDown, onMove, onUp) {
        this.onDown = onDown;
        this.onMove = onMove;
        this.onUp = onUp;
    }

    initEvents() {
        const canvas = this.outlineLayer;
        const getPos = (e) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            let x, y;
            if (e.touches && e.touches[0]) {
                x = (e.touches[0].clientX - rect.left) * scaleX;
                y = (e.touches[0].clientY - rect.top) * scaleY;
            } else {
                x = (e.clientX - rect.left) * scaleX;
                y = (e.clientY - rect.top) * scaleY;
            }
            return { x, y };
        };

        const start = (e) => { e.preventDefault(); const pos = getPos(e); if (this.onDown) this.onDown(pos.x, pos.y); };
        const move = (e) => { e.preventDefault(); const pos = getPos(e); if (this.onMove) this.onMove(pos.x, pos.y); };
        const end = (e) => { e.preventDefault(); if (this.onUp) this.onUp(); };

        canvas.addEventListener('mousedown', start);
        canvas.addEventListener('mousemove', move);
        canvas.addEventListener('mouseup', end);
        canvas.addEventListener('mouseout', end);
        canvas.addEventListener('touchstart', start, { passive: false });
        canvas.addEventListener('touchmove', move, { passive: false });
        canvas.addEventListener('touchend', end);
    }

    saveImage() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.width;
        tempCanvas.height = this.height;
        const tCtx = tempCanvas.getContext('2d');

        tCtx.fillStyle = '#ffffff';
        tCtx.fillRect(0, 0, this.width, this.height);

        tCtx.drawImage(this.bgLayer, 0, 0);
        tCtx.drawImage(this.drawingLayer, 0, 0);
        tCtx.drawImage(this.outlineLayer, 0, 0);

        const link = document.createElement('a');
        link.download = `kolorowanka-${Date.now()}.png`;
        link.href = tempCanvas.toDataURL('image/png');
        link.click();
    }
}

// --- Template Manager (Wektorowy) ---

class TemplateManager {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.templates = [
            { id: 'cat', name: 'Kot', icon: '🐱' },
            { id: 'dog', name: 'Pies', icon: '🐶' },
            { id: 'dino', name: 'Dinozaur', icon: '🦖' },
            { id: 'fish', name: 'Rybka', icon: '🐟' },
            { id: 'bird', name: 'Ptak', icon: '🐦' },
            { id: 'lion', name: 'Lew', icon: '🦁' },
            { id: 'elephant', name: 'Słoń', icon: '🐘' },
            { id: 'turtle', name: 'Żółw', icon: '🐢' },
            { id: 'star', name: 'Gwiazda', icon: '⭐' },
            { id: 'flower', name: 'Kwiatek', icon: '🌸' },
            { id: 'car', name: 'Auto', icon: '🚗' },
            { id: 'rocket', name: 'Rakieta', icon: '🚀' },
            { id: 'house', name: 'Dom', icon: '🏠' },
            { id: 'tree', name: 'Drzewo', icon: '🌳' },
            { id: 'butterfly', name: 'Motyl', icon: '🦋' },
            { id: 'cake', name: 'Tort', icon: '🎂' },
            { id: 'sun', name: 'Słońce', icon: '☀️' },
            { id: 'moon', name: 'Księżyc', icon: '🌙' },
            { id: 'heart', name: 'Serce', icon: '❤️' },
            { id: 'robot', name: 'Robot', icon: '🤖' }
        ];
    }

    loadTemplate(id) {
        const ctx = this.canvasManager.ctxOutline;
        const w = this.canvasManager.width;
        const h = this.canvasManager.height;
        const cx = w / 2;
        const cy = h / 2;

        ctx.clearRect(0, 0, w, h);

        ctx.beginPath();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#2d3436';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        // Brak fillStyle - kontury muszą być puste

        // Helpery
        const drawCircle = (x, y, r) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI * 2); };
        const drawRect = (x, y, rw, rh) => { ctx.rect(x, y, rw, rh); };
        const drawLine = (x1, y1, x2, y2) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); };
        const drawEllipse = (x, y, rx, ry) => { ctx.moveTo(x + rx, y); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };

        switch (id) {
            case 'cat':
                drawCircle(cx, cy, 140); // Głowa
                // Uszy
                ctx.moveTo(cx - 100, cy - 80); ctx.lineTo(cx - 160, cy - 220); ctx.lineTo(cx - 40, cy - 120);
                ctx.moveTo(cx + 100, cy - 80); ctx.lineTo(cx + 160, cy - 220); ctx.lineTo(cx + 40, cy - 120);
                // Oczy
                drawCircle(cx - 50, cy - 30, 15);
                drawCircle(cx + 50, cy - 30, 15);
                // Nos
                ctx.moveTo(cx - 20, cy + 20); ctx.lineTo(cx + 20, cy + 20); ctx.lineTo(cx, cy + 40); ctx.closePath();
                // Wąsy
                drawLine(cx - 80, cy + 20, cx - 180, cy); drawLine(cx - 80, cy + 40, cx - 180, cy + 40);
                drawLine(cx + 80, cy + 20, cx + 180, cy); drawLine(cx + 80, cy + 40, cx + 180, cy + 40);
                break;

            case 'dog':
                // Głowa psa
                drawEllipse(cx, cy - 50, 140, 160);
                // Uszy klapnięte
                ctx.moveTo(cx - 100, cy - 150); ctx.bezierCurveTo(cx - 200, cy - 100, cx - 200, cy + 50, cx - 120, cy + 20);
                ctx.moveTo(cx + 100, cy - 150); ctx.bezierCurveTo(cx + 200, cy - 100, cx + 200, cy + 50, cx + 120, cy + 20);
                // Oczy
                drawCircle(cx - 50, cy - 60, 15); drawCircle(cx + 50, cy - 60, 15);
                // Nos
                drawEllipse(cx, cy + 40, 40, 30);
                // Pysk
                ctx.moveTo(cx, cy + 70); ctx.lineTo(cx, cy + 100);
                ctx.moveTo(cx, cy + 100); ctx.arc(cx - 30, cy + 90, 30, 0, Math.PI, false);
                ctx.moveTo(cx, cy + 100); ctx.arc(cx + 30, cy + 90, 30, 0, Math.PI, false);
                break;

            case 'sun':
                drawCircle(cx, cy, 100);
                for (let i = 0; i < 12; i++) {
                    const a = i * Math.PI / 6;
                    const c = Math.cos(a); const s = Math.sin(a);
                    drawLine(cx + c * 120, cy + s * 120, cx + c * 200, cy + s * 200);
                }
                // Uśmiech
                ctx.moveTo(cx - 50, cy + 20); ctx.quadraticCurveTo(cx, cy + 70, cx + 50, cy + 20);
                // Oczy
                drawCircle(cx - 30, cy - 30, 10); drawCircle(cx + 30, cy - 30, 10);
                break;

            case 'house':
                drawRect(cx - 250, cy, 500, 300); // Ściany
                ctx.moveTo(cx - 280, cy); ctx.lineTo(cx, cy - 250); ctx.lineTo(cx + 280, cy); // Dach
                ctx.closePath();
                drawRect(cx - 60, cy + 100, 120, 200); // Drzwi
                drawCircle(cx + 30, cy + 200, 5); // Klamka
                drawRect(cx - 200, cy + 50, 80, 80); // Okno L
                drawRect(cx + 120, cy + 50, 80, 80); // Okno P
                // Szyby
                drawLine(cx - 160, cy + 50, cx - 160, cy + 130); drawLine(cx - 200, cy + 90, cx - 120, cy + 90);
                drawLine(cx + 160, cy + 50, cx + 160, cy + 130); drawLine(cx + 120, cy + 90, cx + 200, cy + 90);
                // Komin
                drawRect(cx + 150, cy - 200, 60, 100);
                break;

            case 'tree':
                drawRect(cx - 40, cy + 100, 80, 250); // Pień
                // Korona - seria kółek
                drawCircle(cx, cy - 100, 120);
                drawCircle(cx - 100, cy + 20, 100);
                drawCircle(cx + 100, cy + 20, 100);
                drawCircle(cx - 60, cy - 80, 90);
                drawCircle(cx + 60, cy - 80, 90);
                // Owoce
                drawCircle(cx - 50, cy - 50, 15);
                drawCircle(cx + 80, cy + 50, 15);
                drawCircle(cx, cy + 80, 15);
                break;

            case 'car':
                // Nadwozie
                ctx.moveTo(cx - 300, cy + 100);
                ctx.lineTo(cx - 300, cy);
                ctx.lineTo(cx - 200, cy);
                ctx.lineTo(cx - 150, cy - 100); // Szyba przód
                ctx.lineTo(cx + 150, cy - 100); // Dach
                ctx.lineTo(cx + 220, cy); // Szyba tył
                ctx.lineTo(cx + 300, cy);
                ctx.lineTo(cx + 300, cy + 100);
                ctx.closePath();
                // Koła
                drawCircle(cx - 200, cy + 100, 60);
                drawCircle(cx + 200, cy + 100, 60);
                // Koła - felgi
                drawCircle(cx - 200, cy + 100, 30);
                drawCircle(cx + 200, cy + 100, 30);
                break;

            case 'robot':
                drawRect(cx - 120, cy - 280, 240, 200); // Głowa
                drawRect(cx - 180, cy - 60, 360, 300); // Tułów
                // Oczy
                drawCircle(cx - 60, cy - 200, 30);
                drawCircle(cx + 60, cy - 200, 30);
                // Antena
                drawLine(cx, cy - 280, cx, cy - 350);
                drawCircle(cx, cy - 360, 10);
                // Ręce (harmonijka)
                for (let i = 0; i < 5; i++) {
                    drawEllipse(cx - 220, cy + i * 40, 30, 15);
                    drawEllipse(cx + 220, cy + i * 40, 30, 15);
                }
                break;

            case 'flower':
                drawCircle(cx, cy, 60); // Środek
                // Płatki
                for (let i = 0; i < 8; i++) {
                    const a = i * Math.PI / 4;
                    const x = cx + Math.cos(a) * 120;
                    const y = cy + Math.sin(a) * 120;
                    drawCircle(x, y, 70);
                }
                // Łodyga i liść
                ctx.moveTo(cx, cy + 150); ctx.lineTo(cx, cy + 300); // Łodyga (tutaj zasłonięta przez płatki, ale ok)
                // Liść
                ctx.moveTo(cx, cy + 250);
                ctx.quadraticCurveTo(cx + 100, cy + 200, cx + 150, cy + 250);
                ctx.quadraticCurveTo(cx + 100, cy + 300, cx, cy + 250);
                break;

            case 'fish':
                // Ciało
                drawEllipse(cx, cy, 250, 150);
                // Ogon
                ctx.moveTo(cx - 220, cy); ctx.lineTo(cx - 350, cy - 100); ctx.lineTo(cx - 350, cy + 100); ctx.closePath();
                // Płetwy
                ctx.moveTo(cx, cy - 150); ctx.quadraticCurveTo(cx + 50, cy - 220, cx + 100, cy - 140);
                ctx.moveTo(cx, cy + 150); ctx.quadraticCurveTo(cx + 50, cy + 200, cx + 100, cy + 140);
                // Oko i uśmiech
                drawCircle(cx + 150, cy - 40, 20);
                ctx.moveTo(cx + 180, cy + 40); ctx.arc(cx + 150, cy + 40, 30, 0, 1, false);
                break;

            case 'star':
                // Gwiazda 5-ramienna
                const rOut = 250;
                const rIn = 100;
                for (let i = 0; i < 10; i++) {
                    const r = (i % 2 === 0) ? rOut : rIn;
                    const a = (i * 36 - 18) * Math.PI / 180; // Start od góry
                    const x = cx + Math.cos(a) * r;
                    const y = cy + Math.sin(a) * r;
                    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                }
                ctx.closePath();
                // Oczy gwiazdy
                drawCircle(cx - 50, cy, 20); drawCircle(cx + 50, cy, 20);
                ctx.moveTo(cx - 50, cy + 50); ctx.quadraticCurveTo(cx, cy + 100, cx + 50, cy + 50);
                break;

            case 'heart':
                // Serce
                ctx.moveTo(cx, cy + 250);
                ctx.bezierCurveTo(cx - 350, cy - 100, cx - 180, cy - 350, cx, cy - 150);
                ctx.bezierCurveTo(cx + 180, cy - 350, cx + 350, cy - 100, cx, cy + 250);
                break;

            case 'butterfly':
                drawEllipse(cx, cy, 30, 150); // Ciało
                // Skrzydła górne
                drawEllipse(cx - 120, cy - 100, 120, 100);
                drawEllipse(cx + 120, cy - 100, 120, 100);
                // Skrzydła dolne
                drawEllipse(cx - 100, cy + 100, 100, 80);
                drawEllipse(cx + 100, cy + 100, 100, 80);
                // Czułki
                ctx.moveTo(cx - 10, cy - 140); ctx.quadraticCurveTo(cx - 50, cy - 200, cx - 80, cy - 180);
                ctx.moveTo(cx + 10, cy - 140); ctx.quadraticCurveTo(cx + 50, cy - 200, cx + 80, cy - 180);
                break;

            case 'rocket':
                // Korpus
                ctx.moveTo(cx - 80, cy + 150); ctx.lineTo(cx - 80, cy - 150); // Lewy bok
                ctx.quadraticCurveTo(cx, cy - 300, cx + 80, cy - 150); // Nos
                ctx.lineTo(cx + 80, cy + 150); // Prawy bok
                ctx.closePath();
                // Skrzydła
                ctx.moveTo(cx - 80, cy + 100); ctx.lineTo(cx - 150, cy + 250); ctx.lineTo(cx - 80, cy + 200);
                ctx.moveTo(cx + 80, cy + 100); ctx.lineTo(cx + 150, cy + 250); ctx.lineTo(cx + 80, cy + 200);
                // Okno
                drawCircle(cx, cy - 50, 60);
                break;

            case 'dino':
                // T-Rex (prosty)
                ctx.moveTo(cx - 200, cy + 200); // Ogon start
                ctx.quadraticCurveTo(cx - 300, cy - 100, cx - 150, cy - 200); // Plecy
                ctx.lineTo(cx + 50, cy - 200); // Głowa góra
                ctx.lineTo(cx + 50, cy - 100); // Nos
                ctx.lineTo(cx - 50, cy - 100); // Szczęka dolna
                ctx.lineTo(cx - 50, cy); // Szyja
                ctx.quadraticCurveTo(cx, cy + 200, cx - 200, cy + 200); // Brzuch
                // Noga
                drawRect(cx - 100, cy + 150, 60, 100);
                // Ręka krótka
                ctx.moveTo(cx - 80, cy - 50); ctx.lineTo(cx, cy - 80);
                break;

            case 'lion':
                // Grzywa (duże słońce)
                for (let i = 0; i < 20; i++) {
                    const a = i * Math.PI / 10;
                    const c = Math.cos(a); const s = Math.sin(a);
                    ctx.moveTo(cx + c * 150, cy + s * 150); ctx.lineTo(cx + c * 220, cy + s * 220); // Włosy
                }
                drawCircle(cx, cy, 150); // Głowa
                // Twarz
                drawCircle(cx - 50, cy - 30, 15); drawCircle(cx + 50, cy - 30, 15);
                drawEllipse(cx, cy + 50, 60, 40); // Pysk
                drawCircle(cx, cy + 30, 20); // Nos
                break;

            case 'elephant':
                drawCircle(cx, cy, 160); // Głowa
                // Uszy (wielkie)
                ctx.moveTo(cx - 140, cy - 50); ctx.bezierCurveTo(cx - 350, cy - 150, cx - 350, cy + 150, cx - 120, cy + 100);
                ctx.moveTo(cx + 140, cy - 50); ctx.bezierCurveTo(cx + 350, cy - 150, cx + 350, cy + 150, cx + 120, cy + 100);
                // Trąba
                ctx.moveTo(cx - 40, cy + 80);
                ctx.bezierCurveTo(cx - 40, cy + 300, cx + 100, cy + 250, cx + 120, cy + 200);
                ctx.bezierCurveTo(cx + 80, cy + 250, cx + 20, cy + 280, cx + 40, cy + 80);
                // Oczy
                drawCircle(cx - 60, cy - 50, 15); drawCircle(cx + 60, cy - 50, 15);
                break;

            case 'turtle':
                drawEllipse(cx, cy, 200, 140); // Skorupa
                // Wzór na skorupie (hexagonish)
                drawRect(cx - 80, cy - 60, 160, 120);
                // Nogi
                drawEllipse(cx - 180, cy + 100, 50, 30); drawEllipse(cx - 180, cy - 100, 50, 30);
                drawEllipse(cx + 180, cy + 100, 50, 30); drawEllipse(cx + 180, cy - 100, 50, 30);
                // Głowa
                drawCircle(cx + 220, cy, 50);
                drawCircle(cx + 240, cy - 10, 5); // Oko
                break;

            case 'cake':
                // Warstwy
                drawRect(cx - 200, cy + 100, 400, 100);
                drawRect(cx - 150, cy, 300, 100);
                drawRect(cx - 100, cy - 100, 200, 100);
                // Świeczki
                drawRect(cx - 10, cy - 150, 20, 50);
                drawEllipse(cx, cy - 170, 10, 20); // Płomień
                break;

            case 'moon':
                // Księżyc rogal
                ctx.arc(cx, cy, 200, 0.8 * Math.PI, 1.7 * Math.PI);
                ctx.bezierCurveTo(cx + 50, cy - 100, cx + 50, cy + 100, cx, cy + 200);
                // Gwiazdka obok
                drawCircle(cx + 200, cy - 100, 30);
                break;

            case 'bird':
                // Ptaszek
                ctx.moveTo(cx - 150, cy + 50);
                ctx.quadraticCurveTo(cx - 50, cy - 100, cx + 100, cy - 50); // Grzbiet
                ctx.quadraticCurveTo(cx + 150, cy + 50, cx - 150, cy + 50); // Brzuch
                // Dziób
                ctx.moveTo(cx + 120, cy - 30); ctx.lineTo(cx + 160, cy - 20); ctx.lineTo(cx + 120, cy - 10);
                // Skrzydło
                ctx.moveTo(cx - 50, cy); ctx.quadraticCurveTo(cx, cy - 50, cx + 50, cy); ctx.quadraticCurveTo(cx, cy + 20, cx - 50, cy);
                break;

            default:
                drawCircle(cx, cy, 100);
                ctx.moveTo(cx - 50, cy - 50); ctx.lineTo(cx + 50, cy + 50);
                ctx.moveTo(cx + 50, cy - 50); ctx.lineTo(cx - 50, cy + 50);
                break;
        }

        ctx.stroke();
    }
}

// --- APP ---

class App {
    constructor() {
        this.canvasContainer = document.getElementById('canvas-wrapper');
        this.canvasManager = new CanvasManager(this.canvasContainer);
        this.templateManager = new TemplateManager(this.canvasManager);

        this.currentTool = null;
        this.currentColor = '#FF0000';
        this.currentSize = 10;
        this.tools = {};

        this.initTools();
        this.initUI();

        // Pierwszy load - PUSTA KARTKA
        // this.templateManager.loadTemplate('cat');
    }

    initTools() {
        this.tools['brush'] = new BrushTool(this.canvasManager);
        this.tools['spray'] = new SprayTool(this.canvasManager);
        this.tools['bucket'] = new BucketTool(this.canvasManager);
        this.tools['pencil'] = new BrushTool(this.canvasManager);
        this.tools['eraser'] = new EraserTool(this.canvasManager);
        this.tools['pattern'] = new PatternTool(this.canvasManager);

        this.setTool('brush');
    }

    setTool(toolName) {
        if (this.currentTool) {
            this.currentTool.deactivate();
        }

        let tool = this.tools[toolName];

        if (tool) {
            this.currentTool = tool;
            this.currentTool.activate();

            if (toolName !== 'eraser') {
                this.currentTool.setColor(this.currentColor);
            }

            if (toolName === 'pencil') {
                this.currentTool.setSize(3);
                document.getElementById('size-slider').value = 3;
                this.currentTool.setColor(this.currentColor);
            } else if (toolName === 'brush' || toolName === 'spray' || toolName === 'eraser' || toolName === 'pattern') {
                this.currentTool.setSize(this.currentSize);
                document.getElementById('size-slider').value = this.currentSize;
            }
        }
    }

    initUI() {
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const toolName = e.currentTarget.dataset.tool;
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
                this.setTool(toolName);
            });
        });

        document.querySelectorAll('.pattern-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const patternName = e.currentTarget.dataset.pattern;
                if (this.currentTool !== this.tools['pattern']) {
                    this.setTool('pattern');
                    document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                }
                if (this.tools['pattern']) this.tools['pattern'].setPattern(patternName);
                document.querySelectorAll('.pattern-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

        const colors = [
            '#FF6B6B', '#FF8E72', '#FFA07A', '#FFD700',
            '#FFE66D', '#ADFF2F', '#32CD32', '#4ECDC4',
            '#20B2AA', '#87CEEB', '#54A0FF', '#1E90FF',
            '#5F27CD', '#9370DB', '#FF69B4', '#808080'
        ];

        const palette = document.getElementById('color-palette');
        palette.innerHTML = '';
        colors.forEach(color => {
            const swatch = document.createElement('button'); // Button dla a11y
            swatch.className = 'color-swatch';
            swatch.style.backgroundColor = color;
            swatch.title = color;
            swatch.setAttribute('aria-label', `Kolor ${color}`); // a11y
            swatch.addEventListener('click', () => {
                this.currentColor = color;
                if (this.currentTool) this.currentTool.setColor(color);
                document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
                swatch.classList.add('active');
            });
            palette.appendChild(swatch);
        });

        const slider = document.getElementById('size-slider');
        slider.addEventListener('input', (e) => {
            this.currentSize = parseInt(e.target.value);
            if (this.currentTool) this.currentTool.setSize(this.currentSize);
        });

        document.getElementById('btn-undo').addEventListener('click', () => this.canvasManager.undo());
        document.getElementById('btn-save').addEventListener('click', () => this.canvasManager.saveImage());
        document.getElementById('btn-clear').addEventListener('click', () => {
            if (confirm('Wyczyścić obraz?')) this.canvasManager.clearCanvas();
        });

        // Generowanie przycisków
        const tmplContainer = document.querySelector('.templates-palette');
        if (tmplContainer) {
            tmplContainer.innerHTML = '';
            this.templateManager.templates.forEach(t => {
                const btn = document.createElement('button');
                btn.className = 'template-btn';
                btn.dataset.template = t.id;
                btn.title = t.name;
                btn.innerText = t.icon;
                btn.setAttribute('aria-label', t.name); // a11y
                btn.addEventListener('click', (e) => {
                    // Auto-clear przy zmianie
                    this.canvasManager.clearCanvas();
                    this.templateManager.loadTemplate(t.id);
                    document.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                });
                tmplContainer.appendChild(btn);
            });
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
