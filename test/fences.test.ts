import assert from 'node:assert/strict';
import { test } from 'node:test';
import MarkdownIt from 'markdown-it';
import { addMermaidFences } from '../src/fences';

test('Mermaid fences preserve literal source, source-line attributes and diagram count', () => {
  const md = new MarkdownIt();
  md.core.ruler.push('fixture-line-map', state => {
    for (const token of state.tokens) if (token.map) token.attrSet('data-line', String(token.map[0]));
  });
  addMermaidFences(md);
  const html = md.render('~~~Mermaid\nflowchart LR\nA["<tag> & label"]\n~~~\n\n```mermaid\npie\n```');
  assert.equal(html.match(/data-mermaid-preview/g)?.length, 2);
  assert.match(html, /data-line="5"/);
  assert.match(html, /&lt;tag&gt; &amp; label/);
});

test('ordinary Markdown and fences go through the existing renderer', () => {
  const source = '# Title\n\n```js\nconsole.log("mermaid")\n```\n\n`mermaid`\n';
  assert.equal(addMermaidFences(new MarkdownIt()).render(source), new MarkdownIt().render(source));
});
