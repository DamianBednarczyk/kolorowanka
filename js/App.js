import CanvasManager from './CanvasManager.js';
import TemplateManager from './TemplateManager.js';
import BrushTool from './tools/BrushTool.js';
import SprayTool from './tools/SprayTool.js';
import BucketTool from './tools/BucketTool.js';
import EraserTool from './tools/EraserTool.js';
import PatternTool from './tools/PatternTool.js';

class App {
    constructor() {
        this.canvasContainer = document.getElementById('canvas-wrapper');
        this.canvasManager = new CanvasManager(this.canvasContainer);
        this.templateManager = new TemplateManager(this.canvasManager);

        this.currentTool = null;
        this.currentColor = '#FF6B6B';
        this.currentSize = 10;

        this.tools = {};

        this.initTools();
        this.initUI();

        // Załaduj domyślny szablon
        this.templateManager.loadTemplate('cat');
    }

    initTools() {
        this.tools['brush'] = new BrushTool(this.canvasManager);
        this.tools['spray'] = new SprayTool(this.canvasManager);
        this.tools['bucket'] = new BucketTool(this.canvasManager);
        this.tools['pencil'] = new BrushTool(this.canvasManager);
        this.tools['eraser'] = new EraserTool(this.canvasManager);
        this.tools['pattern'] = new PatternTool(this.canvasManager);

        // Domyślne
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

            // Przywracamy kolor (chyba że gumka)
            if (toolName !== 'eraser') {
                this.currentTool.setColor(this.currentColor);
            }

            // Dla ołówka wymuszamy mały rozmiar
            if (toolName === 'pencil') {
                this.currentTool.setSize(3);
                this.currentTool.setColor(this.currentColor); // Ołówek też ma kolor
            } else if (toolName === 'brush' || toolName === 'spray' || toolName === 'eraser' || toolName === 'pattern') {
                this.currentTool.setSize(this.currentSize);
            }

            console.log(`Narzędzie zmienione na: ${toolName}`);
        }
    }

    initUI() {
        // Narzędzia
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const toolName = e.currentTarget.dataset.tool;

                // UI update
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');

                // Reset wyboru wzoru przy zmianie narzędzia
                if (toolName !== 'pattern') {
                    document.querySelectorAll('.pattern-btn').forEach(b => b.classList.remove('active'));
                }

                this.setTool(toolName);
            });
        });

        // Wzory
        document.querySelectorAll('.pattern-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const patternName = e.currentTarget.dataset.pattern;

                // Przełączamy na narzędzie 'pattern' jeśli nie jest aktywne
                if (this.currentTool !== this.tools['pattern']) {
                    this.setTool('pattern');

                    // Odznaczamy inne narzędzia (opcjonalnie, bo pattern nie ma swojego przycisku w tool-group w HTMLu, 
                    // ale logicznie jest narzędziem)
                    document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                }

                if (this.tools['pattern']) {
                    this.tools['pattern'].setPattern(patternName);
                }

                // UI update dla wzorów
                document.querySelectorAll('.pattern-btn').forEach(b => b.classList.remove('active'));
                e.currentTarget.classList.add('active');
            });
        });

        // Kolory
        const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9F43', '#54A0FF', '#5F27CD', '#000000', '#FFFFFF'];
        const palette = document.getElementById('color-palette');

        colors.forEach(color => {
            const swatch = document.createElement('div');
            swatch.className = 'color-swatch';
            swatch.style.backgroundColor = color;
            swatch.addEventListener('click', () => {
                this.currentColor = color;
                if (this.currentTool) this.currentTool.setColor(color);

                document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
                swatch.classList.add('active');
            });
            palette.appendChild(swatch);
        });

        // Rozmiar
        const slider = document.getElementById('size-slider');
        slider.addEventListener('input', (e) => {
            this.currentSize = e.target.value;
            if (this.currentTool) this.currentTool.setSize(this.currentSize);
        });

        // Akcje globalne
        document.getElementById('btn-clear').addEventListener('click', () => {
            this.canvasManager.clearCanvas();
            // Przywróć outline
            this.canvasManager.drawPlaceholderOutline();
        });

        document.getElementById('btn-undo').addEventListener('click', () => {
            alert('Funkcja Cofnij: dostępna w wersji PRO (edukacyjnie: do zaimplementowania jako historia stanów canvasa)');
        });

        // Templates
        document.querySelectorAll('.template-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const templateName = e.currentTarget.dataset.template;

                // Wyczyść canvas przed załadowaniem nowego (opcjonalne, ale dobre dla UX przy zmianie obrazka)
                if (confirm('Zmiana obrazka wyczyści Twoje kolorowanie. Kontynuować?')) {
                    this.canvasManager.clearCanvas();
                    this.templateManager.loadTemplate(templateName);

                    document.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
                    e.currentTarget.classList.add('active');
                }
            });
        });

        document.getElementById('btn-save').addEventListener('click', () => {
            // Tu będzie logika zapisu
            const link = document.createElement('a');
            link.download = 'moje-dzielo.png';
            // Pobieramy dane z warstwy tła i rysowania
            // Wymaga modyfikacji CanvasManager by zwrócił połączony canvas
            alert('Zapisywanie wkrótce!');
        });
    }
}

// Start aplikacji po załadowaniu DOM
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});
