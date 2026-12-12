# FocusGarden — Design

FocusGarden is a focus companion: start a timed focus session, and each
completed session grows a plant in a virtual garden. It carries a
simple task list for today, a focus streak, and an AI focus coach that
gives general productivity tips. This file is the design source of
truth for the app. The Figma step was skipped for this detached build
run; the parent publishing run can create the Figma file from this
document.

## Distinct identity

- Layout structure: home leads with a large circular timer dial in the
  centre of the screen (a marigold progress ring around big Poppins
  numerals and a sprout mark that fills as the session progresses).
  Below the dial sit the session length chips and the start control;
  the task list for today and a horizontal garden strip of grown
  plants follow on the same scroll.
- Navigation pattern: a TOP segmented control (Focus | Tasks | Garden
  | Coach) with a settings gear at its right end. There is NO bottom
  tab bar anywhere in the app.
- Hero treatment: typographic hero (huge Poppins headline "Grow your
  focus.") beside the sprout mark. No photo hero, no frosted panel
  over a photo.
- Card shapes: warm paper cards at 28px radius on the paper ground,
  thin forest line borders, soft warm shadows. Garden plants sit in
  marigold tinted arch tiles in a wrapping grid.
- Display font: Poppins 700/800 via @expo-google-fonts/poppins, used
  for headlines, screen titles, the timer numerals and big numbers.
- Palette: light warm paper background #FFF8EC, deep forest green
  #1E5631 (primary), marigold #E9A426 (accent, timer ring, demo
  badges), ink #22301F, soft paper surfaces #FFFDF7 and #F3EAD3.
- Refresh motif: a sprout growing. Pull to refresh on native and the
  header sprout button on web both run the same animation: the sprout
  mark scales and its leaves fill as the refresh runs, then content
  settles with a spring.

## Distinctness against the previous apps

- Against SleepTide (dark indigo #1B2140, Playfair Display serif,
  flat dark bottom tab bar, vertical night timeline home, moon fill
  refresh): FocusGarden is light, warm and paper textured in feel,
  uses a geometric sans (Poppins), a top segmented control instead of
  any bottom bar, a centred circular timer dial instead of a
  timeline, and a growing sprout instead of a filling moon. No screen
  could be mistaken for a SleepTide screen.
- Against WaterWise (teal, Outfit, top segmented control, wave
  circle): FocusGarden shares only the top segmented placement; its
  palette (forest green and marigold on warm paper), font (Poppins),
  centre timer dial, plant grid and sprout motif are all its own.

## Screens and flow

Splash (warm paper, sprout mark) → Welcome gate (Continue with
Google; Create account with name, email, password and confirm;
Log in with Forgot password; Continue without an account, guest for
this visit only) → Focus (timer dial home) → Tasks (today list, add,
tick, remove, start fresh) → Garden (grown plants grid, totals,
streak) → Coach (one productivity tip, DEMO or LIVE AI labelled) →
History (finished sessions and reuse) → Settings (profile editor,
demo data, history with clear, help and about) → Help (questions and
answers). Empty states: empty task list, empty garden, no coach tip
yet, no history yet, each with a plain next step. Error states: form
validation messages in place on Welcome, Tasks and Settings; the
coach never freezes (bouncing dots while working, demo fallback when
the service does not answer).

## Animation plan

Reanimated spring press compression (scale about 0.95 with overshoot)
on every tappable element, light haptics on primary actions, selector
chips pop when selected, staggered spring entrances on cards, the
timer ring sweeps smoothly as seconds pass, the sprout grows during
refresh, and a success haptic fires when a session completes and a
plant grows. Button loading uses bouncing dots; nothing freezes.

## Responsive breakpoints

- Compact, under 600dp wide (phones 5 to 7 inches): single column,
  full width cards, the dial centred, garden grid two tiles wide.
- Medium, 600 to 840dp: content capped at 620dp, slightly larger type
  and spacing, garden grid two tiles wide.
- Wide, 840 to 1280dp (tablets and unfolded foldables): two pane
  layout on Focus (dial on one side, glance, garden strip and tasks
  on the other), content capped at 980dp, key content kept clear of
  the centre crease.
- Desktop, 1280dp and up: centred content shell capped at 1080dp,
  three column garden grid, hover friendly targets, never a stretched
  phone layout.
Rules at every size: no horizontal scrolling, no overlapping or
truncated text, tap targets at least 44px, instant reflow on resize,
rotation and unfold.

## Per-screen quality and distinctness self-scores

Quality is scored against the shared premium rules (bold display
type, one disciplined theme colour, fully round pills, 24px plus
card radii, generous whitespace, recurring circular micro
components, big numbers with quiet labels, layered soft shadows).
Distinctness asks: could this screen be mistaken for the previous
app (SleepTide)?

- Focus (timer dial home): quality 9/10, distinctness 10/10. The
  centred marigold ring dial on warm paper has no counterpart in
  SleepTide; stats read as big Poppins numbers with quiet labels.
- Tasks: quality 8/10, distinctness 9/10. Round forest tick circles
  and paper cards; a plain working list kept deliberately calm.
- Garden: quality 9/10, distinctness 10/10. Marigold arch tiles with
  plant glyphs form a visual system SleepTide never had.
- Coach: quality 8/10, distinctness 8/10. Shares the card and badge
  kit (by design, one kit per app family) but on paper ground with
  forest and marigold, not indigo glass.
- Settings: quality 8/10, distinctness 8/10. Same kit, light theme,
  profile, demo, history and about sections in plain order.
- Welcome: quality 9/10, distinctness 9/10. Typographic hero with the
  sprout mark, four clear entry choices, no photo hero.
- Help and History: quality 8/10, distinctness 8/10. Quiet reference
  screens in the same paper system.

## Tokens

One theme file (lib/theme.ts) holds the palette, spacing (8 point
grid), radii, type scale and shadows. Components come from one kit
(components/ui.tsx): primary and ghost buttons, chips, fields,
badges, glass cards, fade in entrances, bouncing dots, the top
segmented control and the sprout refresh.
