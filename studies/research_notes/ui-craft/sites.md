Checked 8 December 2026.

Method. Each homepage was loaded in headless Chromium (CPU rendering) at 1440x900. For each I saved the rendered HTML, a screenshot at 0.7 s and 6 s, up to seven scroll screenshots, and the computed styles of every visible text node, every image/video/canvas, every stylesheet rule's transition/animation values and every `:hover` rule. "vw" below = px / 14.4 at that viewport. Tracking is given in em (letter-spacing / font-size). Tags: **[computed]** = read from the page's own DOM/CSS; **[seen]** = I looked at the screenshot; **[gallery]** = read on a gallery's listing page, not on the site. No third-party write-ups were used. Motion was not filmed: speeds are the values declared in the CSS, not timings I watched. Raw probes and screenshots: `C:\Users\divya\AppData\Local\Temp\claude\s\140296133278\scratchpad\probe\out\<site>\`.

Dropped: Instrument (instrument.com and www.instrument.com did not resolve, DNS error); Locomotive (locomotive.ca returned a 403 Cloudflare challenge); Godly (godly.website now redirects to recent.design, which lists shots, not sites); Typewolf site of the day (list loads but gives no domains, so none taken from it). Probed but not written up, off-brief: madebyhusk.com (kitchen maker), maximalestudio.com (architecture), haikoo.org, madethought.com, etablissements.studio.

### Cited Findings

| Site | Type (count) | Largest headline | Body | Ground | Saturated colour and where |
|---|---|---|---|---|---|
| Collins | Portrait Text serif + Graphik sans (2) | 72px = 5.0vw, w400, -0.02em, lh 1.0 | 16px; labels 12px at -0.05em | #F8F8F7 tinted; ends on #140700 | none in chrome; all colour is in the work |
| How&How | Wagram light serif + Azeret Mono (2) | 60px = 4.2vw, w300, -0.05em; stats 142px = 9.9vw, -0.07em | 12px mono | #F9F8F2 cream | pale yellow #ECFFB4 on the one CTA, stat chips, cookie accept |
| Mother Design | Mother Basis + Basis Mono, own face (1 family) | 110px = 7.6vw, w600, -0.04em; statement 60px = 4.2vw, w400, -0.04em | 16px / 14px | #FFFFFF, #F4F4F4 band | none; black, white, #808080 |
| Wolff Olins | Untitled Serif + ABC Monument Grotesk + WO variable (3) | statement 64px = 4.4vw serif, -0.03em; footer wordmark 283px = 19.7vw | 20px / 16px | #FFFFFF | yellow rgb(255,248,75) on the play triangle and hovers |
| Wedge | Caslon Ionic slab + Söhne (2) | 58.7px = 4.1vw, w400, -0.01em, lh 1.0 | 14.5-16.5px; nav 11.3px caps +0.02em | #FFFFFF | none in chrome; vars hold orange #FD4B2A, yellow #FFE03A, green #1AAE19 |
| Two26 | MD Nichrome + Neue Montreal (2) | 128px = 8.9vw, w700, caps, lh 0.8; section heads 100px = 6.9vw | 24px / 18px | #F8EEE8 and #FAE3E2 pink-cream | orange #FF5400 on headline, logo, loops, pills, body text |
| Ragged Edge | ABC Diatype Expanded Bold + Grit serif (2 used, 3 loaded) | 82px = 5.7vw, -0.02em; wordmark SVG 1376px wide | 20px serif | #FFFFFF after a full-bleed hero | hero is all colour; chrome uses mint rgb(235,247,243), hover rgb(150,235,235) |
| Office Ben Ganz | Theinhardt (1) | 47px = 3.3vw, -0.05em | 15.7px; tags 10.8px | accent #8CCFFF and #E0E0E0, white panels | sky blue #8CCFFF as the ground and hover |
| Porto Rocha | SF Pro Text + SF Pro Display (2; a third, FK Olympikus, declared) | 23px = 1.6vw, +0.02em | 14px, 50% black | #FFFFFF with rgba(0,0,0,.04) cards | none; blue #007AFF declared only |
| Pentagram | Plain, 3 light weights (1) | 52px = 3.6vw, w400, -0.02em | 16px, 13px | #FFFFFF, bands of #222 and #E3E4E5 | none in chrome |
| Koto | GT Kotoheim, Condensed, Mono, own face (1 family, 3 cuts) | 48px = 3.3vw condensed, w300, -0.01em | 16px w350; mono 9-11px | #060606 | yellow logo only (seen) |
| Buck | Mabry Light (1) | 52px = 3.6vw clocks; intro 30.9px = 2.1vw light | 21.4px | white (transparent body) | none in chrome; yellow rgb(255,212,45) on the cookie button |
| Bulletproof | Sequel Sans + Mixta serif (2) | 109px = 7.6vw, -0.09em, caps; project names 115px = 8.0vw, -0.10em, lh 0.79 | 25.9px serif | #F1F1F1, #181713 | orange rgb(237,119,0) on 25 characters |
| Kiss | PP Migra serif + TT Commons Pro (2) | menu 72px = 5.0vw serif; hero line about 160px tall caps sans (seen) | 12px | full-bleed moving colour | red/magenta field; cyan inside the letters |
| Garcy | Restart Soft + ABC Diatype Mono, Perfectly Nineties loaded (3) | wordmark fills 95% of width (seen); text max 32px | 16px; mono 8px | #FAFAFA frame round a dark video | yellow rgb(243,255,71) on the active menu button and filter hover |
| DIA | JJannon serif (1) | none; all text 16px = 1.1vw | 16px / 14px | #FFFFFF | none; thumbnails are greyscale |
| Order | Pitch Sans mono (1) + an arrow icon font | none; all text 12px = 0.8vw, lowercase nav | 12px | #141414 | none |
| Studio Dumbar/DEPT | Haas Grotesk (1) | none; all text 20px = 1.4vw | 20px | #000000 | none in chrome; video is the colour |
| Hey | Helvetica system (0 webfonts) | none; 20px | 20px | #000000 | red paddle, blue ball (seen) |

All rows [computed] unless marked seen. URLs, in row order: https://www.wearecollins.com/ · https://how.studio/ · https://www.motherdesign.com/ · https://www.wolffolins.com/ · https://www.wedge.work/ · https://two26.studio/ · https://raggededge.com/ · https://officebenganz.com/ · https://www.portorocha.com/ · https://www.pentagram.com/ · https://koto.com/ (koto.studio redirects there) · https://buck.co/ · https://www.wearebulletproof.com/ · https://kissbranding.co.uk/ · https://www.garcy.studio/ · https://www.dia.studio/ (dia.tv redirects there) · https://order.design/ · https://studiodumbar.com/ · https://heystudio.es/

**Collins**
- First screen holds 10 text elements and 24 words: logo, a two-bar menu, the 72px serif line "Rewrite your worth." dead centre, eight award laurels at 12px, and the top 90px of a 1120x630 (16:9) film still with rounded top corners peeking over the fold. [computed, seen] https://www.wearecollins.com/
- The page's `html` background is a variable (`--color-html`) that is #F8F8F7 at the top and #140700 (a brown-black, not neutral) by the bottom; the ground itself changes as you scroll. Declared colour transitions run 0.45 s on hover-in and 0.7 s on the siblings; one 1.2 s transition exists. [computed] https://www.wearecollins.com/
- Hovering one link greys every sibling link (`a:hover ~ a` and `:has(~ a:hover)` to grey-30 over 0.7 s) rather than highlighting the hovered one; buttons scale to 1.04. [computed] https://www.wearecollins.com/
- Case-study thumbnails are 362px wide with 16px radius and three different heights (332, 297, 279) so their top edges step down like a staircase in a horizontal row. [computed, seen] https://www.wearecollins.com/
- Wireframe-proof detail: the programme list dims all rows to 0.4 opacity when one is hovered and attaches a thumbnail to the hovered row with CSS anchor positioning (`anchor-name: --thumb`). [computed] https://www.wearecollins.com/

**How&How**
- First screen: 20 text elements, 68 words. One 60px light-serif line centred, a nav block top left (four items in a grey tray, the last one filled pale yellow), a 12px mono ticker under it repeating "A branding agency in London & Los Angeles" with flag emoji, a small news card top right, and the H+H logo drawn 1408px wide across the bottom edge, cropped by the fold. [computed, seen] https://how.studio/
- The logo is not an image: it is a `<canvas>` (1408x746) and a second canvas (1512x154) shrinks it into the nav bar once you scroll; the logo is the hero's only graphic and then becomes navigation. [computed, seen] https://how.studio/
- Work cards are 696x391 (16:9), two per row, 8px radius, 16px gutters and 16px page margin. Under each: project name in the serif at about 32px, one 12px mono sentence, then 2-3 tag pills (grey fill, 4px radius). Result chips ("Online bookings jumped to 48%") sit on the picture's bottom-left in the pale yellow. [computed, seen] https://how.studio/
- `bg-yellow` appears 197 times in the markup, always on small things (chips, the CTA, a dot); it never fills a section. Ground is cream #F9F8F2 with a darker cream #EDEBE3 for trays. [computed] https://how.studio/
- Declared motion: Tailwind default 0.15 s for hovers, plus 0.35 s and 0.7 s with an overshoot curve `cubic-bezier(0.45, 1.005, 0, 1.005)`; smooth scroll via Lenis; keyframes named `party-rise` (8 s) and `party-sway` (1.8 s) exist. [computed] https://how.studio/
- Wireframe-proof detail: until the cookie notice is answered the whole page sits behind a heavy blur, so the first thing seen is soft colour fields with one sharp card. [seen] https://how.studio/

**Mother Design**
- First screen: 8 text elements, 28 words. Wordmark about 900px wide (63% of the viewport) centred on white and nothing else below the nav. [computed, seen] https://www.motherdesign.com/
- The nav is drawn as a row of 1px-bordered cells like a table: a black heart cell, four text cells, a bordered ticker cell ("We Have a Store in LA" repeating), then four icon cells (globe, cursor, music note, moon). [seen] https://www.motherdesign.com/
- Below the fold the ground turns #F4F4F4 and six work thumbnails sit in one row at about 240x135 (16:9), square corners, each a pixel or two different in height and vertical offset (tops at 338-343px). One project name plus a grey sentence sits bottom left. [computed, seen] https://www.motherdesign.com/
- The four values ("Rigor", "Rebellion", "Depth", "Care") are set at 110px = 7.6vw, w600, -0.04em in a 2x2 grid of 1px rules, each cell about 720x405. [computed, seen] https://www.motherdesign.com/
- Speeds are three named variables: fast 0.15 s, medium 0.3 s, slow 0.6 s, stagger 0.05 s; easing `cubic-bezier(0.4, 0, 0.2, 1)`. Link underlines are a 1px background gradient that grows to 100% width on hover. [computed] https://www.motherdesign.com/
- Wireframe-proof detail: single words inside the 60px statement ("push", others) are clickable spans with their own grey underline. [computed] https://www.motherdesign.com/

**Wolff Olins**
- First screen: an 88px white nav bar then a 1440x810 (16:9) full-bleed slide, counter "02/12" bottom right, client name and one line bottom left at about 34px. 12 slides, three of them autoplaying video. [computed, seen] https://www.wolffolins.com/
- On scroll the nav detaches into a floating grey pill (about 900px wide, fully rounded, rgba(242,242,242,.85)) centred at the top. [seen] https://www.wolffolins.com/
- The statement is a 64px serif sentence in which three words (businesses, people, world forward) are underlined links (2px underline, offset 0.18em); the rest of the site is the grotesk. [computed, seen] https://www.wolffolins.com/
- The one saturated colour, yellow rgb(255,248,75), is spent on a play triangle about 95px wide over a greyscale showreel still, and on hover fills. [computed, seen] https://www.wolffolins.com/
- The footer wordmark is live text in a variable font ("WO") at 283px = 19.7vw. [computed] https://www.wolffolins.com/
- Declared speeds: 0.15 s (9 rules), 0.5 s (4), 0.3 s (3); two 15 s marquees. [computed] https://www.wolffolins.com/

**Wedge**
- First screen: 15 text elements, 47 words. Nav at 11.3px caps over a 1px rule; the logo as a 492x181 SVG (34% of width) beside an 833x469 (16:9) picture; then a 58.7px slab-serif sentence with a first-line indent of about 150px and an 11px "ABOUT US" link hanging off its last word. [computed, seen] https://www.wedge.work/
- Work thumbnails are 492x615 (4:5), square corners, and each holds several stacked images (three found in one slot), so a tile cycles. [computed] https://www.wedge.work/
- Black and white only in the chrome; colour comes from the work (the first tile is flat pink). Six named durations from 0.1 s to 1 s; ease `cubic-bezier(.645, .045, .355, 1)`; page transition 0.2 s, intro fade 0.5 s. [computed, seen] https://www.wedge.work/
- Wireframe-proof detail: the closing link is set at 37px and reads "View all projects, please". [computed] https://www.wedge.work/
- Listed on Siteinspire 10 Nov 2026. [gallery] https://www.siteinspire.com/websites?categories=10

**Two26**
- First screen: 9 text elements, 20 words. Two-line 128px orange caps headline at line-height 0.8; three black pills ("Independent studio", "Branding & design", "No funny business") laid over the letters at -4° to +8°; two hand-drawn walking figures holding the logo on cards, two cats; orange line loops (SVG, 200x523 and 300x413) cropped by both page edges. [computed, seen] https://two26.studio/
- Nav items are separate white pills; the CTA is a black pill with an orange disc holding the arrow; opening hours ("Monday-Friday 10:00 - 17:00") sit in the nav. [seen] https://two26.studio/
- Body text is orange: rgb(255,84,0) is the colour of 2195 text characters against 557 in dark grey. [computed] https://two26.studio/
- The about paragraph is set at about 80px in pale orange and fills to black then orange letter by letter as you scroll. [seen] https://two26.studio/
- Work thumbnails: about 490px wide, 12px radius, in a horizontal row that runs off both edges; orange pills ("Allergic to generic", "Nerding out on design") float over the paragraph above. [computed, seen] https://two26.studio/
- Awwwards Site of the Day, 24 Nov 2026. [gallery] https://www.awwwards.com/websites/sites_of_the_day/

**Ragged Edge**
- First screen: 16 words. A full-viewport autoplay video plus a canvas of soft green-teal folds; the wordmark as a white SVG 1376px wide (page width minus 32px margins) at mid-height; the nav as six translucent pills along the bottom edge, not the top. [computed, seen] https://raggededge.com/
- Below, the ground is plain white. Each case is a row: name at 40px expanded bold, a 913x514 (16:9) video on the right, one sentence in the expanded face and one figure ("$1.25 billion") with a serif caption, separated by 1px rules. [computed, seen] https://raggededge.com/
- A picture's bottom-left corner is cut with a large curve as it scrolls in (seen on the Wise row). [seen] https://raggededge.com/
- Declared speeds: 0.3 s (15 rules), 0.15 s (12); Lenis smooth scroll; button hover goes to mint rgb(150,235,235). [computed] https://raggededge.com/

**Office Ben Ganz**
- The header is a white panel inset 20px from the viewport edges holding a 220px block logo, the line "Images and Objects" at 47px and eight filter tags; a full-bleed picture runs behind and under it. [computed, seen] https://officebenganz.com/
- Filter tags are 10.8px bold on #E0E0E0 rectangles with square corners and 2px gaps, and the same tags repeat under every project as its metadata. `bg-accent` (sky blue #8CCFFF) is their hover. [computed, seen] https://officebenganz.com/
- Work grid: three columns edge to edge with 3px gutters, square corners, mixed ratios; title in black and subtitle in 50% black at 15.7px, tags to the right. [computed, seen] https://officebenganz.com/
- Listed on Siteinspire 10 Nov 2026. [gallery] https://www.siteinspire.com/websites?categories=10

**Porto Rocha**
- The page is built like an operating-system screen: a 395px left column of rounded grey cards (about us, then projects with 64px app-icon thumbnails), a 1029x687 picture with 8px radius, news cards beneath. Gaps are 8px everywhere. [computed, seen] https://www.portorocha.com/
- Under the logo: today's date and a running New York clock at 23px ("Tuesday, December 8 / New York, 08:12:17"). A "Show all projects" pill and a light/dark switch sit top left. [computed, seen] https://www.portorocha.com/
- Two text sizes on the whole homepage: 14px (60,902 characters) and 23px (14,390). Two text colours: black and 50% black. [computed] https://www.portorocha.com/
- Nearly every transition is 0.5 s ease (36 rules). Card hover only darkens the fill from 4% to 8% black. [computed] https://www.portorocha.com/

**Pentagram**
- First screen is dense: 70 text elements, 249 words (cookie notice included). A 60px nav, then a 1440x617 carousel slide, with a small translucent control centred on it reading "We design [Brand Identity] for [Arts & Culture]", two dropdowns that filter the work. [computed, seen] https://www.pentagram.com/
- One family (Plain) at weights 350/375/400; sizes 52, 32, 16, 13. Grey text rgb(118,118,118) carries more characters than black. Square corners throughout. [computed] https://www.pentagram.com/
- Declared speeds: 0.3 s (29 rules), 0.25 s (15), 0.4 s (13), 0.15 s (12); 25 video elements on the page. [computed] https://www.pentagram.com/

**Koto**
- First screen is a full-bleed video with "We're Koto / The Creative Company" at 48px light condensed bottom left, second line in grey rgb(152,152,152); the logo is the only yellow. [computed, seen] https://koto.com/
- Work section: text column pinned left (title in white, client in grey, paragraph, a 40px square thumbnail with a mono caption), 868x488 (16:9) autoplay videos with 6px radius stacked on the right with a 12px gap. [computed, seen] https://koto.com/
- A local-time readout in mono sits top right ("18:50 UTC+5:30"); a 30 s ticker exists. Hover rules round corners to 4px and scale to 100%. Durations include 83 ms, 133 ms, 167 ms, 333 ms (frame-based values at 12 fps and 6 fps steps). [computed, seen] https://koto.com/

**Buck**
- First screen: 11 text elements, 49 words. A 90px line-drawn logo, the studio description at 30.9px light as the header itself, then work thumbnails at mixed sizes on an offset grid (494x302 beside 838x472), square corners. [computed, seen] https://buck.co/
- Every hover on the page is the same rule: opacity 0.5, 0.2 s ease-in-out. The footer shows office times at 52px ("LA 5:13 AM", "NY 8:13 AM", "SYD 12:13 AM"). [computed] https://buck.co/

**Bulletproof**
- Headline "Create Desire through Disruption" at 109px, four words placed at four different left offsets over a full-bleed video, white at partial opacity; nav items are outlined rounded rectangles top right. [computed, seen] https://www.wearebulletproof.com/
- Body text is a light serif at 25.9px; project names repeat in three colour layers at 115px with -0.10em tracking. One easing for everything: `cubic-bezier(0.19, 1, 0.22, 1)`. [computed] https://www.wearebulletproof.com/
- Awwwards Site of the Day, 16 Nov 2026. [gallery] https://www.awwwards.com/websites/sites_of_the_day/

**Kiss**
- Hero is a full-viewport moving field of red, magenta and purple streaks with "BRANDS THAT KISS" in white caps about 160px tall running off both edges; the colour field shows through as cyan inside some letters; "WE CREATE" sits at about 18px inside the big line. [seen] https://kissbranding.co.uk/
- Hover rules: scale to 150% and text to red #E70000; ease `cubic-bezier(.23,1,.32,1)`. [computed] https://kissbranding.co.uk/
- Awwwards Site of the Day, 3 Dec 2026. [gallery] https://www.awwwards.com/websites/sites_of_the_day/

**Garcy**
- The whole site sits inside a rounded frame: a 1432x892 canvas with 20px radius and a 4px #FAFAFA border. Entry screen is a video under a halftone dot screen, an "Enter studio" pill with sound and cookie state in 8px mono, and the wordmark with an asterisk across the bottom. [computed, seen] https://www.garcy.studio/
- Keyframes declared: `logo-rise` 1.1 s, `entry-copy-in` 0.9 s, `joy-turn` 45 s (a slow rotation). The asterisk recurs bottom left with "Joy through design since 2008". [computed, seen] https://www.garcy.studio/
- Awwwards Site of the Day and Developer Award, 4 Dec 2026. [gallery] https://www.awwwards.com/websites/sites_of_the_day/

**DIA**
- The homepage is one wall of 108x60 thumbnails (938 media elements), all greyscale, with white gaps; one sentence of 16px serif across the top with the name in black and the rest in grey; controls written as "[ Filter ]" and "[ Search ]". [computed, seen] https://www.dia.studio/

**Order**
- 12px mono throughout on #141414, two text colours (white, rgb(120,120,120)); 112px side margins; images at 3:2 with square corners at three widths (1215, 1008, 801) and different left offsets; tags under titles are underlined grey words. One `fadeInAndUp` at 0.75 s. [computed, seen] https://order.design/

**Studio Dumbar/DEPT**
- The first screen is a full-bleed autoplay video (six stacked), five nav words at 20px over it, the project name bottom right. 18 s letter animations are declared for the logo. Easing is hard-edged: `cubic-bezier(0, 0, 0, 1)` in, `cubic-bezier(1, 0, 1, 1)` out, 0.2-0.3 s. [computed, seen] https://studiodumbar.com/

**Hey**
- The homepage is a playable Pong game in an iframe ("Tap to Play", score at top, red paddle, blue ball) under a five-word nav; no webfont loads. [computed, seen] https://heystudio.es/

### Unverified

- Motion was not watched in real time on any site. What moves on load and how it eases is inferred from declared CSS values and from the difference between scroll screenshots; anything driven by JavaScript (GSAP on Pentagram and Dumbar, Lenis on How&How, Ragged Edge and Dumbar, the canvases on How&How, Ragged Edge and Garcy) may behave differently from the declarations.
- Hover states were read from `:hover` rules, not triggered and looked at.
- Collins: a full-viewport element with background rgb(255,69,0) exists in the DOM; I did not see where it appears.
- How&How: whether the blur-until-cookie-answer is intended or a side effect of the headless run. It cleared the moment "Accept" was clicked.
- Mother Design: what the four icon cells (globe, cursor, note, moon) and the clickable words do. The hero wordmark's size is measured off the screenshot, not the DOM.
- Wedge: that tiles cycle their stacked images (three images share one slot; the cycling itself was not watched).
- Ragged Edge: the curved corner cut was seen in one frame only.
- Koto: the reading of the odd millisecond values as frame-stepped timing is mine.
- Kiss, Garcy, Hey, Two26: the document does not scroll natively (height 900), so their lower sections were reached by wheel events (Two26, Garcy) or not at all (Kiss, Hey).
- Typeface names are the family names declared in each site's `@font-face`; "Plain", "Restart Soft", "Grit", "Wagram" and the house faces were not checked against a foundry.
- Award and listing dates come from the gallery pages through a text fetch, not from the sites.

### Across the set

My own reading of the findings above.

1. **Type does the designing, and it is rarely a neutral geometric sans alone.** Of 19, 8 pair a serif or slab with a sans or mono (Collins, How&How, Wolff Olins, Wedge, Bulletproof, Kiss, Ragged Edge, Garcy) and DIA is serif only, 3 use a face drawn for them (Mother, Koto, Wolff Olins's wordmark font), and the single-sans sites pick a characterful one in a light weight (Buck's Mabry Light, Pentagram's Plain at 350-400). Nobody uses bold for a headline except Two26 and Ragged Edge, whose bold is an expanded or display cut.
2. **Headlines are smaller and tighter than "very large" suggests.** Sentence headlines cluster at 4.1-5.7vw (59-82px at 1440) with tracking -0.01 to -0.05em and line-height 1.0. The 7-9vw sizes (Mother 7.6, Bulletproof 7.6, Two26 8.9) are single words or two short lines. The size contrast comes from the other end: labels at 10-12px (Collins 12, How&How 12 mono, Wedge 11.3, Ben Ganz 10.8, Garcy 8), giving a 5:1 to 12:1 jump with almost nothing in between.
3. **The ground is seldom pure white on the warm ones.** Collins #F8F8F7, How&How #F9F8F2, Two26 #F8EEE8, Bulletproof #F1F1F1, Mother's #F4F4F4 band, Garcy #FAFAFA; and "black" is tinted too (Collins #140700, How&How #333, Ragged Edge rgb(24,31,31), Bulletproof #181713).
4. **The chrome carries at most one saturated colour, spent on small things; the work supplies the rest.** How&How's yellow is on chips and one button 197 times and never on a section; Wolff Olins's yellow is a 95px triangle; Garcy's is one menu button. Two26 is the exception that proves it: it spends one orange on everything, including body text, and uses no second colour.
5. **Few speeds, named.** Most sites run two or three durations: about 0.15 s for hovers, 0.3 s for state changes, 0.5-0.7 s for reveals (Mother names them fast/medium/slow with a 0.05 s stagger; Wedge names six; Porto Rocha uses 0.5 s for nearly everything). One custom ease per site.
6. **Hover is quiet and often acts on the neighbours.** Collins greys the siblings, Buck drops to 0.5 opacity, Porto Rocha darkens a fill by 4%, Mother grows a 1px underline. Scale-ups and colour floods are confined to the award sites (Kiss 150%).
7. **Work thumbnails are 16:9 or 4:5, corners 0 to 16px, and the "designed" part is their placement.** Collins steps the heights, Mother nudges each by a pixel or two, Buck and Order vary width and left offset, Two26 and Collins run the row off the page edge. Corner radius is a brand decision made once: 0 (Pentagram, Wedge, Mother, Buck, Order, Ben Ganz), 6-8 (Koto, How&How, Porto Rocha), 12-16 (Two26, Collins), 20 (Garcy's frame).
8. **First screens are nearly empty.** Word counts on the first screen: Collins 24, Mother 28, Two26 20, Ragged Edge 16, Wedge 47, Buck 49, How&How 68. The dense ones (Pentagram 249, DIA's wall) are archives, not statements.
9. **Small live or true-to-the-day facts stand in for decoration.** Porto Rocha's running clock and date, Koto's local time, Buck's three office clocks, Two26's opening hours in the nav, How&How's dated news card, Mother's and How&How's tickers.
10. **What the three most distinctive do that the rest do not.** How&How makes its logo a drawn, resizable thing (canvas) that is the hero graphic and then the nav mark, and lets one pale colour mark every "result" on the page. Two26 lets stickers, loops and figures overlap the headline and the page edges, so nothing sits politely in its box, while the grid underneath stays simple. Mother draws the nav as bordered table cells and reuses that 1px-rule grid for the values, so the structure itself is the ornament and there is no added graphic at all.
11. **How motifs avoid becoming wallpaper: they are given a job and an edge.** In this set a motif is (a) the logo itself at structural scale (How&How's H+H across the full width; Ragged Edge's wordmark at page width; Wedge's at a third; Garcy's across the bottom), (b) a container or frame for content (Garcy's rounded frame, Mother's cells, Porto Rocha's cards, Ben Ganz's inset panel over the picture), (c) a control (How&How's yellow chips and CTA, Ben Ganz's tags that are both filter and metadata, Two26's pills as nav and as labels, Wolff Olins's yellow play button), or (d) cropped by the viewport and overlapping the type (Two26's loops enter from both edges and its pills sit on the letters). None of the 19 places a self-contained patterned shape beside the content, and none tiles a pattern behind text. Where a full colour field is used (Ragged Edge, Kiss) it is the whole first screen with only the wordmark on it, and the page below is plain.
12. **A page can drop the motif entirely after the first screen and still read as branded**, because the type pairing, the tinted ground, the corner radius and the one colour keep going (Ragged Edge, Collins, Wedge). The motif appears once at full strength and then only in small functional pieces.
