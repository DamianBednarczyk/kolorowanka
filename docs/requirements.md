# Wymagania Biznesowe - Aplikacja Kolorowanka dla Dzieci (v2.0)
**Status Projektu**: Ukończony
**Data Wdrożenia**: 2026-02-08

## 1. Założenia Ogólne
- **Cel**: Aplikacja webowa typu SPA służąca do kreatywnej zabawy.
- **Grupa Docelowa**: Dzieci (intuicyjny interfejs, duże elementy).
- **Technologia**: HTML5 Canvas, Vanilla JS (ES6+ bundled), CSS3.
- **Model Dystrybucji**: Plik lokalny (działa offline bez serwera).

## 2. Zrealizowane Funkcjonalności
### 2.1 Rysowanie i Edycja
- [x] **Pędzel**: Gładkie rysowanie.
- [x] **Ołówek**: Precyzyjna linia.
- [x] **Spray**: Efekt rozpylenia cząsteczek.
- [x] **Wiadro (Flood Fill)**: Inteligentne wypełnianie obszarów z tolerancją na niedokładności (antyaliasing). Algorytm Scanline.
- [x] **Gumka**: Usuwanie rysunku bez naruszania konturów szablonu.
- [x] **Desenie**: 4 wzory (Kropki, Linie, Kwadraty, Trójkąty) rysowane dynamicznie.
- [x] **Kolory**: Paleta 16 barw.
- [x] **Rozmiar**: Suwak regulacji grubości narzędzi.

### 2.2 Szablony (Kolorowanki)
- [x] **Baza**: 20 wektorowych szablonów rysowanych kodem (m.in. Kot, Pies, Dinozaur, Rakieta).
- [x] **Interakcja**: Kontury są na osobnej warstwie, co pozwala na malowanie "pod spodem" oraz wypełnianie wiadrem.
- [x] **Start**: Aplikacja uruchamia się z czystym płótnem.

### 2.3 System
- [x] **Undo**: Historia 20 ostatnich kroków.
- [x] **Save**: Eksport gotowej pracy do PNG.
- [x] **Clear**: Czyszczenie płótna.

### 2.4 Interfejs (UI)
- [x] **Styl**: Soft UI / Neumorphism (jasne kolory, miękkie cienie).
- [x] **Nagłówek**: Czytelne logo "Magiczna Kolorowanka" na górze ekranu.
- [x] **RWD**: Pełna responsywność na ekranach dotykowych i desktopach.

## 3. Szczegóły Techniczne (User Perspective)
- Aplikacja jest bezpieczna (brak zewnętrznych zapytań).
- Działa płynnie dzięki optymalizacji Canvas.
- Jest dostępna dla czytników ekranowych (podstawowe wsparcie ARIA).

## 4. Historia Zmian i Rozwiązane Problemy
- **Problem**: Wiadro nie wypełniało obszarów lub zawieszało przeglądarkę.
  - **Rozwiązanie**: Implementacja algorytmu *Horizontal Scanline Flood Fill* ze stosem.
- **Problem**: Szablony były obrazkami rastrowymi, co utrudniało kolorowanie.
  - **Rozwiązanie**: Przejście na procedurale rysowanie ścieżkami (Canvas Path API), co gwarantuje idealną ostrość i zamknięte kontury.
- **Problem**: Brak widoczności logo na małych ekranach.
  - **Rozwiązanie**: Przeprojektowanie nagłówka (Header Component).

---
*Dokument zatwierdzony.*
