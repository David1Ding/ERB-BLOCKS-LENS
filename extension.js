const vscode = require('vscode');
const {parse} = require('./parser');
const {regions} = require('./regions');
function activate(context) {
  const colors = [vscode.ThemeColor ? new vscode.ThemeColor('editorBracketHighlight.foreground1') : '#569cd6', new vscode.ThemeColor('editorBracketHighlight.foreground2'),new vscode.ThemeColor('editorBracketHighlight.foreground3')];
  const markers = colors.map(color => vscode.window.createTextEditorDecorationType({color, fontWeight:'bold'}));
  const active = vscode.window.createTextEditorDecorationType({backgroundColor:new vscode.ThemeColor('editor.findMatchHighlightBackground'),border:'1px solid',borderColor:new vscode.ThemeColor('editor.findMatchBorder')});
  const tones = ['java','ruby'].map(language => vscode.window.createTextEditorDecorationType({
    backgroundColor: new vscode.ThemeColor(`erbBlockLens.${language}Background`),
    rangeBehavior: vscode.DecorationRangeBehavior.ClosedClosed
  }));
  const rendered = new WeakMap();
  const cache = new WeakMap();
  const supported = doc => /\.erb$/i.test(doc.fileName);
  function model(doc) {
    const hit = cache.get(doc);
    if (hit && hit.version === doc.version) return hit.value;
    const lines = doc.getText().split(/\r?\n/);
    const value = parse(lines);
    if (doc.languageId === 'java-erb') {
      const segments = regions(lines);
      value.tones = [segments.java.map(range), segments.ruby.map(range)];
    }
    cache.set(doc, {version:doc.version,value});
    return value;
  }
  const range = p => new vscode.Range(p.line,p.start,p.line,p.end);
  function selected(editor, data) {
    const pos = editor.selection.active;
    const entries = data.at.get(pos.line) || [];
    return entries.find(({part:p}) => pos.character >= p.start && pos.character <= p.end) || (entries.length === 1 ? entries[0] : undefined);
  }
  function refresh(editor) {
    if (!editor || !supported(editor.document)) return;
    const data = model(editor.document);
    const tints = editor.document.languageId === 'java-erb' &&
      vscode.workspace.getConfiguration('erbBlockLens', editor.document.uri).get('regionTints', true);
    const prior = rendered.get(editor);
    if (!prior || prior.data !== data || prior.tints !== tints) {
      tones.forEach((tone, i) => editor.setDecorations(tone, tints ? data.tones[i] : []));
      rendered.set(editor, {data, tints});
    }
    const buckets = markers.map(() => []);
    for (const group of data.groups) for (const p of group.parts) buckets[group.depth % markers.length].push(range(p));
    // Keep the Ruby grammar's foreground colors in the hybrid language mode.
    markers.forEach((marker,i) => editor.setDecorations(marker,editor.document.languageId === 'java-erb' ? [] : buckets[i]));
    const match = selected(editor,data);
    editor.setDecorations(active, match ? match.group.parts.map(range) : []);
  }
  let timer;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => vscode.window.visibleTextEditors.forEach(refresh), 100);
  }
  context.subscriptions.push(...markers,...tones,active,{dispose:()=>clearTimeout(timer)},
    vscode.window.onDidChangeVisibleTextEditors(schedule),
    vscode.workspace.onDidChangeConfiguration(e => { if (e.affectsConfiguration('erbBlockLens.regionTints')) schedule(); }),
    vscode.window.onDidChangeTextEditorSelection(e=>{ if(supported(e.textEditor.document)) schedule(); }),
    vscode.workspace.onDidChangeTextDocument(e=>{ if(supported(e.document)) schedule(); }),
    vscode.commands.registerCommand('erbBlockLens.jump', () => {
      const editor = vscode.window.activeTextEditor;
      const match = editor && supported(editor.document) && selected(editor,model(editor.document));
      if (!match) { vscode.window.setStatusBarMessage('ERB Block Lens: place the cursor on a matched ERB control line.',2500); return; }
      const parts = match.group.parts;
      const p = parts[(parts.indexOf(match.part)+1)%parts.length];
      const target = new vscode.Position(p.line,p.start);
      editor.selection = new vscode.Selection(target,target);
      editor.revealRange(range(p));
    }));
  schedule();
}
module.exports = {activate};
