# 🎨 Magiczna Kolorowanka (Magic Coloring Book)

Webowa aplikacja do kolorowania dla dzieci, zbudowana w oparciu o HTML5 Canvas i Vanilla JavaScript. Projekt typu SPA (Single Page Application) działający całkowicie offline.

![Screenshot](media/screenshot.png)
*(Tutaj możesz umieścić zrzut ekranu aplikacji)*

## ✨ Funkcjonalności

*   **Bogaty przybornik**: Pędzel, Ołówek, Spray, Gumka.
*   **Inteligentne Wiadro**: Algorytm *Scanline Flood Fill* z tolerancją kolorów, pozwalający na wypełnianie zamkniętych obszarów.
*   **Wzory (Desenie)**: Malowanie kształtami (kropki, linie, trójkąty).
*   **20 Szablony Wektorowych**: Wbudowana baza rysunków (Zwierzęta, Kosmos, Natura), które skalują się bez utraty jakości.
*   **Warstwowe Płótno**: Kontury są oddzielone od warstwy rysowania, co ułatwia kolorowanie "wewnątrz linii".
*   **Historia Akcji**: Pełne wsparcie dla Undo/Redo (do 20 kroków wstecz).
*   **Eksport**: Możliwość zapisu gotowego dzieła do pliku PNG.
*   **Responsywność**: Interfejs dostosowany do tabletów i urządzeń mobilnych (Touch Events).
*   **Dostępność**: Wsparcie dla czytników ekranowych (ARIA) i nawigacji klawiaturą.

## 🚀 Jak uruchomić?

Projekt nie wymaga instalacji żadnych zależności (npm) ani serwera backendowego.

1.  Pobierz repozytorium (lub plik ZIP).
2.  Otwórz plik `index.html` w przeglądarce internetowej (Chrome, Edge, Firefox, Safari).
3.  Gotowe!

## 🛠️ Technologie

*   **HTML5**
*   **CSS3** (Flexbox, Grid, CSS Variables, Neumorphism Design)
*   **JavaScript (ES6+)**
*   **Canvas API** (Path2D, getImageData)

## 📂 Struktura Projektu

*   `index.html` - Główny plik aplikacji.
*   `js/main.js` - Logika aplikacji (Tools, CanvasManager, TemplateManager).
*   `css/style.css` - Style i responsywność.
*   `docs/` - Dokumentacja techniczna i wymagania.

## 📄 Dokumentacja

Szczegółowa dokumentacja znajduje się w folderze `docs/`:
*   [Wymagania Biznesowe](docs/requirements.md)
*   [Dokumentacja Techniczna](docs/technical_documentation.md)

## 👨‍💻 Autor

Projekt stworzony jako demonstracja możliwości Canvas API.
