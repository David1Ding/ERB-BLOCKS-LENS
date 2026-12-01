// Offsets are UTF-16 columns, just like VS Code Positions.
function regions(lines) {
  const java = [], ruby = [];
  let inTag = false;
  for (let line = 0; line < lines.length; line++) {
    const text = lines[line];
    const emit = (list, start, end) => { if (end > start) list.push({line, start, end}); };
    if (!inTag && /^[\t ]*%(?![%=>])/.test(text)) {
      emit(ruby, 0, text.length);
      continue;
    }
    let col = 0;
    const tags = /<%%|<%/g;
    while (col < text.length) {
      if (inTag) {
        const end = text.indexOf('%>', col);
        if (end === -1) { emit(ruby, col, text.length); break; }
        emit(ruby, col, end + 2);
        col = end + 2;
        inTag = false;
      } else {
        tags.lastIndex = col;
        let match;
        do { match = tags.exec(text); } while (match && match[0] === '<%%');
        if (!match) { emit(java, col, text.length); break; }
        emit(java, col, match.index);
        col = match.index;
        inTag = true;
      }
    }
  }
  return {java, ruby};
}
module.exports = {regions};
