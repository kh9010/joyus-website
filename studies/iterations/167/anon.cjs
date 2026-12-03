// The company is not named (Kahran, 3 Dec). This holds the names that must not appear: the company's (and the ways
// a transcript spells it), its people, its rival, its city. They are kept as hashes so this file does not name them either.
const crypto = require('node:crypto');
const BANNED = new Set(["0e6819d380180b74","e8149836035b55a7","68727d55025d89f9","d751d926bdf5db2a","73bd4486e69489d3","103d423339f16e6d","fbb38a1bf72d8a55","30171777bec9333c","74c80e8331d3d20c","50008c2758803aa1","04cd246f307e2b61","9918b4be9b1cccf8","6bc9e70e253bcf5f","720cf1cd99be79bc","ba191cdf1c2b0c11","a8b83517fef0f11c","2eae4629227f1efb","0dd0ddccaf41abc1","f61622fdc7ab3ac3","924ff8501b6acfd3","7cf08cea8890b16c","c5508df96097559e","6b465516e7221fc6","000305c8f8d99edb","360c5da65e55c89e","fa1127852ed8507e","e5f2f4ada0333086","4e8c67d62118bf11","aa989db8f660dd71"]);
const h = (w) => crypto.createHash('sha256').update(w).digest('hex').slice(0, 16);
// Returns the words of text that are banned names, and any money or order figures.
exports.named = (text) => [...new Set(text.toLowerCase().split(/[^a-z]+/).filter(w => w && BANNED.has(h(w))))];
exports.figures = (text) => text.match(/[\$£€₹]\s?\d[\d,.]*|\b(million|billion|crore|lakh|rupees?)\b|\b\d[\d,.]*\s?(employees|orders)\b|\bCPO\b|\bARR\b/gi) || [];
