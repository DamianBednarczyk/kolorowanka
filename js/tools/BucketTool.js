import Tool from './Tool.js';

export default class BucketTool extends Tool {
    constructor(canvasManager) {
        super(canvasManager);
    }

    onDown(x, y) {
        // Flood fill start
        // Pobieramy dane z canvasa
        const width = this.canvasManager.width;
        const height = this.canvasManager.height;

        // Ważne: musimy brać pod uwagę kontury z warstwy outline!
        // Ale technicznie rysujemy po drawingLayer.
        // Jeśli chcemy, żeby kontur ograniczał wypełnienie, musimy sprawdzić, czy nie wchodzimy na kolor konturu (czarny).
        // Bardziej zaawansowane podejście: łączymy dane z drawingLayer i outlineLayer do sprawdzania kolizji.

        // Na potrzeby prostego MVP: Sprawdzamy tylko drawingLayer. 
        // UWAGA: Żeby kolorowanka działała sensownie, kontur musi być na osobnej warstwie (nad rysunkiem),
        // ale "Wiadro" musi wiedzieć o konturze, żeby się na nim zatrzymać.

        // Rozwiązanie: Pobieramy dane z obu warstw: drawingLayer i outlineLayer.
        // Ale fizycznie modyfikujemy tylko drawingLayer.

        const imageDataDraw = this.ctx.getImageData(0, 0, width, height);
        // Musimy też pobrać dane konturu, żeby wiedzieć gdzie są granice
        const imageDataOutline = this.canvasManager.ctxOutline.getImageData(0, 0, width, height);

        const pixelPos = (Math.floor(y) * width + Math.floor(x)) * 4;

        // Kolor startowy (kliknięty)
        const startR = imageDataDraw.data[pixelPos];
        const startG = imageDataDraw.data[pixelPos + 1];
        const startB = imageDataDraw.data[pixelPos + 2];
        const startA = imageDataDraw.data[pixelPos + 3];

        // Kolor docelowy (hex to rgb)
        const fillColor = this.hexToRgb(this.color);

        // Jeśli kolor ten sam, nie robimy nic
        if (startR === fillColor.r && startG === fillColor.g && startB === fillColor.b && startA === 255) {
            return;
        }

        this.floodFill(imageDataDraw, imageDataOutline, Math.floor(x), Math.floor(y), fillColor, startR, startG, startB, startA, width, height);

        this.ctx.putImageData(imageDataDraw, 0, 0);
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
        const stack = [[startX, startY]];
        const pixelData = dataDraw.data;
        const outlineData = dataOutline.data;

        const matchStartColor = (pos) => {
            const r = pixelData[pos];
            const g = pixelData[pos + 1];
            const b = pixelData[pos + 2];
            const a = pixelData[pos + 3];
            return (r === startR && g === startG && b === startB && a === startA);
        }

        const isOutline = (pos) => {
            // Zakładamy, że kontur ma alpha > 100 (nie jest przezroczysty)
            // Sprawdzamy outlineLayer
            return outlineData[pos + 3] > 100;
        }

        const colorPixel = (pos) => {
            pixelData[pos] = fillColor.r;
            pixelData[pos + 1] = fillColor.g;
            pixelData[pos + 2] = fillColor.b;
            pixelData[pos + 3] = 255;
        }

        while (stack.length) {
            const [x, y] = stack.pop();
            let pixelPos = (y * width + x) * 4;

            // Idziemy w górę, póki jest ten sam kolor i nie ma konturu
            while (y >= 0 && matchStartColor(pixelPos) && !isOutline(pixelPos)) {
                y--;
                pixelPos -= width * 4;
            }

            pixelPos += width * 4;
            y++;
            let reachLeft = false;
            let reachRight = false;

            while (y < height && matchStartColor(pixelPos) && !isOutline(pixelPos)) {
                colorPixel(pixelPos);

                if (x > 0) {
                    if (matchStartColor(pixelPos - 4) && !isOutline(pixelPos - 4)) {
                        if (!reachLeft) {
                            stack.push([x - 1, y]);
                            reachLeft = true;
                        }
                    } else if (reachLeft) {
                        reachLeft = false;
                    }
                }

                if (x < width - 1) {
                    if (matchStartColor(pixelPos + 4) && !isOutline(pixelPos + 4)) {
                        if (!reachRight) {
                            stack.push([x + 1, y]);
                            reachRight = true;
                        }
                    } else if (reachRight) {
                        reachRight = false;
                    }
                }

                y++;
                pixelPos += width * 4;
            }
        }
    }

    // Nadpisujemy puste metody
    onMove(x, y) { }
    onUp() { }
}
