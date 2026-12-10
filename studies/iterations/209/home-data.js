// What the three pages share: the wireframe's words (Study 13's one page) and the work picked on 8 Dec.
// The words are the wireframe's, unchanged; a line in [brackets] is still to write.
globalThis.HOME = {
  pills: [
    { id: 'brand', label: 'Brand & Identity', blank: 'brand & identity' },
    { id: 'web', label: 'Website & Product', blank: 'websites & products' },
    { id: 'strategy', label: 'Strategy', blank: 'strategy' },
    { id: 'story', label: 'Storytelling', blank: 'stories' },
  ],
  // sentences are the site map's (pages.json "line"); two pieces have none yet
  pieces: [
    { pill: 'brand', client: 'Tatsam', piece: 'branding', s: "For Tatsam, we built the brand of a workplace-wellbeing company around one belief: grow people's strengths, don't catalogue their deficits.", tags: ['branding', 'client work'], href: '../180/case.html', img: '../180/shots/case-wide-mountain.png' },
    { pill: 'brand', client: 'Secret Senses', piece: 'branding', s: 'For Secret Senses, we drew the identity, illustrations and packaging for an Indian hair-care brand.', tags: ['identity', 'packaging', 'illustration'], href: '../70/branding.html', img: '../70/img/family.jpg' },
    { pill: 'web', client: 'Agemo', piece: 'product design', s: 'For Agemo, we drew eight hypotheses twenty-six times to find the interface for a GenAI product nobody had seen before.', tags: ['product design', 'client work'], href: '../139/case.html', img: '../139/shots/wide-read.png' },
    { pill: 'web', client: 'Agemo', piece: 'product strategy', s: 'For Agemo, we set the product strategy for a GenAI startup with nothing to copy.', tags: ['product strategy', 'client work'], href: '../142/case.html', img: '../142/shots/wide-landed.png' },
    { pill: 'web', client: 'Pratham USA', piece: 'communication strategy', s: 'For Pratham USA, we worked out why donors give once and stop, and designed the strategy to bring them back and keep them.', tags: ['communication strategy', 'client work'], href: '../192/index.html', img: '../192/shots/a-wide-pages.png' },
    { pill: 'strategy', client: 'East West Club', piece: 'strategy', s: '[the sentence for East West Club: still to write]', tags: ['strategy', 'client work'], href: '../191/index.html', img: '../191/shots/a-wide-full.png', ph: true },
    { pill: 'story', client: 'TomboyX', piece: 'investor storytelling', s: 'For TomboyX, we rewrote the story of a beloved underwear brand for three different investor rooms, in a down round.', tags: ['storytelling', 'client work'], href: '../150/case.html', img: '../150/shots/wide-four.png' },
    { pill: 'story', client: 'Agemo', piece: 'storytelling', s: '[the sentence for Agemo storytelling: still to write]', tags: ['storytelling', 'client work'], href: '../143/a.html', img: '../143/shots/a-wide-mid-2.png', ph: true },
    { pill: 'story', client: 'Rachna Nivas', piece: 'voice', s: "For Rachna Nivas, we found the story of a Kathak soloist's work so her photographers, editors and apprentices could carry it.", tags: ['storytelling', 'client work'], href: '../165/case.html', img: '../165/shots/case-wide-counting.png' },
  ],
  // the wireframe's eleven names, in its order
  logos: ['Klydo', 'TomboyX', 'Agemo', 'Pratham USA', 'ConveGenius', 'Rachna Nivas', 'Tatsam', 'XTDB', 'Gliitch', 'Secret Senses', 'East West Club'],
  words: {
    nav: ['work', 'about', 'say hi'],
    hero: 'We reimagine',
    heroLine: '[the two-line description: still to write]',
    newsH: 'Newsletter', newsLine: 'Once a quarter.', newsPh: '[the line]', newsBtn: 'subscribe', newsFine: 'We only use your email for this.', newsDone: "You're in.",
    logosH: "Who we've worked with",
    aboutH: 'About', aboutBig: '[who we are, in one or two lines]', people: [['Kahran Singh', '[one line]'], ['Divya Tak', '[one line]']],
    hiH: 'Say hi', hiBig: '[one line]', hiFields: ['name', 'email', "what's on your mind"], hiBtn: 'send', hiDone: 'Thanks. Talk soon.',
    foot: '© 2026 · Joyus Studio · Kahran Singh & Divya Tak', footHi: 'say hi', mail: 'hello@joyus.studio', footFind: 'find us', podcast: 'podcast',
  },
};
