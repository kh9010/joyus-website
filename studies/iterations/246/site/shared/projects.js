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
    q: "How does a mental health app earn a stranger's trust?",
    opts: [
      "Clinical whites and blues, like proper healthcare",
      "Calm and natural, with soft round shapes",
      "Playful and fun, so it feels light"
    ],
    ours: 1, kindTag: "Brand identity", tags: ["India","Mental health","Brand identity","Logo design","App design","Brand voice","Brand guide"]
  },
  {
    id: "secret-senses", folder: "secret-senses-branding", client: "Secret Senses", title: "Secret Senses branding", label: "Secret Senses branding", kind: "brand", what: "Branding",
    q: "How do you look natural when every shampoo says it is?",
    opts: [
      "Photograph the ingredients and put them on the label",
      "Start from one hand-painted letter and grow the look from it",
      "A well-known typeface and a simple, modern logo"
    ],
    ours: 1, kindTag: "Brand identity", tags: ["India","Hair care","Brand identity","Logo design","Illustration","Pattern","Brand guide"]
  },
  {
    id: "ss-packaging", folder: "secret-senses-packaging", client: "Secret Senses", title: "Secret Senses packaging", label: "Secret Senses packaging", kind: "brand", what: "Packaging",
    q: "How do you make an oil, a shampoo and an elixir look like family?",
    opts: [
      "The same label on everything, in different colors",
      "Paint the plants, and give each product its own border",
      "One big logo, the same size on all of them"
    ],
    ours: 1, kindTag: "Packaging design", tags: ["India","Hair care","Packaging design","Label design","Illustration","Pattern"]
  },
  {
    id: "agemo-design", folder: "agemo-product-design", client: "Agemo", title: "Agemo product design", label: "Agemo product design", kind: "web", what: "Product design",
    q: "How do you build for the expert without shutting out the beginner?",
    opts: [
      "A simple mode and an expert mode",
      "Two products, one for each",
      "One page that goes deeper as you read"
    ],
    ours: 2, kindTag: "Product design", tags: ["UK","GenAI","Product design","Onboarding","Wireframes"]
  },
  {
    id: "ewc", folder: "east-west-club", client: "East West Club", title: "East West Club", label: "East West Club, strategy", kind: "strategy", what: "Strategy",
    q: "How do you sell memberships to a club that isn't built yet?",
    opts: [
      "Design the space and perks first, then go and sell",
      "Go after members of other clubs in town",
      "Find out what kinds of people want it, then design for them"
    ],
    ours: 2, kindTag: "Strategy", tags: ["USA","Hospitality","Strategy","Member personas","Offer design","Audience segmentation"]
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
    q: "You are unmistakable in person and flat on paper. What do you do?",
    opts: [
      "Pay a professional to rewrite it in sharper copy",
      "List more about you, so people find a hook",
      "Write the way you speak"
    ],
    ours: 2, kindTag: "Voice", tags: ["USA","Kathak","Voice","Artist biography","Personal brand","First-person writing","Brand book","Social video"]
  },
  {
    id: "gliitch", folder: "gliitch", client: "Gliitch", title: "Gliitch", label: "Gliitch, branding", kind: "brand", what: "Brand identity",
    q: "You market other people's brands. Where does your own go?",
    opts: [
      "Big, so everyone remembers you",
      "Small, on every piece of work",
      "Nowhere. Only the client's brand shows"
    ],
    ours: 1, kindTag: "Brand identity", tags: ["Hong Kong","Restaurant marketing","Brand identity","Logo design","Motion branding","Sub-brand logos","Brand guidelines"]
  },
  {
    id: "agemo-strategy", folder: "agemo-product-strategy", client: "Agemo", title: "Agemo product strategy", label: "Agemo product strategy", kind: "strategy", what: "Product strategy",
    q: "How do you get people to try a tool they don't understand yet?",
    opts: [
      "Walk every new user through a first build",
      "Cut features, so there is less to learn",
      "Give them something that works, to copy and change"
    ],
    ours: 2, kindTag: "Product strategy", tags: ["UK","GenAI","Product strategy","User research","User journey","Onboarding"]
  },
  {
    id: "agemo-story", folder: "agemo-storytelling", client: "Agemo", title: "Agemo storytelling", label: "Agemo storytelling", kind: "story", what: "Storytelling",
    q: "Which headline would get you to try an AI tool?",
    opts: [
      "Outsource to AI",
      "AI tools. For every job.",
      "There's a tool for that."
    ],
    ours: 0, kindTag: "Storytelling", tags: ["UK","GenAI","Storytelling","Positioning","Messaging","Copywriting"]
  }
];
const at = (f) => new URL('../' + f, import.meta.url).href;
export const PROJECTS = LIST.map(p => ({ ...p, href: at(p.folder + '/'), picture: at('shared/work/' + p.id + '.webp'), mid: at('shared/work/mid/' + p.id + '.webp'), small: at('shared/work/small/' + p.id + '.webp') }));
