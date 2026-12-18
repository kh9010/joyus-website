// 212's pieces and words, with the set's purple and yellow
import { KINDS as K, PIECES as P } from '../212/data.js';
import { set, id } from './sets.js';
export const PIECES = P;
export const KINDS = K.map(k => id === 'now' ? k : k.id === 'strategy' ? { ...k, c: [k.c[0], k.c[1], set.purple, set.purple] } : k.id === 'story' ? { ...k, c: [k.c[0], k.c[1], set.yellow, '#222222'] } : k);
export const kindOf = (x) => KINDS.find(k => k.id === x);
