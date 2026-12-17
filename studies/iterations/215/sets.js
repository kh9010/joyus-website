// Study 215: purple and yellow, brighter. One purple and one yellow everywhere (the J, the dots, the highlights, Say hi): the homepage
// had two purples (#7d55d4 in the J, #5a36a8 behind words) and a mustard (#d9a51c) for "stories". Pink and blue stay. No pale set.
// "stories" is ink on a yellow block: a yellow bright enough to be yellow cannot be read as letters on white.
export const SETS = {
  now: { name: 'Now', purple: '#5a36a8', jpurple: '#7d55d4', yellow: '#f5c63c' },
  a: { name: 'Same hues, full strength', purple: '#7a35f0', yellow: '#ffcb1f' },
  b: { name: 'Electric', purple: '#5b2bff', yellow: '#ffe000' },
  c: { name: 'Warm', purple: '#9a2ff0', yellow: '#ffb800' },
};
export const id = new URLSearchParams(location.search).get('c') || 'a';
export const set = SETS[id] || SETS.a;
export const jsvg = (t, s = set) => t.split('#7d55d4').join(s.jpurple || s.purple).split('#f5c63c').join(s.yellow);
