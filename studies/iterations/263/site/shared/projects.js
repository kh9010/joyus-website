// Every project, once: the homepage, All work, the row of projects and the tags all read this.
// A new project: add it here, its page in a folder of its own, and its pictures: shared/work/<id>.webp (1600 x 1000), shared/work/mid/<id>.webp (960 x 600), shared/work/small/<id>.webp (320 x 200) and, for links shared in chats, shared/share/<id>.jpg (1200 x 630). Then node site-parts/stamp.mjs.
// tags: the place, the industry, the kind of work, then what was made. kindTag: the one the homepage leaves out, because the kind is already written over the question (All work too, when the title says it). ours: which answer we chose, counted from 0.
export const KINDS = [
  {"id":"brand","label":"Brand & Identity","word":"brand & identity","c":["#fbd3e6","#f7a6cb","#f25aa3","#c93a82"]},
  {"id":"web","label":"Website & Product","word":"experiences","c":["#d2f1f7","#93dfec","#2fc0d8","#1d8ea3"]},
  {"id":"strategy","label":"Strategy","word":"strategy","c":["#e3daf7","#b9a3ea","#7a35f0","#7a35f0"]},
  {"id":"story","label":"Storytelling","word":"stories","c":["#fdf0c4","#f9dd85","#ffcb1f","#222222"]}
];
const LIST = [
  {
    id: "tatsam", folder: "tatsam", client: "Tatsam", title: "Tatsam", label: "Tatsam, branding", kind: "brand", what: "Brand identity",
    q: "How do you earn trust when no one has heard of you?",
    opts: [
      "Look official, like a clinic",
      "Look calm and warm, so they feel at ease",
      "Look fun, so it feels easy to try"
    ],
    ours: 1, kindTag: "Brand identity", tags: ["India","Mental health","Brand identity","Logo design","App design","Brand voice","Brand guide"]
  },
  {
    id: "secret-senses", folder: "secret-senses-branding", client: "Secret Senses", title: "Secret Senses branding", label: "Secret Senses branding", kind: "brand", what: "Branding",
    q: "All you have is a name. What do you do first?",
    opts: [
      "Paint its first letter by hand",
      "Photograph the ingredients",
      "Find a typeface you love"
    ],
    ours: 0, kindTag: "Brand identity", tags: ["India","Hair care","Brand identity","Logo design","Illustration","Pattern","Brand guide"]
  },
  {
    id: "ss-packaging", folder: "secret-senses-packaging", client: "Secret Senses", title: "Secret Senses packaging", label: "Secret Senses packaging", kind: "brand", what: "Packaging",
    q: "How do you make four products look like one brand?",
    opts: [
      "Change the color, and keep everything else",
      "Paint different flowers for each, in one style",
      "Change the bottle, and keep the label"
    ],
    ours: 1, kindTag: "Packaging design", tags: ["India","Hair care","Packaging design","Label design","Illustration","Pattern"]
  },
  {
    id: "agemo-design", folder: "agemo-product-design", client: "Agemo", title: "Agemo product design", label: "Agemo product design", kind: "web", what: "Product design",
    q: "How much do you show someone on the first screen?",
    opts: [
      "Only the basics, so nobody gets lost",
      "Everything, so the experts can get going",
      "A little, with more detail as they read"
    ],
    ours: 2, kindTag: "Product design", tags: ["UK","GenAI","Product design","Onboarding","Wireframes"]
  },
  {
    id: "ewc", folder: "east-west-club", client: "East West Club", title: "East West Club", label: "East West Club, strategy", kind: "strategy", what: "Strategy",
    q: "How do you fill a room that doesn't exist yet?",
    opts: [
      "Find out who would come, then build it for them",
      "Build it beautifully, then open the doors",
      "Invite the people from the room next door"
    ],
    ours: 0, kindTag: "Strategy", tags: ["USA","Hospitality","Strategy","Member personas","Offer design","Audience segmentation"]
  },
  {
    id: "pratham", folder: "pratham", client: "Pratham USA", title: "Pratham USA", label: "Pratham USA, communication strategy", kind: "strategy", what: "Communication strategy",
    q: "Why do people stay with you? How do you find out?",
    opts: [
      "Read it in the numbers you have",
      "Ask your team, who see them most",
      "Ask them, and map the whole journey"
    ],
    ours: 2, kindTag: "Communication strategy", tags: ["USA","Nonprofit","Communication strategy","Donor research","Donor journey","Donor survey","Stakeholder interviews","Touchpoint audit"]
  },
  {
    id: "tomboyx", folder: "tomboyx", client: "TomboyX", title: "TomboyX", label: "TomboyX, investor storytelling", kind: "story", what: "Investor storytelling",
    q: "What do you tell investors who all want something different?",
    opts: [
      "Everything, so nothing is missed",
      "One story, led by the numbers",
      "A true version for each of them"
    ],
    ours: 2, kindTag: "Investor storytelling", tags: ["USA","Apparel","Investor storytelling","Pitch deck","Data storytelling","Copywriting"]
  },
  {
    id: "rachna", folder: "rachna-nivas", client: "Rachna Nivas", title: "Rachna Nivas", label: "Rachna Nivas, personal brand", kind: "story", what: "Voice",
    q: "Who wrote your bio, and have they met you?",
    opts: [
      "A professional. We spoke once",
      "My résumé, more or less",
      "I did, the way I talk"
    ],
    ours: 2, kindTag: "Voice", tags: ["USA","Kathak","Voice","Artist biography","Personal brand","First-person writing","Brand book","Social video"]
  },
  {
    id: "gliitch", folder: "gliitch", client: "Gliitch", title: "Gliitch", label: "Gliitch, branding", kind: "brand", what: "Brand identity",
    q: "How do you get noticed without getting in the way?",
    opts: [
      "Put your logo at the top of everything you make",
      "Make a small mark that fits on anything",
      "Leave your name off, and let the work speak"
    ],
    ours: 1, kindTag: "Brand identity", tags: ["Hong Kong","Restaurant marketing","Brand identity","Logo design","Motion branding","Sub-brand logos","Brand guidelines"]
  },
  {
    id: "agemo-strategy", folder: "agemo-product-strategy", client: "Agemo", title: "Agemo product strategy", label: "Agemo product strategy", kind: "strategy", what: "Product strategy",
    q: "How do you turn lurkers into makers?",
    opts: [
      "Hand them something that works, to play with and change",
      "Walk them through it, step by step",
      "Give them less to look at"
    ],
    ours: 0, kindTag: "Product strategy", tags: ["UK","GenAI","Product strategy","User research","User journey","Onboarding"]
  },
  {
    id: "agemo-story", folder: "agemo-storytelling", client: "Agemo", title: "Agemo storytelling", label: "Agemo storytelling", kind: "story", what: "Storytelling",
    q: "How do you keep a new product from sounding like every other app?",
    opts: [
      "Say what job it does for people",
      "Give it a name of its own",
      "Explain how it works"
    ],
    ours: 0, kindTag: "Storytelling", tags: ["UK","GenAI","Storytelling","Positioning","Messaging","Copywriting"]
  }
];
const at = (f) => new URL('../' + f, import.meta.url).href;
export const PROJECTS = LIST.map(p => ({ ...p, href: at(p.folder + '/'), picture: at('shared/work/' + p.id + '.webp'), mid: at('shared/work/mid/' + p.id + '.webp'), small: at('shared/work/small/' + p.id + '.webp') }));
