# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Stan projektu

Etap 1: Next.js 16 (App Router, `src/`, TypeScript, ESLint, CSS Modules, npm), Docker (aplikacja, PostgreSQL, Mailpit), logowanie i rejestracja kodem z e-maila. Funkcji wyceny jeszcze nie ma. Nie zgaduj komend, których nie ma w `package.json`.

Projekt jest realizowany przez jedną osobę, która uczy się na nim całego procesu. Przy nowych tematach najpierw wyjaśnij podejście, potem pisz kod.

## Komendy

```bash
docker compose up --build -V                # aplikacja (:3000), PostgreSQL (:5432), Mailpit (:8025)
docker compose down                         # zatrzymanie (dane bazy zostają w wolumenie pgdata)
docker compose exec app npm run db:migrate  # zastosowanie migracji do bazy w Dockerze

npm run db:generate  # nowa migracja SQL po zmianie src/backend/db/schema.ts
npm run build        # build produkcyjny
npm run lint         # ESLint (pilnuje też granic warstw, zob. „Struktura projektu”)
npm run typecheck    # next typegen (typy tras, np. LayoutProps) + tsc --noEmit
npm test             # Vitest, jednorazowo (testy: src/**/*.test.ts, obok testowanego pliku)
npm run test:watch   # Vitest w trybie obserwowania zmian
```

Vitest jest w wersji 4, bo wersja 5 wymaga Node 22+ (lokalnie jest Node 20). Testy działają w środowisku `node`, bez bazy danych: zależności (baza, `cookies()`, `after()`) zastępuj przez `vi.mock`. Pakiet `server-only` jest w testach podmieniony na pusty moduł (`vitest.config.mts`). `.env` tworzy właściciel projektu na podstawie `.env.example`.

Next.js 16 ma w `next.config.ts` włączone `cacheComponents` i `partialPrefetching`. Komponent czytający ciasteczka lub sesję (`cookies()`, `getCurrentUser()`) musi być w `<Suspense>`. Przed pisaniem stron i pobierania danych sprawdź dokumentację w `node_modules/next/dist/docs/` (zob. `AGENTS.md`).

## Struktura projektu

Frontend i backend są rozdzielone na poziomie katalogów w `src/`. Granice pilnuje ESLint (`no-restricted-imports` w `eslint.config.mjs`).

```
src/
├─ app/        Routing Next.js (page.tsx, layout.tsx). Cienka warstwa: składa ekrany z frontend/
│              i pobiera dane z backend/. Bez logiki biznesowej i bez stylów.
│              (public)/ — strony bez logowania, (contractor)/ — strony wymagające sesji.
├─ frontend/   UI: komponenty React i CSS Modules.
│              components/ — wspólne elementy (Button, TextField, Alert),
│              features/<obszar>/ — ekrany i formularze danego obszaru, styles/ — style globalne.
├─ backend/    Kod tylko serwerowy (import "server-only"): baza, logowanie, e-mail, logika biznesowa.
│              db/ (schemat, klient, migracje), auth/, accounts/, mail/; później engine/ (AI + kalkulacja).
│              Pliki actions.ts ("use server") to jedyne wejście frontendu do backendu.
├─ shared/     Kod wspólny bez zależności od innych warstw: schematy Zod, typy, ścieżki (routes.ts).
└─ proxy.ts    Optymistyczne przekierowanie niezalogowanych (dawny middleware).
```

| Warstwa | Może importować |
|---|---|
| `app/` | `frontend/`, `backend/`, `shared/` |
| `frontend/` | `shared/` oraz wyłącznie `backend/**/actions.ts` |
| `backend/` | `shared/` |
| `shared/` | nic z powyższych |

Importy między warstwami zawsze przez alias `@/…`, nie ścieżkami względnymi.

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
- Przed pull requestem muszą przechodzić: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
- Nie twórz pull requestów, nie merguj i nie usuwaj gałęzi bez mojej prośby.

### Zależności
- **Nie instaluj żadnej biblioteki bez pytania.** Przed instalacją podaj: nazwę, po co jest, licencję, czy jest aktywnie utrzymywana, i czy nie wystarczy to, co już jest w projekcie.
- Tylko dojrzałe, popularne pakiety na licencjach MIT, Apache-2.0 lub BSD. Żadnych pakietów mało znanych, porzuconych, o podejrzanych nazwach (literówki popularnych nazw) ani na licencjach copyleft.
- Nie podnoś wersji głównych (major) bez pytania. Wersje zapisuj w lockfile i commituj lockfile.

### Sekrety
- Klucze API, hasła i tokeny trzymaj **wyłącznie w pliku `.env`**. Nigdy w kodzie, testach, `docker-compose.yml`, `Dockerfile` ani w dokumentacji.
- **Nie czytaj, nie wypisuj i nie edytuj pliku `.env`.** Jeśli potrzebna jest nowa zmienna, dodaj ją do `.env.example` z pustą wartością i komentarzem, do czego służy, a mnie poproś o uzupełnienie `.env`.
- `.env` musi być w `.gitignore` i `.dockerignore`. `.env.example` jest w repozytorium.
- Klucze serwerowe (AI, transkrypcja, `DATABASE_URL`) nigdy nie trafiają do kodu przeglądarki. W Next.js nie dodawaj im prefiksu `NEXT_PUBLIC_`.
- Jeśli zauważysz sekret w kodzie lub historii gita, natychmiast mnie poinformuj.

### Bezpieczeństwo aplikacji
- Waliduj każde wejście od użytkownika i każdą odpowiedź AI (Zod).
- Do bazy tylko zapytania parametryzowane. Wykonawca widzi wyłącznie dane swojej firmy: każde zapytanie filtruje po `company_id` z sesji (szczegóły w `AGENTS.md`).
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
- **Dane w UE:** produkcyjna baza PostgreSQL i pliki w regionie UE (dostawca do wyboru), funkcje Vercel w regionie `fra1`.

## Architektura (decyzje w spec.md, sekcja 15.1, i w AGENTS.md)

Jedno repozytorium, TypeScript wszędzie:

- **Next.js:** UI wykonawcy, API (Route Handlers / Server Actions), strona wyceny dla klienta renderowana na serwerze (otwierana z linku w SMS-ie, musi ładować się szybko).
- **`src/backend/engine/`:** silnik w czystym TypeScripcie, **bez zależności od Next.js i Reacta**. Transkrypcja, wywołanie AI, walidacja (Zod), kalkulacja, lista materiałów. Wejście i wyjście opisane schematami Zod, które są też typami dla UI.
- **PostgreSQL + Drizzle** (bez Supabase, zob. `AGENTS.md`): lokalnie w Dockerze; własne logowanie kodem jednorazowym z e-maila (bez haseł); przechowywanie nagrań do ustalenia.
- **Vitest:** testy jednostkowe kalkulacji oraz zestaw 15 scenariuszy (evals) porównujący wynik AI z oczekiwaną listą pozycji. Scenariusz przechodzi, gdy zgadzają się pozycje, a ilości mieszczą się w ±10%. Każda zmiana promptu wymaga ponownego uruchomienia evals.
- **PWA:** manifest + service worker; nagrania bez zasięgu zapisywane w IndexedDB i wysyłane po odzyskaniu połączenia.

Dostawca transkrypcji i modelu AI nie jest jeszcze wybrany (spec.md, 15.2). Nie zakładaj konkretnego SDK, dopóki decyzja nie zostanie zapisana w specyfikacji.

## Dane testowe

Fikcyjna firma „Remonty Przykładowe”. Cennik, normy zużycia i scenariusze mają trafić do `data/sample/`. W przykładach używaj domen typu `example.com`, nie prawdziwych.
