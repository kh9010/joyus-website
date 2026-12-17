// Study 199: what the three pages show. The words are the wireframe's (Study 13) and the sentences are 194's picks of 8 Dec;
// the pictures: only from the stories picked for launch (Divya and Kahran, 8 Dec); renders and pages from the work deck (Joyus - work deck-mar26.pdf) where it has them (Divya, 10 Dec), else each piece's own, from its study (three each, one large and two small; Pratham has two). Experiments' are Metro Museum's own shots (its Study 46, 9 Dec 2026), copied into img/.
// on: the word's colour on the kind's full colour (white on ink for Experiments; ink everywhere else).
// mat: the piece's pictures are screens or pages, white themselves, so they sit on the kind's palest colour.
// cut: the shape of the piece's openings (home.js CUTS). Pictures only of real things in real light (Divya: the others felt "ungrounded"):
// a piece with one such picture shows one. focus: per picture, where it is cropped from when its opening is a different shape (screens and decks from the top left).
// EWC's pictures are renders made before the club opened, still a placeholder selection (Study 191).
export const KINDS = [
  { id: 'brand', label: 'Brand & Identity', word: 'brand & identity', c: ['#fbd3e6', '#f7a6cb', '#f25aa3', '#c93a82'] },
  { id: 'web', label: 'Website & Product', word: 'experiences', c: ['#d2f1f7', '#93dfec', '#2fc0d8', '#1d8ea3'] },
  { id: 'strategy', label: 'Strategy', word: 'strategy', c: ['#e3daf7', '#b9a3ea', '#7d55d4', '#5a36a8'] },
  { id: 'story', label: 'Storytelling', word: 'stories', c: ['#fdf0c4', '#f9dd85', '#f5c63c', '#d9a51c'] },
  { id: 'exp', label: 'Experiments', word: 'curiosity', c: ['#ececec', '#bdbdbd', '#222222', '#000000'], on: '#ffffff' },
];
export const INK = '#222222';
export const ALL4 = ['#f25aa3', '#7d55d4', '#2fc0d8', '#f5c63c'];
const I = '../';
export const PIECES = [
  { kind: 'brand', client: 'Tatsam', what: 'Brand identity', s: "For Tatsam, we built the brand of a workplace-wellbeing company around one belief: grow people's strengths, don't catalogue their deficits.", href: I + '180/case.html', pics: ['199/work/tatsam-phones.jpg'], cut: 'one' },
  { kind: 'brand', client: 'Secret Senses', what: 'Identity, packaging, illustration', s: 'For Secret Senses, we drew the identity, illustrations and packaging for an Indian hair-care brand.', href: I + '70/branding.html', pics: ['199/work/ss-set.jpg', '70/img/family.jpg', '70/img/box.jpg'], cut: 'top' },
  { kind: 'web', client: 'Agemo', what: 'Product design', s: 'For Agemo, we drew eight hypotheses twenty-six times to find the interface for a GenAI product nobody had seen before.', href: I + '139/case.html', pics: ['199/work/agemo-devices.jpg'], cut: 'one' },
  { kind: 'strategy', client: 'East West Club', what: 'Strategy', s: '[the sentence for East West Club: still to write]', ph: true, href: I + '191/index.html', pics: ['191/work/lounge.jpg', '191/work/golf-sim.jpg', '191/work/private-bay.jpg'], cut: 'columns' },
  { kind: 'strategy', client: 'Pratham USA', what: 'Communication strategy', s: 'For Pratham USA, we worked out why donors give once and stop, and designed the strategy to bring them back and keep them.', href: I + '192/index.html', pics: ['201/work/staged-pratham-wide.jpg', '201/work/staged-pratham-close.jpg'], cut: 'two', focus: [[.5,.85],[.35,.75]] },
  { kind: 'story', client: 'TomboyX', what: 'Investor storytelling', s: 'For TomboyX, we rewrote the story of a beloved underwear brand for three different investor rooms, in a down round.', href: I + '150/case.html', pics: ['201/work/staged-tbx-wide.jpg', '199/work/tbx-team.jpg', '201/work/staged-tbx-close.jpg'], cut: 'bottom', focus: [[.5,.85],[.5,.3],[.5,.7]] },
  { kind: 'story', client: 'Rachna Nivas', what: 'Voice', s: "For Rachna Nivas, we found the story of a Kathak soloist's work so her photographers, editors and apprentices could carry it.", href: I + '165/case.html', pics: ['201/work/staged-rachna-wide.jpg', '199/work/rachna-dance.jpg', '201/work/staged-rachna-close.jpg'], cut: 'left', focus: [[.5,.85],[.5,.25],[.5,.65]] },
  { kind: 'exp', client: 'Metro Museum of the Forgotten', what: 'Game', s: 'For ourselves, we built a museum of things people left on the Delhi Metro, as a game, from the real lost-and-found records.', href: I + '13/experiment.html', pics: ['199/img/mm-aisle.jpg', '199/img/mm-window.jpg', '199/img/mm-haze.jpg'], cut: 'right' },
].map(p => ({ ...p, pics: p.pics.map(x => I + x) }));
export const kindOf = (id) => KINDS.find(k => k.id === id);
