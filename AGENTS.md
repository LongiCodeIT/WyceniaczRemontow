<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Baza danych: zwykły PostgreSQL (decyzja z 2026-12-01)

- Używamy **zwykłego PostgreSQL**, a **nie Supabase**. Nie dodawaj pakietów `@supabase/*`, katalogu `supabase/` ani usług Supabase (Auth, Storage, Realtime).
- Lokalnie baza działa jako usługa `db` w `docker-compose.yml`, na oficjalnym obrazie z przypiętą wersją (`postgres:18.7-alpine3.24`), z danymi w nazwanym wolumenie.
- Połączenie przez jedną zmienną `DATABASE_URL` w `.env` (wzór w `.env.example`). Hasło do bazy nigdy w kodzie ani w `docker-compose.yml` w repozytorium.
- Z bazą łączy się **wyłącznie kod backendu** (serwer Next.js). Kod przeglądarki nigdy nie dostaje połączenia ani danych dostępowych.
- **Zmiany schematu tylko przez migracje** zapisane w repozytorium. Nigdy ręcznie na bazie.
- **Izolacja firm w kodzie backendu:** każde zapytanie o dane firmy filtruje po `company_id` z sesji zalogowanego użytkownika, nigdy po wartości przysłanej z przeglądarki.
- Zapytania wyłącznie parametryzowane (lub przez bibliotekę, która je tak buduje). Nigdy sklejanie SQL z danych użytkownika.
- **Biblioteka:** Drizzle ORM + sterownik `pg`. Schemat w `src/backend/db/schema.ts`, połączenie przez `getDb()` z `src/backend/db/client.ts`.
- **Migracje:** `drizzle-kit`. Po zmianie schematu: `npm run db:generate` (tworzy plik SQL w `src/backend/db/migrations/`, commitujemy go), potem `docker compose exec app npm run db:migrate`. Przeczytaj wygenerowany SQL przed uruchomieniem.
- **Logowanie: własna implementacja**, bez biblioteki auth:
  - kody 6-cyfrowe z e-maila; w bazie tylko HMAC kodu (`AUTH_SECRET`), ważność 10 min, maks. 5 błędnych prób, limit wysyłek (1/min, 5/h),
  - sesje w tabeli `sessions`; w ciasteczku `httpOnly` losowy token, w bazie tylko jego SHA-256,
  - odpowiedzi nie zdradzają, czy konto dla adresu istnieje,
  - `src/proxy.ts` sprawdza tylko obecność ciasteczka; prawdziwe sprawdzenie to `requireCurrentUser()` w każdej chronionej stronie i akcji.
- **E-mail:** `nodemailer` przez SMTP; lokalnie Mailpit (`http://localhost:8025`).
- MVP: jeden użytkownik należy do jednej firmy (`users.company_id`).
