# Dokumentacja Techniczna - Kolorowanka v2.0

## 1. Wstęp
Niniejszy dokument opisuje architekturę techniczną aplikacji "Magiczna Kolorowanka". Jest to aplikacja typu Single Page Application (SPA) oparta na technologiach webowych, działająca całkowicie po stronie klienta (Client-Side), bez zależności od backendu.

## 2. Stos Technologiczny
*   **HTML5**: Struktura semantyczna, kontener Canvas.
*   **CSS3**: Stylowanie (Flexbox, Grid), Design System "Soft UI", Responsywność (Media Queries).
*   **JavaScript (ES6+)**: Logika aplikacji. Kod jest bundlowany do jednego pliku `main.js` w celu uniknięcia problemów z CORS przy uruchamianiu z protokołu `file://`.
*   **Canvas API**: Główny silnik renderowania grafiki 2D.

## 3. Architektura Systemu
Aplikacja wykorzystuje wzorzec **Layered Canvas** (Warstwowe Płótno) w celu optymalizacji wydajności i oddzielenia logiki rysowania od konturów.

### 3.1 Warstwy (Layers)
Architektura składa się z trzech nałożonych na siebie elementów `<canvas>`, pozycjonowanych absolutnie:

1.  **`bg-layer` (z-index: 0)**:
    *   Przechowuje kolor tła (domyślnie biały).
    *   Rzadko przerysowywana (tylko przy czyszczeniu).
2.  **`drawing-layer` (z-index: 1)**:
    *   Główna warstwa interakcji użytkownika.
    *   Tutaj trafiają pociągnięcia pędzla, wypełnienia wiadrem i wzory.
    *   Ta warstwa jest zapisywana w historii Undo/Redo.
3.  **`outline-layer` (z-index: 2)**:
    *   Warstwa wierzchnia zawierająca kontury szablonów.
    *   Jest "przezroczysta" dla zdarzeń myszy (pointer-events przepuszczane logicznie lub obsłużone przez wspólny Event Listener), ale wizualnie przykrywa rysunek użytkownika, co pozwala na łatwe "nie wyjeżdżanie za linię" wizualnie (choć technicznie rysujemy pod linią).

## 4. Główne Komponenty (Klasy)

### 4.1 `App`
*   **Rola**: Punkt wejścia (Entry Point), orkiestrator.
*   **Odpowiedzialność**: Inicjalizacja menedżerów, obsługa interfejsu UI (przyciski, slidery), zarządzanie wyborem aktywnego narzędzia.

### 4.2 `CanvasManager`
*   **Rola**: Zarządca płótna.
*   **Odpowiedzialność**:
    *   Tworzenie i skalowanie elementów Canvas.
    *   Obsługa zdarzeń wejścia (Mouse/Touch) i normalizacja współrzędnych.
    *   Zarządzanie Historią (Stos Undo) - wykorzystuje `getImageData` / `putImageData`.
    *   Eksport do PNG (kompozycja warstw na tymczasowym canvasie).

### 4.3 `TemplateManager`
*   **Rola**: Generator treści.
*   **Odpowiedzialność**: Przechowywanie definicji 20 szablonów.
*   **Implementacja**: Zamiast ładowania zewnętrznych plików SVG, wykorzystuje **Canvas Path API** do proceduralnego rysowania wektorowych kształtów. Zapewnia to ostrość konturów przy każdym powiększeniu i brak problemów z ładowaniem zasobów.

### 4.4 `Tool` (oraz klasy pochodne)
*   **Wzorzec**: Strategy / Command.
*   **Struktura**:
    *   `Tool` (Base): Abstrakcja z metodami `onDown`, `onMove`, `onUp`.
    *   `BrushTool`: Podstawowe rysowanie (moveTo/lineTo).
    *   `EraserTool`: Dziedziczy po Brush, używa `globalCompositeOperation = 'destination-out'`.
    *   `SprayTool`: Losowe rozrzucanie pikseli w promieniu (algorytm Monte Carlo).
    *   `PatternTool`: Rysowanie powtarzalnych kształtów (deseni).
    *   `BucketTool`: Implementacja wypełniania (Flood Fill).

## 5. Kluczowe Algorytmy

### 5.1 Scanline Flood Fill (Wiadro)
Zamiast prostego algorytmu rekurencyjnego (który powoduje *Stack Overflow* przy dużych obszarach), zastosowano iteracyjny algorytm **Scanline ze Stosem**.
*   **Zasada działania**: Analizuje piksele liniami (poziomo), odnajdując segmenty do wypełnienia i dodając tylko nasiona (seeds) dla sąsiednich linii na stos.
*   **Tolerancja**: Zaimplementowano funkcję porównywania kolorów z progiem tolerancji (threshold ~30), co pozwala na poprawne wypełnianie obszarów z antyaliasingiem (miękkimi krawędziami).
*   **Detekcja Granic**: Algorytm sprawdza *oślepiająco* (read-only) warstwę `outline-layer`, traktując nieprzezroczyste piksele konturu jako ściany.

### 5.2 Responsive Canvas
Obsługa różnych DPI i rozmiarów ekranu jest realizowana poprzez dynamiczne przeliczanie współrzędnych myszy względem `getBoundingClientRect()` canvasu i jego faktycznej rozdzielczości bitmapowej.

## 6. Struktura Plików
```text
/
├── index.html          # Główny plik struktury
├── css/
│   └── style.css       # Style (Neumorphism, RWD)
├── js/
│   └── main.js         # Zbundlowana logika aplikacji (ES6)
└── docs/               # Dokumentacja
    ├── requirements.md
    └── technical_documentation.md
```

## 7. Instrukcja Uruchomienia
Aplikacja nie wymaga procesu budowania (jest dostarczana w formie zbornika vanilla JS).
1.  Pobierz folder z projektem.
2.  Otwórz plik `index.html` w dowolnej nowoczesnej przeglądarce (Chrome, Edge, Firefox).
3.  Aplikacja gotowa do użycia.

## 8. Wytyczne Rozwojowe
*   Dodawanie nowych szablonów: Należy dopisać nową sekcję `case` w `TemplateManager` z instrukcjami `ctx.arc`, `ctx.lineTo` itp.
*   Zmiana kolorów: Edycja tablicy `colors` w klasie `App`.
