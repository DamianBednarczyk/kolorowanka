export default class TemplateManager {
    constructor(canvasManager) {
        this.canvasManager = canvasManager;
        this.templates = {
            'cat': [
                // Głowa
                { type: 'arc', x: 400, y: 300, r: 150, start: 0, end: Math.PI * 2 },
                // Uszy
                { type: 'path', points: [[300, 190], [280, 100], [380, 170]] },
                { type: 'path', points: [[500, 190], [520, 100], [420, 170]] },
                // Oczy
                { type: 'fillArc', x: 350, y: 280, r: 15, color: 'black' },
                { type: 'fillArc', x: 450, y: 280, r: 15, color: 'black' },
                // Nos
                { type: 'fillPath', points: [[390, 320], [410, 320], [400, 340]], color: 'pink' },
                // Wąsy
                { type: 'line', points: [[320, 320], [250, 310]] },
                { type: 'line', points: [[320, 330], [250, 340]] },
                { type: 'line', points: [[480, 320], [550, 310]] },
                { type: 'line', points: [[480, 330], [550, 340]] }
            ],
            'dog': [
                // Głowa
                { type: 'arc', x: 400, y: 300, r: 140, start: 0, end: Math.PI * 2 },
                // Uszy (oklapłe)
                { type: 'path', points: [[280, 220], [220, 300], [280, 350]] },
                { type: 'path', points: [[520, 220], [580, 300], [520, 350]] },
                // Oczy
                { type: 'fillArc', x: 360, y: 270, r: 12, color: 'black' },
                { type: 'fillArc', x: 440, y: 270, r: 12, color: 'black' },
                // Nos
                { type: 'fillArc', x: 400, y: 320, r: 25, color: 'black' },
                // Pyszczek
                { type: 'arc', x: 380, y: 360, r: 20, start: 0, end: Math.PI, open: true },
                { type: 'arc', x: 420, y: 360, r: 20, start: 0, end: Math.PI, open: true }
            ],
            'dino': [
                // Ciało
                { type: 'arc', x: 400, y: 350, r: 120, start: 0, end: Math.PI * 2 },
                // Szyja i głowa
                { type: 'path', points: [[300, 300], [250, 150], [350, 150], [380, 280]] },
                // Ogon
                { type: 'path', points: [[500, 380], [650, 300], [510, 320]] },
                // Oko
                { type: 'fillArc', x: 280, y: 180, r: 10, color: 'black' },
                // Nogi
                { type: 'path', points: [[350, 450], [350, 520], [390, 520], [390, 460]] },
                { type: 'path', points: [[450, 450], [450, 520], [490, 520], [490, 440]] }
            ],
            'fish': [
                // Ciało
                { type: 'arc', x: 400, y: 300, r: 100, start: 0, end: Math.PI * 2, scaleX: 1.5 },
                // Ogon
                { type: 'path', points: [[550, 300], [650, 250], [650, 350]] },
                // Oko
                { type: 'fillArc', x: 300, y: 280, r: 10, color: 'black' },
                // Płetwa
                { type: 'path', points: [[400, 200], [450, 150], [480, 220]] }
            ]
        };
    }

    loadTemplate(name) {
        const template = this.templates[name];
        if (!template) return;

        this.canvasManager.drawTemplate(template);
    }
}
