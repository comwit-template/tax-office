---
name: open-office
description: Turn the sample tax office (세무회계) site into the owner's own site. Fits the name, colors, copy, tasks, fees, registered tax accountants, staff, weekly timetable, filing dates, contact details, tab titles and share image to the office, connects database and storage, copies everything and the photos into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their office details, asks to fit the site to their office, connect a database or storage ("DB 연동해줘"), receive real consultation requests, edit accountants, hours, tasks, filing dates or photos in the admin, or asks why the admin does not open or a request was not received.
---

# Open the office

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-office`, and
consultation requests stay in their own browser. This skill makes that sample the owner's
office, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with office details, or "우리 세무사 사무소에 맞게 바꿔 줘": fit the site first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:office` succeeds and reports 0 new items (safe to rerun) |
| Admin account | The owner can sign in |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-office/items.ts` and `ledger.ts`. Note what is filled in, what is blank and what still
   says 이븐섬, Even Sum or a placeholder (`제00000호`, `000-00-00000`, `○○`). If the site is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, a short Latin name for the wordmark, every registered accountant's name and 세무사 등록번호, which of them is named
   in the footer, their working days and hours and the tasks they take, other staff and what they do, how long each
   consultation takes, the fees they want to publish (blank is fine), lunch break, closed days, map link, business number, a logo
   and photos if they have any, appointments already taken elsewhere, and the admin email and
   password (step 9). Ask whether any clients have a business year other than January to December or are 면세사업자,
   because the ledger does not cover them. Do not ask again for what was given. If the owner says to decide or
   leaves something open, keep the sample there and list it at the end. Keep working on what
   is already known.
3. **Fit the site to the office.** Change every place in the table below. Then check the filing dates: open the articles and
   the 국세청 schedule in `docs/ledger.md`, compare this year and next year, and update `checkedOn`. Then open the
   home, `/work`, `/people`, `/fees`, `/consult`, `/check` and `/location` at 1440px and 390px.
   `grep -rnE "이븐섬|Even Sum|evensum:" src public docs/brand` must find only the theme comment in
   `globals.css` and the browser storage key.
4. **Say what will happen.** A database and a public file storage will be created, the
   site copied in, and switched to the real one at the end. The setup message or a request
   to connect is the approval for the remaining steps, migration included: go on without
   asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call `setup_database`, then `setup_storage` with `"public": true`, and run
   every returned `nextSteps`. Keep the existing schema, `src/server/db/index.ts`,
   `src/server/storage/index.ts` and `src/lib/image.ts`; do not install a generic
   scaffold over them.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the office.** Run `pnpm seed:office`. It uploads the photos and registers the
   accountants, timetables, questions, filing dates and office details. The sample appointments are made
   up, so they are not copied: every open time starts free. It never overwrites what the
   owner edited.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing, and
   `APP_URL` (the deployed address in `upsert_envs`, `http://localhost:<PORT>` in `.env`).
   Put `SITE_URL` (the deployed address) in `upsert_envs` only. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too. Keep an existing
   secret, since changing it signs everyone out.
9. **Admin account.** The owner chooses the email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD`, run `pnpm admin:create`, which
   removes both lines on success. Never invent or show them.
   See `src/services/admin/.ai.md`.
10. **Block taken times.** Block every appointment already taken elsewhere, leave and
   training in 관리자 → 시간 막기. **Do not switch to live while a time already promised
   elsewhere is still open**: ask about it by name.
11. **Check, then publish.** Locally compare the home, the timetable and the calendar with
   what you checked in step 3 (or the sample). Pick a business shape, mark a filing date, send one request, see the
   shape and the date in 관리자 → 상담 신청, confirm it, cancel it and delete it. Check that the lunch break, a closed day and an
   accountant's day off offer no times. Run `pnpm run validate` and `pnpm test`, commit, push, publish and
   open the live site.

## What to change for the office

Use only what the owner gave. Never invent registration numbers, careers, years, client counts, reviews or
fees; leave out what is unknown and list it at the end. Follow the advertising rules in `AGENTS.md` even when the
owner's own text breaks them, and tell them which sentence you changed.

| What | Where |
| --- | --- |
| Latin and Korean name, contact, address, the accountant in the footer, registration and business numbers | `office` in `src/lib/sample-office/items.ts`. Header, footer and the guide screens follow it |
| Name, tab titles, search descriptions, admin wordmark | `src/lib/seo/site-config.ts` (also the app name) and `buildMetadata` in `src/app/(app)/*/page.tsx` |
| Filing dates, documents to gather, holidays | `src/lib/sample-office/ledger.ts`. Confirm every date at the source first and write the article in `basis`. Add each new year of 설날, 부처님 오신 날 and 추석 to `lunar` |
| Opening hours, lunch, closed days | `hours` in `items.ts`. Closed days already follow the holidays of the ledger; add the office's own days off |
| Interval, clean-up time, notice, months ahead | `booking` in the same object. Times and lengths are multiples of 10 minutes |
| Tasks and consultation length | `tasks`. Keep the first consultation first. `ruleIds` names the filings the office takes care of, so the ledger leads each filing to its task |
| Fees | `feeText`, `fees` and `feeBlank`. The office's own fees only. An empty `price` shows `feeBlank` |
| Registered accountants, their hours and tasks | `members` in the same file. `week({ 1: [at(10), at(19)] })` means Mondays 10:00 to 19:00; a missing day is off |
| People who are not registered | `staff`: name and what they do, without 세무사 or 회계사 |
| What visitors are asked | `questions` in the same file. Never a resident number, password or certificate |
| The way here | `location.steps`: places from far to near with the distance left. `mapUrl` adds a map button |
| Colors | The `:root` block under "이븐섬 테마" in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more |
| Fonts | `@fontsource/old-standard-tt` (the name and figures), imported in `src/app/layout.tsx` and `.storybook/preview.tsx`, and `--font-name`. Korean is Pretendard in `src/app/fonts` |
| Photos | `public/office/`, with a 640px copy named `-s`. Desk and rooms 3:2, the phone desk photo 4:5, accountants 4:5, `paper.webp` a seamless near-white 1:1 texture. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. No client documents, names or numbers in a photo |
| Favicon, app icon | Edit `docs/brand/icon.html`, open it at 1024×1024, save the screenshot and run `pnpm brand:icons <picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| What you see | What to do |
| --- | --- |
| `seed:office` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded files. |
| Photos point to an old storage | Remove `.agents/state/seed-files.json` and run it again before anything is registered. |
| "사무소 정보가 아직 없어요" after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SITE_MODE` out, publish, finish step 7, then switch again. |
| Something did not change on a rerun | Intended: accountants, questions and details the owner edited or deleted are never overwritten. Edit them in the admin. |
| A day or time is missing | Check in this order: the office's hours and closed days, the accountant's timetable, 시간 막기, the length of the task, then the notice time. |
| Admin sign-in fails only on the live site | `APP_URL` must be the exact address the owner opens. |

## Tell the user

- What still uses the sample: photos, texts, registration numbers and fees the owner did not give.
- The live site looks like the one just checked, except that every time not blocked is open.
  Give the full admin address and say where things are: 상담 신청 to confirm requests, 시간 막기 for
  leave and appointments made by phone, 세무사와 시간표, 사무소 정보 for filing dates, hours, tasks, fees and every text.
- Filing dates do not change by themselves. When a law changes or 국세청 extends a deadline, edit them in 사무소 정보 and
  change the checked date. Every summer add next year's 설날, 부처님 오신 날 and 추석 from the 월력요항.
- Nobody is notified automatically. The owner opens 상담 신청, confirms, and calls or texts the
  visitor. There is no online payment.
- Names and phone numbers stay until deleted; the consent text promises one year after the consultation, so clear old
  requests with 개인정보까지 완전히 지우기.
- Advertising is the office's responsibility. Ask them to read every text once more and to check the final text of the
  국세청 고시 before opening.

## Do not

- Do not switch to live before step 7 succeeds.
- Do not edit `src/lib/sample-office` to change a live site. Use the admin.
- Do not delete `src/lib/sample-office` or `public/office`: stories and tests use them.
- Do not edit `tests/nts-schedule.ts` to make a test pass.
- Do not remove the primary key of `resource_slots` or write a request without its slots:
  it is what stops double booking.
