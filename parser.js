// Heuristic scanner for conventional, single-line ERB control tags.
function parse(lines) {
  const stack = [], groups = [], at = new Map();
  function token(code, line, col) {
    const leading = code.match(/^\s*/)[0].length;
    code = code.trim().replace(/\s+#.*$/, '').trim();
    const keyword = code.match(/^(if|unless|case|while|until|for|begin|def|class|module|elsif|else|when|rescue|ensure|end)\b/)?.[1];
    // Do not mistake a modifier or a quoted "do" for an opener.
    const unquoted = code.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '');
    const iterator = !keyword && unquoted.match(/\.\s*(each\w*|times|map|collect|select|reject|loop)\b[^;]*?\s+(do)\s*(?:\|[^|]*\|)?\s*$/);
    if (!keyword && !iterator) return;
    const word = keyword || 'do';
    const start = col + leading + (iterator ? iterator.index + iterator[0].lastIndexOf('do') : 0);
    // Locate the original `do` column even if an earlier quoted string was removed.
    const actualStart = iterator ? col + leading + (code.match(/\bdo\s*(?:\|[^|]*\|)?\s*$/)?.index ?? 0) : start;
    const range = {line, start:actualStart, end:actualStart+word.length};
    if (word === 'end') {
      if (!/^end\s*$/.test(code) || !stack.length) return;
      const group = stack.pop();
      group.parts.push(range);
      groups.push(group);
      for (const p of group.parts) {
        if (!at.has(p.line)) at.set(p.line, []);
        at.get(p.line).push({group, part:p});
      }
    } else if (['elsif','else','when','rescue','ensure'].includes(word)) {
      if (stack.length) stack[stack.length-1].parts.push(range);
    } else if (!unquoted.includes(';') && !/^def\b[^;]*\)\s*=/.test(unquoted) && !/^def\s+\w+\s*=/.test(unquoted)) {
      stack.push({depth:stack.length, parts:[range]});
    }
  }
  lines.forEach((text, line) => {
    const percent = /^(\s*)%(?![%=>])/.exec(text);
    if (percent) { token(text.slice(percent[0].length), line, percent[0].length); return; }
    for (const m of text.matchAll(/<%(?![%#=])(-?)(.*?)\-?%>/g)) token(m[2], line, m.index+2+m[1].length);
  });
  return {groups, at};
}
module.exports = {parse};
