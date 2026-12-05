# Specyfikacja MVP: Wyceniacz remontów

Status: **szkic do akceptacji (wersja 2, zmiana kierunku)**
Ostatnia aktualizacja: 2026-12-01

> **Co się zmieniło względem wersji 1.** Wersja 1 zakładała formularz dla klienta na stronie firmy i wycenę *przed* oględzinami. Wersja 2 to narzędzie dla **wykonawcy**: wycena powstaje *po* oględzinach, z notatki głosowej albo wklejonej wiadomości. Powody opisano w sekcji 2.

## 1. Problem

Wykonawca po oględzinach musi przygotować wycenę. Zwykle robi to wieczorem w Excelu, na kartce albo wysyła SMS-a z jedną kwotą. Taka wycena:

- zabiera czas po pracy (kilkadziesiąt minut na jedną, a wycen jest kilka tygodniowo),
- wygląda nieprofesjonalnie i nie pokazuje, co jest w cenie, a czego nie,
- przy zmianach zakresu prowadzi do sporów („to miało być w cenie”).

Klienci mają mało zaufania do wykonawców. Przejrzysta, rozpisana wycena odróżnia firmę od konkurencji i uzasadnia wyższą stawkę.

## 2. Wnioski z rozeznania rynku (grudzień 2026)

Pełna lista źródeł jest w sekcji 13. Najważniejsze wnioski:

1. **Dobrzy wykonawcy nie narzekają na brak klientów.** Według danych z 2024 r. na dobrą ekipę czeka się średnio około pół roku, a w mazowieckim nawet rok. Argument „tracisz klientów przez wolną wycenę” słabo do nich trafia. Lepiej trafiają: **oszczędność wieczorów, profesjonalny wizerunek i mniej sporów**.
2. **Problemem klientów jest zaufanie.** Według raportu cytowanego przez muratordom.pl 76% badanych trafiło na nieuczciwego wykonawcę, a tylko co czwarty remont przebiega bez problemów.
3. **Wycena „głosem” to sprawdzony wzorzec za granicą.** Istnieją anglojęzyczne aplikacje tego typu, np. WalkQuote, SnapQuote i AutoMate w Houzz Pro. Sam pomysł nie jest więc nowy, ale jest zweryfikowany. Producenci podają skrócenie czasu wyceny z ok. 20–45 do kilku minut. To dane marketingowe, niezależnie niezweryfikowane.
4. **Na polskim rynku nie znaleźliśmy odpowiednika.** Są aplikacje do ręcznego kosztorysowania (np. Kalkulator Kosztorysu na Androida) i do zarządzania budową (np. Remonix), ale nie było wśród nich wyceny z notatki głosowej po polsku. Wyróżnikiem jest **język polski, polskie jednostki i zwyczaje oraz cennik wykonawcy**.
5. **Liczby w mowie są najsłabszym punktem.** Autorzy podobnych narzędzi opisują pomyłki w rozpoznawaniu liczb. Każda ilość musi być widoczna i potwierdzona przez wykonawcę przed wysłaniem.

## 3. Rozwiązanie w jednym zdaniu

Wykonawca po oględzinach nagrywa 30-sekundową notatkę głosową, AI zamienia ją na pozycje z jego cennika, kod liczy cenę i listę materiałów, a wykonawca poprawia wycenę na telefonie i wysyła klientowi link z przejrzystą wyceną.

## 4. Najważniejsza zasada projektowa

**AI rozpoznaje zakres prac i ilości. Ceny liczy kod.**

- Model językowy zwraca wyłącznie ustrukturyzowane dane: które pozycje z cennika i w jakiej ilości.
- Kalkulacja ceny i materiałów jest deterministyczna, wykonywana w kodzie na podstawie cennika firmy.
- Każda wycena przed wysłaniem do klienta jest zatwierdzana przez wykonawcę (human in the loop).
- Każda liczba rozpoznana przez AI jest pokazana wykonawcy obok fragmentu notatki, z którego pochodzi.

## 5. Cele MVP

1. **Portfolio:** działające demo z fikcyjną firmą, wideo („30 sekund w aucie → wycena u klienta”) i publiczny link.
2. **Walidacja płatności:** pilotaż z 3–5 wykonawcami i odpowiedź na pytanie, czy zapłacą.

## 6. Użytkownicy

| Rola | Kto to | Czego potrzebuje |
|---|---|---|
| **Wykonawca** (główny użytkownik) | Właściciel małej firmy wykończeniowej, często jednoosobowej. Pracuje z telefonu | Szybko zrobić wycenę bez siadania do komputera, wyglądać profesjonalnie, mieć kontrolę nad ceną |
| **Klient końcowy** (odbiorca) | Osoba planująca remont | Czytelna wycena: co jest w cenie, czego nie ma, ile to kosztuje. Możliwość akceptacji |

## 7. Przepływ

**Raz, przy wdrożeniu (ok. 30 min, razem z wykonawcą):** cennik z szablonu lub CSV, normy zużycia, dopłaty, logo i dane firmy.

**Po każdych oględzinach (cel: 2–5 min):**

```
Wykonawca po oględzinach (telefon)
  → notatka głosowa LUB wklejony tekst (np. wiadomość od klienta)
  → transkrypcja (dla nagrania)
  → AI: pozycje z cennika + ilości + fragment źródłowy (JSON)
  → kod liczy wycenę i listę materiałów
  → ekran sprawdzenia: brakujące wymiary podświetlone, każda ilość do potwierdzenia
  → wykonawca poprawia / zatwierdza
  → link do wyceny (+ PDF) → wykonawca udostępnia przez SMS / WhatsApp / Messenger
  → klient otwiera i akceptuje → wykonawca widzi status
  → brak odpowiedzi po 3 dniach → przypomnienie dla wykonawcy
  → lista materiałów do zakupu dostępna od razu po zatwierdzeniu
```

## 8. Zakres funkcjonalny MVP

### 8.1. Cennik firmy
- Pozycja cennika: nazwa, kategoria, jednostka (m², mb, szt., kpl.), cena robocizny, opcjonalnie cena materiału.
- Opcjonalne **normy zużycia materiałów** na jednostkę pozycji, np. klej do płytek 5 kg/m², opakowanie 25 kg. Służą do listy materiałów.
- Dopłaty i koszty pośrednie: kwota minimalna zlecenia, wywóz gruzu, zabezpieczenie, dopłata za piętro bez windy.
- Gotowy szablon cennika dla wykończeń: łazienka, malowanie, podłogi, gładzie.
- Import z pliku CSV oraz edycja w aplikacji.
- Konfigurowalna stawka VAT (domyślne wartości do potwierdzenia z księgowym).

### 8.2. Wejście: notatka głosowa lub tekst
- Nagranie w przeglądarce na telefonie, do 3 minut.
- Przy braku zasięgu (np. piwnica) nagranie jest zapisywane lokalnie w telefonie i wysyłane automatycznie po odzyskaniu połączenia. Notatka nie może zginąć.
- Nagrywanie wymaga otwartej aplikacji. Nagrywanie przy zablokowanym ekranie nie jest w MVP obsługiwane.
- Nagrywanie trzeba sprawdzić na prawdziwym iPhonie (Safari) i telefonie z Androidem (Chrome) już w etapie 1.
- Alternatywnie wklejenie tekstu, np. wiadomości od klienta z Messengera.
- Dane klienta (imię, telefon) wykonawca wpisuje w osobnych polach. Nie trafiają do AI.

### 8.3. Rozpoznanie zakresu przez AI
- Wejście: transkrypcja lub tekst oraz lista pozycji cennika firmy.
- Wyjście: JSON zgodny ze schematem, walidowany w kodzie:

```json
{
  "items": [
    {
      "price_item_id": "lazienka-skucie-plytek",
      "quantity": 17.4,
      "quantity_basis": "obwód 7,6 m × wysokość 2,5 m minus drzwi 1,6 m²",
      "source_quote": "skuwamy płytki do sufitu, wysokość dwa pięćdziesiąt",
      "confidence": "high"
    }
  ],
  "missing_info": ["Wymiary okna (czy pomniejszyć powierzchnię?)"],
  "unmatched": ["Przeniesienie grzejnika: brak pozycji w cenniku"]
}
```

- AI może wybierać **tylko** pozycje z cennika firmy. Odpowiedź z nieznanym `price_item_id` jest odrzucana.
- `unmatched` to prace, o których wspomniano, ale których nie ma w cenniku. Wykonawca może je dodać ręcznie.
- `missing_info` nie trafia do klienta. To podpowiedzi dla wykonawcy na ekranie sprawdzenia.

### 8.4. Ekran sprawdzenia (mobile first)
- Lista pozycji z ilością, ceną i fragmentem notatki, z którego pochodzą.
- Ilości z `confidence` innym niż `high` oraz braki z `missing_info` są wyróżnione.
- Edycja ilości, usuwanie i dodawanie pozycji, pozycje spoza cennika wpisywane ręcznie.
- Pole „Nie obejmuje wyceny” (np. zakup płytek, prace elektryczne). Chroni przed sporami.

### 8.5. Kalkulacja
- Suma: ilość × (robocizna + materiał) dla każdej pozycji, plus dopłaty, minus ewentualny rabat, plus VAT.
- Lista materiałów: ilość × norma zużycia, zaokrąglona w górę do pełnych opakowań, z konfigurowalnym zapasem (np. +10% na płytki).
- Wycena po oględzinach to **jedna kwota**, a nie widełki.
- Kalkulacja ma testy jednostkowe.

### 8.6. Wycena dla klienta
- Strona pod unikalnym, trudnym do odgadnięcia linkiem: logo i dane firmy, pozycje, co nie jest w cenie, termin ważności wyceny, przycisk „Akceptuję wycenę”.
- PDF do pobrania z tą samą treścią.
- Wykonawca udostępnia link własnym komunikatorem (systemowe „Udostępnij” w telefonie). MVP nie wysyła SMS-ów.

### 8.7. Lista wycen
- Statusy: szkic / wysłana / otwarta / zaakceptowana / odrzucona.
- Przypomnienie dla wykonawcy: „wycena otwarta 3 dni temu, bez odpowiedzi”.
- Kanał przypomnień w MVP: **e-mail**. Powiadomienia push na iPhonie działają tylko dla aplikacji dodanej do ekranu głównego (PWA), więc są dodatkiem, a nie jedynym kanałem.

## 9. Poza zakresem MVP

- Formularz zapytań dla klientów na stronie firmy. Kierunek z wersji 1, do rozważenia jako moduł później.
- Pomiary ze zdjęć.
- Aneksy, czyli zmiany zakresu w trakcie remontu. Silny kandydat na kolejną funkcję (spory o zakres).
- Ceny materiałów z hurtowni.
- Wysyłka SMS, płatności, podpis elektroniczny, faktury.
- Płatności i plany abonamentowe. Samodzielna rejestracja (e-mail + nazwa firmy) jest w MVP, bo upraszcza demo i pilotaż (decyzja z 2026-12-01).
- Natywna aplikacja mobilna. MVP to aplikacja webowa działająca na telefonie, z możliwością dodania do ekranu głównego (PWA). Do aplikacji natywnej wracamy tylko wtedy, gdy pilotaż pokaże potrzebę, której web nie spełnia (np. praca offline przez cały dzień, nagrywanie w tle).

## 10. Dane testowe i weryfikacja

- Fikcyjna firma **„Remonty Przykładowe”** z pełnym cennikiem i normami zużycia (`data/sample/`).
- **15 scenariuszy testowych** (notatki tekstowe oraz kilka nagrań) z oczekiwaną listą pozycji i ilości, m.in.:
  - łazienka z pełnymi wymiarami,
  - łazienka bez wysokości (oczekiwane `missing_info`),
  - malowanie mieszkania M3 z wymiarami pokoi,
  - panele w dwóch pokojach,
  - gładzie i malowanie,
  - liczby mówione potocznie („dwa na jeden osiemdziesiąt”, „trzy i pół metra”),
  - autokorekta w trakcie mówienia („cztery metry… nie, cztery dwadzieścia”),
  - praca spoza cennika (oczekiwane `unmatched`),
  - wklejona, chaotyczna wiadomość od klienta z literówkami.
- **Scenariusz jest rozpoznany poprawnie**, gdy zgadza się zestaw pozycji, a każda ilość mieści się w tolerancji ±10% od oczekiwanej.
- Automatyczny test porównuje wynik AI z oczekiwaną listą pozycji.

### Kryteria sukcesu
- ≥ 12/15 scenariuszy rozpoznanych poprawnie bez ręcznej korekty.
- Od końca nagrania do ekranu sprawdzenia mija < 30 sekund.
- Wykonawca przygotowuje i wysyła wycenę w < 5 minut, łącznie z poprawkami.
- Co najmniej 2 z 3–5 wykonawców pilotażowych wysłało tym narzędziem co najmniej 5 prawdziwych wycen i deklaruje gotowość do zapłaty.

## 11. Etapy projektu i punkty decyzji

Każdy etap kończy się punktem decyzji. Nie budujemy kolejnego etapu, dopóki poprzedni nie da odpowiedzi.

**Założenia harmonogramu:** projekt realizuje jedna osoba, która przy okazji uczy się całego procesu od początku do końca. Tygodnie liczone są jako pełny wymiar pracy (ok. 40 h). Przy pracy po godzinach (ok. 15–20 h tygodniowo) czas mniej więcej się podwaja. Do portfolio: ok. 8 tygodni pracy (ok. 16 przy pracy po godzinach).

```
Etap 0: Walidacja (tydzień 0)
  ▼ Czy ≥ 3 z 5 wykonawców mówi „to mój problem”?
    NIE → robimy tylko wersję portfolio, bez pilotażu
    TAK ↓
Etap 1: Fundamenty i silnik (tygodnie 1–4)
  ▼ Czy ≥ 12/15 scenariuszy przechodzi?
    NIE → poprawiamy prompt / schemat / cennik, zanim zaczniemy UI
    TAK ↓
Etap 2: Aplikacja (tygodnie 5–7)
  ↓
Etap 3: Demo i pilotaż (tydzień 8 + ok. 4 tygodnie pilotażu)
  → portfolio gotowe niezależnie od wyniku pilotażu
  ▼ Czy ≥ 2 firmy wysłały ≥ 5 wycen i deklarują płatność?
    NIE → projekt zostaje w portfolio, wnioski spisane
    TAK ↓
Etap 4: Monetyzacja
```

| Etap | Czas | Zakres | Wynik |
|---|---|---|---|
| **0. Walidacja** | tydzień 0 | Rozmowy z 5 wykonawcami (pytania w sekcji 14); zebranie 3–5 prawdziwych notatek lub opisów do scenariuszy | Decyzja: pilotaż czy tylko portfolio |
| **1. Fundamenty i silnik** | tygodnie 1–4 | **Tydzień 1:** fundamenty projektu (Next.js, linter, formatowanie, Vitest, PostgreSQL w Dockerze, pierwszy deploy), model danych. **Tygodnie 2–4:** cennik z normami zużycia (szablon + import CSV); nagrywanie i test dostawców transkrypcji; rozpoznanie zakresu przez AI; kalkulacja i lista materiałów; 15 scenariuszy z testem automatycznym | Silnik spełniający kryterium ≥ 12/15 |
| **2. Aplikacja** | tygodnie 5–7 | Logowanie kodem z e-maila i aktywacja konta; ekran sprawdzenia; strona wyceny dla klienta z akceptacją; PDF; statusy i przypomnienia; PWA (ikona na ekranie głównym, zapis nagrań offline) | Pełny przepływ z sekcji 7 |
| **3. Demo i pilotaż** | tydzień 8 + ok. 4 tygodnie | Strona demo z fikcyjną firmą, wideo, wdrożenie 3–5 wykonawców, zbieranie feedbacku | Portfolio gotowe; dane o użyciu i gotowości do zapłaty |
| **4. Monetyzacja** | po pilotażu | Płatny plan (sekcja 15), samodzielna rejestracja, płatności, kolejna funkcja z feedbacku (najpewniej aneksy do wyceny) | Pierwsi płacący klienci |
## 12. Ryzyka

| Ryzyko | Zabezpieczenie |
|---|---|
| Błędne rozpoznanie liczb w mowie | Fragment źródłowy przy każdej ilości, wyróżnienie niepewnych pozycji, obowiązkowe zatwierdzenie, scenariusze testowe z liczbami potocznymi |
| Hałas w nagraniu (auto, budowa) | Możliwość edycji transkrypcji, alternatywa tekstowa |
| Firmy nie mają spisanego cennika | Szablon + usługa „wpiszemy go za was” w ramach 30-minutowego wdrożenia |
| Zagraniczna konkurencja wejdzie do Polski | Szybkość, język polski, polskie zwyczaje wyceny, bezpośredni kontakt z pilotażowymi firmami |
| Wykonawcy nie zapłacą | Rozmowy w tygodniu 0 przed budową, darmowy limit wycen, pytanie o cenę w pilotażu |
| RODO: dane klientów końcowych | Dane kontaktowe nie trafiają do AI; przechowywanie w UE; określony czas przechowywania; umowa powierzenia z firmą |
| Koszt AI i transkrypcji na wycenę | Do policzenia po wyborze dostawców; limit wycen na firmę |
| Odpowiedzialność za cenę | Cena zawsze zatwierdzana przez wykonawcę; sekcja „nie obejmuje”; termin ważności wyceny |

## 13. Źródła rozeznania rynku

- Terminy oczekiwania na ekipy: [kb.pl — dobre ekipy mają terminy dopiero na 2026](https://kb.pl/aktualnosci/architektura-i-budownictwo/terminy-oczekiwania-na-ekipe-remontowa/)
- Braki kadrowe: [money.pl — Zabraknie rąk do pracy?](https://www.money.pl/gospodarka/zabraknie-rak-do-pracy-wielki-problem-budowlanki-7212489332370400a.html)
- Zaufanie do wykonawców: [muratordom.pl — 76% Polaków trafiło na nieuczciwych fachowców](https://muratordom.pl/ludzie-i-firmy/az-76-procent-polakow-trafilo-na-nieuczciwych-fachowcow-najnowszy-raport-ujawnia-skale-problemu-aa-d2TA-frg7-bKPM.html), [money.pl — tylko co czwarty remont idzie gładko](https://www.money.pl/gospodarka/tylko-co-czwarty-remont-idzie-gladko-reszta-to-lista-problemow-7321149900134592a.html)
- Elementy wyceny (obmiar, koszty pośrednie): [pewnylokal.pl — wycena remontu](https://pewnylokal.pl/porady/wycena-remontu)
- Wycena głosowa za granicą: [WalkQuote (App Store)](https://apps.apple.com/us/app/id6763958303), [SnapQuote (Product Hunt)](https://www.producthunt.com/p/snapquote), [Houzz Pro AutoMate](https://www.houzz.com/pro-help/r/automate-ai-voice-commands-on-houzz-pro-app)
- Doświadczenia z wycen głosowych (pomyłki w liczbach): [dev.to — Voice AI for construction estimating](https://dev.to/olivier_ebrahim_1bbaa5877/voice-ai-for-construction-estimating-lessons-from-2000-quotes-in-2026-m18)
- Polskie narzędzia: [Kalkulator Kosztorysu](https://www.instalki.pl/download/android/produktywnosc/kalkulator-kosztorysu/), [Remonix](https://apps.apple.com/lc/app/remonix/id6670722907)

Uwaga: dane o czasie wyceny i jej skróceniu pochodzą od producentów aplikacji i nie są niezależnymi badaniami.

## 14. Pytania do rozmów z wykonawcami (tydzień 0)

1. Jak dziś przygotowujesz wycenę po oględzinach? (Excel, kartka, SMS, program)
2. Ile czasu zajmuje jedna wycena i kiedy ją robisz?
3. W jakiej formie wysyłasz ją klientowi?
4. Czy zdarzały się spory o to, co było w cenie?
5. Czy masz spisany cennik? Czy liczysz materiały za klienta?
6. Czy zapłaciłbyś 79 zł miesięcznie, gdyby wycena trwała 5 minut z telefonu? Jeśli nie, ile?

## 15. Decyzje

### 15.1. Podjęte

- [x] **Rodzaj aplikacji:** aplikacja webowa mobile first (PWA), bez aplikacji natywnej w MVP. Uzasadnienie: klient i tak dostaje wycenę jako stronę, jeden kod zamiast trzech, wykonawca nic nie instaluje, poprawki bez recenzji w sklepach.
- [x] **Stack technologiczny:** jedno repozytorium, jeden język (TypeScript).

| Warstwa | Wybór | Uwagi |
|---|---|---|
| Aplikacja (frontend + API) | Next.js + TypeScript | Strona wyceny dla klienta renderowana na serwerze (szybkie otwarcie z linku w SMS-ie) |
| Silnik (AI + kalkulacja) | Czysty TypeScript w osobnym module (`src/backend/engine/`) | Bez zależności od Next.js; wejście i wyjście opisane schematami |
| Walidacja danych | Zod | Jeden schemat do walidacji odpowiedzi AI i typów w kodzie |
| Baza danych | PostgreSQL (bez Supabase) + Drizzle ORM, migracje drizzle-kit; lokalnie w Dockerze | Produkcyjny hosting bazy w UE do wyboru; przechowywanie nagrań do ustalenia |
| Logowanie | Własna implementacja: kod 6-cyfrowy z e-maila, sesje w bazie, samodzielna rejestracja (e-mail + nazwa firmy) | E-mail przez SMTP (nodemailer), lokalnie Mailpit |
| Struktura kodu | `src/app` (routing), `src/frontend` (UI), `src/backend` (serwer), `src/shared` (wspólne) | Granice warstw pilnowane przez ESLint |
| Hosting | Vercel, funkcje w regionie `fra1` | Region ustawiony jawnie |
| Nagrywanie | MediaRecorder w przeglądarce | Zapis offline przez pamięć przeglądarki (IndexedDB) |
| PDF | Renderowanie tej samej strony wyceny do PDF | Jeden szablon dla strony i PDF |
| Testy | Vitest | Testy kalkulacji i test 15 scenariuszy |
| Środowisko lokalne | Docker (`docker compose`) | Powtarzalne środowisko deweloperskie; sekrety z pliku `.env` przekazywane przy uruchomieniu. Hosting produkcyjny bez zmian (Vercel) |

  Uzasadnienie: jedno repozytorium i jeden deploy, wspólne typy od odpowiedzi AI po UI, wcześniejsze doświadczenie zawodowe w Next.js. Rozważane i odrzucone: full-stack Blazor (wymaga starannego wyboru trybów renderowania strony klienta i więcej konfiguracji hostingu w UE) oraz Next.js + osobny backend w ASP.NET Core (dwa repozytoria, dwa deploye, synchronizacja kontraktu API).

  Konkretne wersje i licencje bibliotek zatwierdzamy przy ich dodawaniu.

### 15.2. Otwarte

- [ ] **Dostawca transkrypcji:** wybór w etapie 1 po testach na nagraniach z polskimi liczbami mówionymi potocznie. Kandydaci: Whisper / gpt-4o-transcribe, ElevenLabs Scribe, Deepgram.
- [ ] **Model AI do rozpoznania zakresu:** porównanie na 15 scenariuszach; wybieramy najtańszy, który przejdzie ≥ 12/15. Kandydaci: Claude Haiku 5.5 i Claude Sonnet 5.5 ze strukturalnym wyjściem (JSON).
- [ ] **Koszt na wycenę:** do policzenia po wyborze dostawców, na podstawie ich aktualnych cenników.
- [ ] **RODO u dostawców AI i transkrypcji:** sprawdzić, gdzie przetwarzają dane, i podpisać z nimi umowy powierzenia (DPA). Notatki głosowe mogą zawierać dane klienta (np. adres), mimo że pola kontaktowe nie trafiają do AI.
- [ ] **Branża startowa:** propozycja — tylko wykończenia wnętrz (łazienki, malowanie, podłogi, gładzie).
- [ ] **Model cenowy:** propozycja do sprawdzenia w rozmowach — darmowe 3 wyceny miesięcznie, potem 49–99 zł/mies.
- [ ] **Domyślne stawki VAT** dla usług remontowych (do potwierdzenia z księgowym).
