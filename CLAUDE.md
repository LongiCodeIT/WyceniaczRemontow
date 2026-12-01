# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Stan projektu

Początek etapu 1: jest pusty szkielet Next.js 16 (App Router, `src/`, TypeScript, ESLint, CSS Modules, npm) i środowisko deweloperskie w Dockerze. Funkcji aplikacji jeszcze nie ma. Nie zgaduj komend, których nie ma w `package.json`.

Projekt jest realizowany przez jedną osobę, która uczy się na nim całego procesu. Przy nowych tematach najpierw wyjaśnij podejście, potem pisz kod.

## Komendy

```bash
docker compose up --build   # środowisko deweloperskie w Dockerze (http://localhost:3000)
docker compose down         # zatrzymanie

npm run dev        # serwer deweloperski bez Dockera
npm run build      # build produkcyjny
npm run lint       # ESLint
npm run typecheck  # next typegen (typy tras, np. LayoutProps) + tsc --noEmit
```

Testów (Vitest) jeszcze nie ma. Dopisz ich komendy tutaj, gdy powstaną.

Next.js 16 ma w `next.config.ts` włączone `cacheComponents` i `partialPrefetching` (domyślne ustawienia szablonu). Przed pisaniem stron i pobierania danych sprawdź dokumentację w `node_modules/next/dist/docs/` (zob. `AGENTS.md`).

## Zasady pracy (obowiązkowe)

### Zmiany w kodzie
- **Nigdy nie commituj ani nie pushuj samodzielnie.** Commit tylko na wyraźną prośbę. Wcześniej pokaż listę zmienionych plików i proponowaną wiadomość commita.
- **Zapytaj przed każdą poważną zmianą** i poczekaj na akceptację. Poważna zmiana to m.in.: zmiana schematu bazy lub migracja, zmiana schematu JSON z AI albo promptu, zmiana logiki kalkulacji, zmiana uwierzytelniania lub uprawnień, zmiana konfiguracji Dockera, CI/CD lub deployu, usuwanie plików, zmiana struktury katalogów, zmiana wielu plików naraz.
- Przy takiej zmianie najpierw przedstaw krótki plan: co, dlaczego, które pliki, jakie ryzyko.
- Pracuj zgodnie z sekcją „Workflow gita” poniżej.

### Workflow gita
- **`main`**: gałąź główna, zawsze stabilna. Zmiany trafiają na nią **wyłącznie przez pull request z `dev`**. Nigdy nie commituj ani nie merguj bezpośrednio do `main`.
- **`dev`**: gałąź deweloperska. **Wszystkie** gałęzie robocze tworzysz od aktualnego `dev` i wracają do `dev` przez pull request.
- Nazwy gałęzi roboczych: `feat/...` (funkcja), `fix/...` (błąd), `chore/...` (konfiguracja, zależności, porządki). Np. `feat/price-calculation`.
- Przed rozpoczęciem pracy: `git switch dev && git pull`, potem `git switch -c feat/...`.
- Przed pull requestem muszą przechodzić: `npm run lint`, `npm run typecheck`, `npm run build` (i testy, gdy powstaną).
- Nie twórz pull requestów, nie merguj i nie usuwaj gałęzi bez mojej prośby.

### Zależności
- **Nie instaluj żadnej biblioteki bez pytania.** Przed instalacją podaj: nazwę, po co jest, licencję, czy jest aktywnie utrzymywana, i czy nie wystarczy to, co już jest w projekcie.
- Tylko dojrzałe, popularne pakiety na licencjach MIT, Apache-2.0 lub BSD. Żadnych pakietów mało znanych, porzuconych, o podejrzanych nazwach (literówki popularnych nazw) ani na licencjach copyleft.
- Nie podnoś wersji głównych (major) bez pytania. Wersje zapisuj w lockfile i commituj lockfile.

### Sekrety
- Klucze API, hasła i tokeny trzymaj **wyłącznie w pliku `.env`**. Nigdy w kodzie, testach, `docker-compose.yml`, `Dockerfile` ani w dokumentacji.
- **Nie czytaj, nie wypisuj i nie edytuj pliku `.env`.** Jeśli potrzebna jest nowa zmienna, dodaj ją do `.env.example` z pustą wartością i komentarzem, do czego służy, a mnie poproś o uzupełnienie `.env`.
- `.env` musi być w `.gitignore` i `.dockerignore`. `.env.example` jest w repozytorium.
- Klucze serwerowe (AI, transkrypcja, `service_role` Supabase) nigdy nie trafiają do kodu przeglądarki. W Next.js nie dodawaj im prefiksu `NEXT_PUBLIC_`.
- Jeśli zauważysz sekret w kodzie lub historii gita, natychmiast mnie poinformuj.

### Bezpieczeństwo aplikacji
- Waliduj każde wejście od użytkownika i każdą odpowiedź AI (Zod).
- Do bazy tylko zapytania parametryzowane lub klient Supabase. Włączone Row Level Security: wykonawca widzi wyłącznie dane swojej firmy.
- Link do wyceny dla klienta musi być długim, losowym tokenem, niemożliwym do odgadnięcia.
- Nie loguj danych osobowych (imion, telefonów, adresów, treści transkrypcji).

## Środowisko lokalne: Docker

Środowisko deweloperskie uruchamiamy w Dockerze (`docker compose`), żeby było powtarzalne. Zasady:
- Obrazy tylko oficjalne, z przypiętą wersją (np. `node:<wersja>-alpine`), nigdy `latest`.
- Sekrety przekazywane w czasie uruchomienia (`env_file: .env`), nigdy przez `ARG` ani `ENV` w `Dockerfile`, bo zostają w warstwach obrazu.
- Kontener aplikacji uruchamiany jako użytkownik inny niż `root`.
- Zmiany w `Dockerfile` i `docker-compose.yml` wymagają mojej zgody.

Jak to jest zbudowane:
- `Dockerfile.dev` służy **tylko do developmentu** (obraz `node:24.23.0-alpine3.24`, użytkownik `node`). Obraz produkcyjny to osobna decyzja.
- `docker-compose.yml` montuje cały katalog projektu do `/app`, więc zmiany w kodzie widać od razu (hot reload).
- `node_modules` i `.next` są w osobnych wolumenach kontenera, a nie z hosta (system macOS vs Linux w kontenerze).
- **Po zmianie `package.json` / `package-lock.json`** przebuduj obraz i odnów wolumeny: `docker compose up --build -V`. Bez `-V` kontener zostanie przy starych `node_modules`.
- `.env` jest wczytywany przy starcie, jeśli istnieje (`required: false`).

## Źródła prawdy

- `docs/spec.md`: specyfikacja MVP (wersja 2). Zakres, przepływ, schemat JSON z AI (8.3), kalkulacja (8.5), scenariusze testowe i kryteria sukcesu (10), etapy z punktami decyzji (11), decyzje podjęte i otwarte (15). Przed implementacją funkcji przeczytaj odpowiednią sekcję.
- `mockups/index.html`: klikalne makiety wszystkich ekranów w jednym pliku (HTML/CSS/JS, bez zależności). Każdy ekran to `<section class="view" data-view data-title data-group>`, nawigacja budowana z tych atrybutów, przejścia przez `data-goto`. Przykładowe dane (łazienka 2,0 × 1,8 m, 7 749,00 zł brutto) są spójne liczbowo i mają posłużyć jako pierwszy test kalkulacji.
- `docs/analiza-rynku.md`: dane o rynku lokalnym (Siedlce / Węgrów / Sokołów Podlaski).
- `README.md` opisuje jeszcze koncepcję z wersji 1 (formularz dla klienta). Obowiązuje `docs/spec.md`.

## Produkt w skrócie

Aplikacja webowa (PWA, mobile first) dla wykonawcy remontów: po oględzinach nagrywa notatkę głosową lub wkleja tekst, AI dopasowuje opis do pozycji z **jego** cennika, kod liczy wycenę i listę materiałów, wykonawca poprawia i udostępnia klientowi link do wyceny z przyciskiem akceptacji.

## Niezmienniki architektury

- **AI rozpoznaje zakres i ilości, ceny liczy kod.** Model zwraca wyłącznie JSON zgodny ze schematem (pozycje cennika, ilości, cytat źródłowy, `missing_info`, `unmatched`). Kalkulacja ceny i materiałów jest deterministyczna i nigdy nie trafia do modelu.
- **Odpowiedź AI jest niezaufana:** walidacja schematem, a `price_item_id` spoza cennika firmy powoduje odrzucenie.
- **Human in the loop:** żadna wycena nie trafia do klienta bez zatwierdzenia przez wykonawcę.
- **Dane kontaktowe klienta nie trafiają do AI.** Są przechowywane w osobnych polach.
- **Dane w UE:** Supabase we Frankfurcie, funkcje Vercel w regionie `fra1`.

## Planowana architektura (decyzja w spec.md, sekcja 15.1)

Jedno repozytorium, TypeScript wszędzie:

- **Next.js:** UI wykonawcy, API (Route Handlers / Server Actions), strona wyceny dla klienta renderowana na serwerze (otwierana z linku w SMS-ie, musi ładować się szybko).
- **`src/engine/`:** silnik w czystym TypeScripcie, **bez zależności od Next.js i Reacta**. Transkrypcja, wywołanie AI, walidacja (Zod), kalkulacja, lista materiałów. Wejście i wyjście opisane schematami Zod, które są też typami dla UI.
- **Supabase:** PostgreSQL, przechowywanie nagrań, logowanie kodem jednorazowym z e-maila (bez haseł).
- **Vitest:** testy jednostkowe kalkulacji oraz zestaw 15 scenariuszy (evals) porównujący wynik AI z oczekiwaną listą pozycji. Scenariusz przechodzi, gdy zgadzają się pozycje, a ilości mieszczą się w ±10%. Każda zmiana promptu wymaga ponownego uruchomienia evals.
- **PWA:** manifest + service worker; nagrania bez zasięgu zapisywane w IndexedDB i wysyłane po odzyskaniu połączenia.

Dostawca transkrypcji i modelu AI nie jest jeszcze wybrany (spec.md, 15.2). Nie zakładaj konkretnego SDK, dopóki decyzja nie zostanie zapisana w specyfikacji.

## Dane testowe

Fikcyjna firma „Remonty Przykładowe”. Cennik, normy zużycia i scenariusze mają trafić do `data/sample/`. W przykładach używaj domen typu `example.com`, nie prawdziwych.
