// Study 198: what the three pages show. The words are the wireframe's (Study 13) and the sentences are 194's picks of 8 Dec;
// the pictures are each piece's own, from its study (three each, one large and two small; Pratham has two). Experiments' are Metro Museum's own shots (its Study 46, 9 Dec 2026), copied into img/.
// on: the word's colour on the kind's full colour (white on ink for Experiments; ink everywhere else).
// mat: the piece's pictures are screens or pages, white themselves, so they sit on the kind's palest colour.
// focus: where a picture is cropped from when its opening is a different shape (screens and decks from the top left).
// EWC's pictures are renders made before the club opened, still a placeholder selection (Study 191).
export const KINDS = [
  { id: 'brand', label: 'Brand & Identity', word: 'brand & identity', c: ['#fbd3e6', '#f7a6cb', '#f25aa3', '#c93a82'] },
  { id: 'web', label: 'Website & Product', word: 'websites & products', c: ['#d2f1f7', '#93dfec', '#2fc0d8', '#1d8ea3'] },
  { id: 'strategy', label: 'Strategy', word: 'strategy', c: ['#e3daf7', '#b9a3ea', '#7d55d4', '#5a36a8'] },
  { id: 'story', label: 'Storytelling', word: 'stories', c: ['#fdf0c4', '#f9dd85', '#f5c63c', '#d9a51c'] },
  { id: 'exp', label: 'Experiments', word: 'whatever we’re curious about', c: ['#ececec', '#bdbdbd', '#222222', '#000000'], on: '#ffffff' },
];
export const INK = '#222222';
export const ALL4 = ['#f25aa3', '#7d55d4', '#2fc0d8', '#f5c63c'];
const I = '../';
export const PIECES = [
  { kind: 'brand', client: 'Tatsam', what: 'Brand identity', s: "For Tatsam, we built the brand of a workplace-wellbeing company around one belief: grow people's strengths, don't catalogue their deficits.", href: I + '180/case.html', pics: ['175/img/pitch-cover.jpg', '175/img/collage-1.jpg', '175/img/app-01-opening.jpg'] },
  { kind: 'brand', client: 'Secret Senses', what: 'Identity, packaging, illustration', s: 'For Secret Senses, we drew the identity, illustrations and packaging for an Indian hair-care brand.', href: I + '70/branding.html', pics: ['70/img/everything.jpg', '70/img/hero.jpg', '70/img/label.jpg'] },
  { kind: 'web', client: 'Agemo', what: 'Product design', s: 'For Agemo, we drew eight hypotheses twenty-six times to find the interface for a GenAI product nobody had seen before.', href: I + '139/case.html', pics: ['139/img/tool-page.png', '142/img/front-page.png', '143/img/front-page.png'], focus: [0, 0], mat: true },
  { kind: 'web', client: 'Pratham USA', what: 'Communication strategy', s: 'For Pratham USA, we worked out why donors give once and stop, and designed the strategy to bring them back and keep them.', href: I + '192/index.html', pics: ['192/img/survey.jpg', '192/img/deck-p36.jpg'], focus: [0.3, 0], mat: true },
  { kind: 'strategy', client: 'East West Club', what: 'Strategy', s: '[the sentence for East West Club: still to write]', ph: true, href: I + '191/index.html', pics: ['191/work/lounge.jpg', '191/work/entry.jpg', '191/work/golf-sim.jpg'] },
  { kind: 'story', client: 'TomboyX', what: 'Investor storytelling', s: 'For TomboyX, we rewrote the story of a beloved underwear brand for three different investor rooms, in a down round.', href: I + '150/case.html', pics: ['150/img/pitch-9.jpg', '150/img/story-8.jpg', '150/img/angels-13.jpg'], mat: true },
  { kind: 'story', client: 'Rachna Nivas', what: 'Voice', s: "For Rachna Nivas, we found the story of a Kathak soloist's work so her photographers, editors and apprentices could carry it.", href: I + '165/case.html', pics: ['129/img/portrait.jpg', '129/img/cover-spread.jpg', '129/img/posts.jpg'] },
  { kind: 'exp', client: 'Metro Museum of the Forgotten', what: 'Game', s: 'For ourselves, we built a museum of things people left on the Delhi Metro, as a game, from the real lost-and-found records.', href: I + '13/experiment.html', pics: ['198/img/mm-aisle.jpg', '198/img/mm-window.jpg', '198/img/mm-haze.jpg'] },
].map(p => ({ ...p, pics: p.pics.map(x => I + x) }));
export const kindOf = (id) => KINDS.find(k => k.id === id);
