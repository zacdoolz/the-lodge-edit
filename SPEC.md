# The Lodge Edit — Web Application Specification

> **Scope & Branding**: Mobile-first Safari-safe web application called **The Lodge Edit** (`360px`–`430px` mobile container, `min-height: 100dvh`), matching the web layout of [`design/reference-web.png`](design/reference-web.png) while preserving lodge photo cards (`S6`), Plan your trip (`S4`), List/Map toggle (`S5`), Search editorial page (`S8`), and Calendar (`S9`). All navy shades removed; primary brand accent defined exclusively in [`src/styles/tokens.css`](src/styles/tokens.css) as `--accent: #2F5D46` (forest green) and `--accent-deep: #234733`. Uses local [`data/lodges.json`](data/lodges.json), original placeholder branding only, zero third-party logos, and zero chat/AI/concierge features.

---

## S1 — Header (Frosted Pill Bar)
- **Layout**: Frosted white pill bar near top (`margin: 10px 16px 0`, `height: 54px`, `border-radius: 999px`, `background: rgba(255, 255, 255, 0.90)`, `-webkit-backdrop-filter: blur(20px)`, `backdrop-filter: blur(20px)`, `1px solid rgba(0, 0, 0, 0.05)`, soft shadow `0 4px 18px rgba(0, 0, 0, 0.08)`).
- **3-Column Grid** (`1fr auto 1fr` so centered wordmark stays mathematically centered):
  - **Left controls**: Hamburger icon button (`36×36px`, opens `S7` navigation drawer) + Search magnifying-glass button (`36×36px`, toggles live search input pill below header).
  - **Center wordmark**: Original bold typography `"The Lodge Edit"` in `var(--accent)` (`18px`, weight `800`, tracking `-0.03em`). Tapping returns to Home.
  - **Right action**:
    - Default (signed out): `"Sign in"` capsule pill (`height: 36px`, `padding: 0 14px`, `background: var(--accent)`, `#FFFFFF` `13.5px` weight `600`).
    - Signed in (mock toggle): transforms into a `36×36px` circular avatar (`background: var(--accent)`, crisp white `"LE"` emblem) that opens the Account sheet (`S10`).

---

## S2 — Category Row
- **Placement**: `12px` below Header; horizontal scrolling row (`padding: 0 16px`, `gap: 14px`, hidden scrollbar).
- **Items**: Each item pairs a `34×34px` circular photo thumbnail (`border-radius: 50%`, `object-fit: cover`) beside a horizontal label (`13.5px` weight `600`, `white-space: nowrap`):
  1. `This month's deals` (`/images/lodge_kruger.jpg`) — selected default
  2. `Ending soon` (`/images/safari_hero.jpg`)
  3. `Following` (`/images/story_madikwe.jpg`)
  4. `Saved` (`/images/story_cape.jpg`)
- **Behavior**: Selected item renders label text in `var(--accent)` (`font-weight: 700`) with a subtle `2px solid var(--accent)` outline on its circular photo. Tapping filters `S5` deals live.

---

## S3 — Your Bookings Carousel
- **Placement**: Directly below Hero Carousel (`S12`), `16px` horizontal padding, `10px` carousel gap, second card peeking on the right.
- **Design**: Identical rounded map-card design (`24px` radius, `168px` height, pastel SVG vector map, `"Your bookings"` + circular chevron, `18px` frosted inner card with `-webkit-backdrop-filter` + `backdrop-filter`, lodge name, status `"Waiting for confirmation"` / `"Confirmed · Ready for check-in"`, `38×38px` thumbnail + box tile, `#9E312B` parcel icon, and `var(--accent)` progress bar). Peeking Card 2 uses `var(--accent)` `"LE"` monogram badge + count badge.

---

## S4 — Plan Your Trip (Collapsible Folder Card)
- **Container**: `24px` radius white card (`margin: 14px 16px 0`, `1px solid #E4E6E8`, soft shadow).
- **Collapsed Summary**: `"Plan your trip"` + chevron + dynamic one-line summary (`"SA resident · All regions · 2 guests"` plus budget summary when set, e.g. `"SA resident · Greater Kruger · 2 guests · R2 000 to R5 000"`).
- **Expanded Controls** (zero horizontal overflow at `360px`, `390px`, `430px`):
  - **Residency toggle**: `SA resident` | `International` (selected `var(--accent)`). Note underneath: `"Showing South African rates. You may need to show an SA ID at check-in."` (or international visitor note).
  - **Region or park (collapsible row)**: Collapsed shows `"Region or park"` label and `"All regions ▾"` value. Tapping expands (`grid-template-rows` smooth height animation) the 5 options (`All regions`, `Greater Kruger`, `Madikwe`, `Pilanesberg`, `Cape Town`) inline; picking one collapses the row and updates the collapsed summary immediately.
  - **Guests stepper**: `−`, number (default `2`), `+` (`var(--accent)` icon color).
  - **Check-in & Check-out dates**:
    - Grid `grid-template-columns: repeat(2, minmax(0, 1fr))`, `gap: 12px` (stacks into 1 column below `360px` width).
    - Separate `<label>` above each (`"Check-in"`, `"Check-out"`), never placeholders.
    - Each `<input type="date">`: `width: 100%; min-width: 0; box-sizing: border-box; -webkit-appearance: none; appearance: none; height: 48px; font-size: 16px; border-radius: 14px;`.
    - Check-out `min` date equals current check-in date.
  - **Budget per person per night**:
    - Two side-by-side whole-number `<input type="text" inputmode="numeric" pattern="[0-9]*">` fields (`Min (R)` and `Max (R)`) inside `repeat(2, minmax(0, 1fr))`, `gap: 12px`, `height: 48px`, `font-size: 16px`, `border-radius: 14px`.
    - Strips non-digits as typed, displays space thousands separators (e.g. `3 200`); empty = no limit.
    - Quick chips below: `Any`, `Under R2 000`, `R2 000 to R5 000`, `R5 000+` which populate `Min (R)` / `Max (R)`.
    - Validation: enforces `min <= max`; when `min > max`, renders inline validation message and disables **Search**.
  - **Search button**: Full-width `var(--accent)` pill (`height: 46px`), filters deals on region, residency rate, and price per person per night (`min` / `max`).

---

## S5 — Deals Section (`Featured deals` / `Results`)
- **Header**: `"Featured deals"` (switches to `"Results"` after `S4` Search, `S12` hero CTA, or `S8` category tile tap) + deal count pill + `List | Map` segmented control (active segment `var(--accent)`).
- **Map View**: Interactive **Leaflet** map (`476px` height, `28px` radius, offline pastel canvas tiles + price pills styled in `var(--accent)` and floating lodge preview card).

---

## S6 — Lodge Deal Card (List View)
- **Design**: Full-bleed `32px`-radius card with 10-color rotating lodge palette (`#AE37AE`, `#1D4D4F`, `#8C3B2B`, `#2C3E6B`, `#3E5C3A`, `#7A2848`, `#264B5E`, `#6A4128`, `#4A356B`, `#1F5B48`) and white typography, scrolling vertically.
- **Exact content order**: Lodge name, Region, `"Ends in 2 days"`, large real price pppn (`R3 200 pppn` or international rate), struck-through original price + `"30% off"` badge, stay window (`Stay 10 Jan – 31 Mar 2027`), `"Min 2 nights"`, `"Book within 30 days"`, `"SA ID required"` (SA resident only), `"Updated today"`, and `"Check availability"` (white pill with `var(--accent)` text, creates Pending enquiry) + `"WhatsApp"` buttons.

---

## S7 — Navigation Drawer & Floating Buttons (No Bottom Nav Bar)
- **No bottom nav bar**.
- **Hamburger Drawer**: Slide-in drawer from left (`max-width: 312px`) containing:
  - `"The Lodge Edit"` wordmark in `var(--accent)`
  - Pages: `Home`, `Search`, `Calendar` (with `var(--accent)` pending count badge), `Your bookings`
  - Account section: `Saved`, `Lodges following`, `Recently viewed`, `Previous stays`, `Payment methods` (opening Account sheet `S10`)
  - Strictly zero chat, AI, or concierge features anywhere.
- **Floating Buttons** (`position: fixed`, `bottom: calc(env(safe-area-inset-bottom) + 16px)`, small, never full-width, frosted white with `-webkit-backdrop-filter` and `backdrop-filter`):
  - **Bottom-left**: White frosted `"WhatsApp"` pill (`height: 48px`, opens placeholder `https://wa.me/...` enquiry link).
  - **Bottom-right**: White frosted round enquiries button (`50×50px`, calendar/enquiries icon + `var(--accent)` pending-count badge, opens `Calendar`).

---

## S8 — Search Page
- Reuses `S1` frosted pill header, followed by featured hero story card (`32px` radius), 3 editorial story cards (`24px` radius), and `"Browse by category"` 2-column grid (`Big Five`, `Family friendly`, `Romantic`, `Last minute`, `Budget`, `Luxury`) with `var(--accent)` vector icons. Tapping a tile opens `S5` Results filtered by that category.

---

## S9 — Calendar Page
- Month calendar (`January 2027` default) with `var(--accent)` confirmed-stay date cells & checkmarks (`✓`), plus `"Pending enquiries"` rows with `"Quick confirm"` (`var(--accent)` button) updating row → `Confirmed`, calendar ticks, `S7` badge count, and `S3` progress bar simultaneously via one shared React Context store.

---

## S10 — Account Sheet
- Opened from signed-in `S1` circular avatar or `S7` drawer account items. Lists `Saved`, `Lodges following`, `Recently viewed`, `Previous stays`, `Payment methods`, each opening a sub-screen inside the sheet with a Back button.

---

## S11 — Style & Safari-Safe Tokens
| Token | Measured Value |
| --- | --- |
| Page background | `#FBFBFB` → `#F5F5F5` (`min-height: 100dvh`, zero `100vh`) |
| Forest green accent (`tokens.css` only) | `--accent: #2F5D46`, `--accent-deep: #234733`, `--accent-soft: rgba(47,93,70,0.11)` |
| Header pill (`S1`) | `54px` height, `999px` radius, `rgba(255,255,255,0.90)`, `blur(20px)` + `-webkit-backdrop-filter` |
| Category photo circles (`S2`) | `34×34px` circle, `14px` item gap |
| Hero carousel card (`S12`) | `~75%` width (`~322px` @ `430px`), `392px` height, `26px` radius, `10px` gap |
| Trending lodges card (`S13`) | `310px` width, `224px` height, `24px` radius, `12px` gap |
| Bookings & Plan trip cards (`S3`, `S4`) | `24px` radius (`18px` inner frosted card), `16px` horizontal outer margins |
| Lodge deal cards (`S6`) | `32px` radius, 10-color rotating palette |
| Page bottom padding | `calc(120px + env(safe-area-inset-bottom))` |
| Floating pills (`S7`) | `bottom: calc(env(safe-area-inset-bottom) + 16px)`, left `WhatsApp` pill `48px` height, right round button `50×50px` |

---

## S12 — Hero Carousel
- Swipeable `scroll-snap-type: x mandatory` carousel directly under `S2` Category row, centered on middle card by default with left & right cards peeking in (`gap: 10px`).
- 3 cards (`26px` radius, photo + dark bottom gradient scrim + big bold white headline + 1-line subtext + full-width `var(--accent)` pill CTA):
  1. `"Cape Town winter escapes"` / `"Coastal & winelands resident offers"` / `"Explore Cape"` → filters `Cape Town`
  2. `"Last-minute bushveld"` / `"Deals ending in 2 days"` / `"View deals"` → filters `Ending soon`
  3. `"Family-friendly safaris"` / `"Malaria-free reserves & private decks"` / `"Browse family"` → filters `Family friendly`

---

## S13 — Home Order & Trending Lodges
- Strict Home vertical order:
  1. `S1` Header (frosted white pill bar)
  2. `S2` Category row (circular photo icons + labels)
  3. `S12` Hero carousel
  4. `S3` Your bookings carousel
  5. `S4` Plan your trip collapsible folder
  6. **Trending lodges**: `"Trending lodges"` heading + horizontal carousel of large rounded (`24px`) photo cards with next card peeking on the right
  7. `S5` / `S6` Featured deals (or Results) with `List | Map` toggle
