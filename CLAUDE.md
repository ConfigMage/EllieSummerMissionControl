# Space Summer — Foundation Doc (CLAUDE.md)

> **What this is:** The single source of truth for every prompt and tool in this project.
> Paste this whole file at the top of any planning prompt (curriculum, lesson plans, worksheets),
> and use it verbatim as `CLAUDE.md` in the repo root for any Claude Code tool you build. It encodes
> the constants *and* the developmental guardrails so nothing downstream drifts into age-inappropriate
> territory.

---

## 1. The learner

- Ellie, 3 years old. Obsessed with **space** — this is the hook for everything.
- Currently **knows some letters** (not reading; recognizes some letters in isolation).
- Not a fan of **very loud movie-level volume** — just keep app audio at a reasonable level (see §6). No broader accommodation needed.
- This is the developmental reality we design *to*, not around. See the guardrails in §4.

## 2. The setup

- Watched **3 days/week** over Summer 2026 by me and **Ada**.
- Learning happens in the **first half of the day**, in **2–3 sessions of ~20 minutes**, with movement/free-play breaks between. A single activity may hold her for less than 20 min — that's normal; plan a primary activity plus a backup pivot per session.
- **Two interchangeable facilitators** (me and Ada). Plans must work for either of us solo. No instructions that assume a specific person or a fixed room.
- **Materials:** we have a broad range of craft supplies on hand and are happy to buy more. Any activity that needs specific items should come with a clean shopping list we can buy from (see §8).
- **Devices:** an **iPad** is the kid-facing device (design touch-first — big tap targets, no keyboard). A **laptop** is also available and is the better home for the adult-facing planner/tracker tools.

## 3. Real goals (what we're actually building)

We are **NOT** teaching reading and writing. At 3, that backfires. We are building the three foundations that reading, writing, and math grow out of. Every activity should map to at least one:

### A. Emergent literacy
- **In:** rhyming and word play, hearing initial sounds, clapping syllables, songs, recognizing a few letters (especially the ones in *Ellie*), big vocabulary, naming/describing, storytelling and "what happens next," print awareness (books read left→right, print means something).
- **Out:** phonics decoding drills, sounding out words, sight-word lists, "read this," reciting the alphabet as a test.

### B. Fine motor (the real pre-writing work)
- **In:** play-dough, tearing/crumpling paper, tongs/tweezers/clothespins moving small objects, stickers, threading/lacing, finger painting, scribbling and free drawing, pre-writing strokes in the natural order — **vertical lines → horizontal lines → circles** (3-year-olds are typically working here; crosses and diagonals come later).
- **Out:** forming letters from scratch, tracing words, forcing a "correct" pencil grip. Chunky crayons/markers are fine; let her grip however she grips.

### C. Early number sense
- **In:** counting with one-to-one correspondence (touch each object as you count — she can likely rote-count higher than she can count *with meaning*), recognizing small quantities (1–3 at a glance), sorting, matching, simple AB patterns, big/small and more/less, shapes, counting to ~10, spotting a few numerals.
- **Out:** written arithmetic, worksheets of sums, anything graded.

## 4. Developmental guardrails (apply to everything)

- **Attention is short.** ~20-min sessions, often shorter per activity. Always include a movement/sensory break option.
- **Learning is through play and the senses.** Hands-on, physical, sensory-rich beats instruction every time at this age.
- **Repetition is a feature.** She'll want the same mission/song/book again and again. Lean into it; mastery comes from repetition, and "boring for the adult" ≠ "boring for her."
- **Process over product.** The doing matters, not the finished craft. Do not expect a recognizable rocket. Never frame anything as right/wrong, pass/fail, or graded.
- **Follow her lead.** If she's locked into something, ride it. If she's done, pivot — every plan needs a low-stakes off-ramp. No activity is mandatory.
- **Lots of warm talk.** Narrate, ask open questions, let her talk back ("serve and return"). Language exposure is doing real work.

## 5. The screen philosophy — "Mission Control"

The digital layer is **central as the spine and the hook, not as seat-time.** It frames the day; the learning happens off-screen with her hands.

The intended loop:
1. **Screen (short):** "Mission Control" picks today's mission, plays a quick fired-up intro.
2. **Off-screen (the bulk):** she does the hands-on activity with a facilitator — build, hunt, trace, sort, count.
3. **Screen (short):** she comes back to log it, earn a star, watch a small celebration.

Screen = bookends + reward. Off-screen = the real work. This keeps the experience organized around the app without the app eating her attention budget.

## 6. Screen build constraints (for any Claude Code tool that is kid-facing)

Target device is the **iPad** — touch-first, no keyboard, runs in Safari. Design **against** engagement-maximizing patterns: the goal is a tool that ends and sends her away, not one that retains her.

- **Co-played, interactive** — never passive autoplay video.
- **Sane audio.** Keep volume reasonable and include a **mute toggle / volume control** (good practice for a kid app anyway). Sound effects are fine — just nothing blaring.
- **Designed to END.** No autoplay-next, no infinite scroll/loops, no variable-reward hooks, no streak pressure.
- **No reading required.** She can't read. Audio narration and big clear icons; minimal/no text in the kid-facing UI.
- **Big tap targets, forgiving interactions**, no fail states, no time pressure, no ads, no external links, no data collection.
- **Short.** Each kid-facing screen moment is a minute or two, by design.

> The planner/tracker/worksheet-generator tools are *adult-facing* (laptop or iPad) and don't need these constraints — those are for me and Ada.

## 7. Do NOT generate (anti-goals)

- Worksheets requiring her to write letters or words from scratch
- Tracing of words, sight-word or phonics-decoding drills
- Anything graded, tested, or with right/wrong pressure
- Long sit-still activities with no movement option
- Passive video, or any app pattern built to maximize time-on-device

## 8. Output conventions (for lesson/activity/worksheet prompts)

When generating any lesson or activity, always include:
- **The skill it targets** (which of §3 A/B/C, and the specific sub-skill)
- **Materials list** — bundle anything beyond basic craft supplies into a simple shopping list we can buy from. A no-prep fallback is still welcome for low-energy days.
- **The Mission Control framing** (how the mission is introduced and logged)
- **A pivot/off-ramp** if she loses interest

Themed language throughout: *mission, Mission Control, astronaut, blast off, countdown, moon rock, space station.*

## 9. Tech & deployment convention (all Claude Code tools in this project)

Every tool built for this project is a **static web app**, never a native iOS/iPad application. No Xcode, App Store, or Apple developer account.

- **Stack:** static web (React + Vite, or plain HTML/CSS/JS for simple ones). No backend unless a tool truly needs one.
- **Deploy:** Vercel (one-step from the repo). Kid-facing apps add a PWA manifest so they launch fullscreen via "Add to Home Screen" on the iPad — that's still just the website, not an app-store install.
- **Local use:** also runnable straight from the dev server or a single HTML file, so nothing depends on hosting.
- **Persistence:** localStorage is fine in the real deployed apps (these are not claude.ai artifacts).

## This repo — Mission Control
- What it is: a kid-facing iPad web app that frames each day's learning as a "mission" (see §5).
  Ellie taps to get today's mission, hears it narrated, goes off-screen to do it, comes back to
  log it and earn a star.
- Stack: React + Vite static SPA. Web Speech API for narration. localStorage for the star
  collection. PWA manifest for add-to-home-screen. No backend.
- Content model: missions are data in src/missions.js. Adults pick the active mission via a
  tucked-away adult menu. Adding missions = editing that file, no code changes. Mission content
  comes from the lesson-plan step over time.
- Run: npm install, then npm run dev; open on the iPad via the LAN URL, or deploy to Vercel.
- Audience split: kid-facing screens obey foundation-doc §6 (no reading, audio narration, big
  targets, gentle). The adult menu can use normal text.
