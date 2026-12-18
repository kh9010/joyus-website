// C: numbered lines. The number is a small word in front of each answer; when ours is chosen its number becomes a stone.
function mark() { growMark(); }
function clearMarks() { clearCut(); }
function afterShowC() { [...$('opts').children].forEach((b, i) => b.style.setProperty('--n', `"${i + 1}"`)); }
new MutationObserver(afterShowC).observe($('opts'), { childList: true });
