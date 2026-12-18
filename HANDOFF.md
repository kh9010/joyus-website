# Handoff: joyus-website (joyus.studio)
Last updated: 2026-12-18. Written from the repo as it stands on `main`; `CLAUDE.md` is the detailed manual and wins on any conflict.

## Current goal
The new website is live on joyus.studio since 2026-12-18 (PR #142, `dev` into `main`). Now: keep it right, and work through what the review of the live site found (below).

## Where things stand
- Live: the website in `site/` (13 pages and a not-found page) plus `motion-jigsaw/privacy/`, on Netlify from `main`. Merge to `main` = live in a minute or two.
- The coming-soon page that was live until the launch is still in the repo root (`index.html`, `404.html`, `cs/`). Nothing publishes it to joyus.studio any more. `CLAUDE.md` still describes it as the live site in places ("What is live", "Updating the live page"): that part is history, not yet rewritten.
- The launch checklist (`studies/sitemap/launch.json`, ticks in `launch-ticks.json`) was not filled in before the launch: the go was Kahran and Divya in WhatsApp on 17 December. The case study approvals and the launch-day lines on it are still open.
- The old site (case studies, podcast pages, essays, comics) was removed 2026-10-13 (PR #15). Last full-site commit: `5247822`.
- `motion-jigsaw/privacy/` is referenced from app store listings. Never move, rename or delete it (rule in `CLAUDE.md`).
- Studies are in `studies/` (on `main` too since the launch, never published). `studies/HANDOFF.md` holds the design decisions; its first lines still say the coming-soon page is live.
- Other `.md` docs at root (`PENDING-WORK.md`, `WEBSITE-DIRECTION.md`, positioning notes) describe the old site or the rebuild. `PENDING-WORK.md` is dated 2026-06-03 and says so in its banner. Treat as history.

## Moving to Netlify (started 2026-12-17)
Kahran and Divya's launch checklist: "joyus.studio moved from GitHub to Netlify, then the repo made private". joyus.studio is on Netlify since step 3. GitHub Pages stays on as the way back until step 4. Since the launch that way back shows the old coming-soon page from the repo root, not the new website.
1. Done: the project `joyus-studio` on Kahran's "joy us" Netlify team, at https://joyus-studio.netlify.app. (The contact form, `joyus-say-hi`, is on Divya's own team and stays there.)
2. Done: "joy us" is on the Personal plan (the free plan takes every site on the team offline when credits run out, and puts a Netlify badge on every page), the badge is off, and the repo secret `NETLIFY_AUTH_TOKEN` is set. The token is Kahran's and runs out about 2027-12-17: publishing then stops, the site stays online. Make a new one in Netlify and run `gh secret set NETLIFY_AUTH_TOKEN -R kh9010/joyus-website`.
3. Done 2026-12-17: joyus.studio is on Netlify. In Squarespace DNS: `A` for `@` is `75.2.60.5`, `CNAME` for `www` is `joyus-studio.netlify.app`; MX and TXT unchanged. Netlify renews the certificate itself. To go back: the four GitHub `A` records (185.199.108.153 to 185.199.111.153) and `www` to `kh9010.github.io`.
4. Open: after a few quiet days, make the repo private. On GitHub's free plan that takes GitHub Pages down, so it is also the end of the way back.

How it works: `.github/workflows/netlify.yml` sends the files on every merge to `main`, and gives a pull request into `main` its own test address. `deploy/build.mjs` holds the list of what is published; anything not listed (notes, scripts, PDFs) stays out. `node deploy/check.mjs <address>` compares what is online with the repo, privacy page included. That list is `site/` and the privacy page, on `main` and on `dev`.

## The dev version (2026-12-17, Kahran)
https://dev--joyus-studio.netlify.app is the website as it stands on the branch `dev`: `site/` plus the privacy page from `main`. A merge to `dev` updates it; joyus.studio is not touched. It is where a change is looked at before it goes live.
- To bring Divya's latest over: `gh pr create -B dev -H divya-dec08-homepage`, then `gh pr merge --merge`. **No `--delete-branch` there**: that branch is where the work happens. The pull request has its own test address to look at first.
- **Merging `dev` into `main` puts it on joyus.studio** (`gh pr create -B main -H dev`, wait for the green check, `gh pr merge --merge`, never `--delete-branch`). Confirm with Kahran or Divya first. There is no switch to remember: `deploy/build.mjs` takes `noindex` off the pages only in the copy a merge to `main` sends to joyus.studio, and `deploy/check.mjs https://joyus.studio` fails if any page still carries it. To run that check by hand, build as the workflow does: `GITHUB_ACTIONS=1 GITHUB_EVENT_NAME=push GITHUB_REF_NAME=main node deploy/build.mjs` (a build from any branch but `main` is a closed test copy and will not match).
- To take a merge back: revert its pull request on `main`.
- Anyone with the address can open it. Its pages ask search engines to stay out, and visits are counted on joyus.studio only.
- The Say hi form does not send from there: its service accepts joyus.studio and localhost only.

## Rules visible in the repo
- Work on a personal branch (`divya-<mmmDD>-<task>` or `kahran-<mmmDD>-<task>`); never commit to `main` directly.
- Merge on the remote via PR (`gh pr create -B main`, `gh pr merge --merge --delete-branch`); never merge locally.
- Confirm before merging anything outward-facing.
- Use the analytics property named in `CLAUDE.md`; it warns off two others.
- Founder names and transcript wording are used as written, never "fixed" (`CLAUDE.md`).

## Workspace state
- Static; no build, no package.json. `node studies/server.cjs`: http://localhost:8794/ is the website, http://localhost:8794/studies/ the studies.
- What every page repeats (top bar, Say hi, footer, the top of the page) is kept once in `site-parts/` and written into the pages by `node site-parts/stamp.mjs`; `--check` says what is out of date.
- `site/shared/copy.js` (18 Dec): a click on hello@joyus.studio copies the address and says "Copied"; it is loaded from the footer part.
- `cs/`, root `index.html` and `404.html`, `styles.css`, `_partials/`, `scripts/`: the coming-soon page and the old site. History; not published.

## Verification
`node deploy/build.mjs && node deploy/check.mjs <address>` checks the files online. Expected: `PASS <address>: 255 files as in the repo, 14 pages, the privacy page opens, notes are not served` (the count moves with `site/`). Studies have `studies/verify.cjs`. The Say hi form was tested on joyus.studio on 18 December: three test messages reached hello@joyus.studio.

## Open questions
- Whether the old-site scripts and docs should be archived: unknown.

## Found by the review of the live site (18 December), not yet fixed
Five reviewers and two checkers went over joyus.studio after the launch. Confirmed, in order of weight:
- Old addresses from the old site (`/about.html`, `/services.html`, `/say-hi.html`, `/podcast.html`, `/work/<name>.html`, `/comics/` and others) show the not-found page; there is no `_redirects` file.
- Homepage: after Pause, choosing a project, a category or an answer starts the rotation again about 15 seconds later while the button still says Play (`site/shared/rotation.js` `hold()`).
- Contrast below the 4.5:1 minimum: the chosen answers in cyan (2.2:1) and pink (3.1:1), the project tags `#98a0ab` (2.6:1), Pratham's "From the survey" (4.4:1). Fixing these changes the look, so they are Divya's to decide.
- Say hi: keyboard focus falls to the top of the page after sending; an address like `name@company` is refused with only "try again".
- `deploy/check.mjs` looks for `noindex` only when the address is exactly joyus.studio, and the workflow hands it the deploy's own address, so that test never runs after a real publish. `main` has no branch protection, and a failed check after a publish leaves that version online.
- `CLAUDE.md`, `studies/HANDOFF.md` (lines 3 and 7) and the comment at the top of `deploy/build.mjs` still describe the time before the launch.
Not tested by anyone: Safari, Firefox, real phones, a real screen reader.
