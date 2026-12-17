// Klydo is named (Kahran, 3 Dec: "we can definitely say Clydo"). Its people are not, nor its rivals, investors or vendors.
// Those names are kept here as hashes so this file does not print them either.
const crypto = require('node:crypto');
const BANNED = new Set(["6bc9e70e253bcf5f","720cf1cd99be79bc","ba191cdf1c2b0c11","a8b83517fef0f11c","2eae4629227f1efb","0dd0ddccaf41abc1","f61622fdc7ab3ac3","924ff8501b6acfd3","87b5cac2b9d245f5","d743dbca8fb5f001","5aae7627fbbdb1ca","d61d2a3588dc176c","804b33542c3172aa","4603a0713480d23d","a2acfac793fcfd3c","d136ed3d7cefdb2c","4cda3099090d66c6","0942ceb4caa62231","9579d74365d63f9d","aa03bd0734ef137d","17f2f99c91d24510","236af15780171eef","67a29c162b7deb4c","8458b1d651d9faf2","e79057ffd0f9485a","372fb41298889bc4","7cf08cea8890b16c","000305c8f8d99edb","360c5da65e55c89e","b4a88f5962fc2a33","fa1127852ed8507e","e5f2f4ada0333086","01c854795e618485","ee30c1fcc18982df","bcaee9d9573aa21a","6ed5c0fab739054a"]);
const h = (w) => crypto.createHash('sha256').update(w).digest('hex').slice(0, 16);
exports.named = (text) => [...new Set(text.toLowerCase().split(/[^a-z]+/).filter(w => w && BANNED.has(h(w))))];
exports.figures = (text) => text.match(/[$£€₹]\s?\d[\d,.]*|\b(million|billion|crore|lakhs?|rupees?)\b|\b\d[\d,.]*\s?(employees|orders)\b|\b(CPO|CAC|ARR|GMV|ROAS)\b/gi) || [];
