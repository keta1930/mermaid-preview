import type MarkdownIt from 'markdown-it';

export function addMermaidFences(md: MarkdownIt): MarkdownIt {
  const original = md.renderer.rules.fence!;
  md.renderer.rules.fence = (tokens, index, options, env, renderer) => {
    const token = tokens[index];
    if (token.info.trim().split(/\s+/, 1)[0].toLowerCase() !== 'mermaid') {
      return original(tokens, index, options, env, renderer);
    }
    // Preserve the host's data-line and code-line attributes for synchronized scrolling.
    return `<div data-mermaid-preview${renderer.renderAttrs(token)}><pre class="mermaid-preview-source">${md.utils.escapeHtml(token.content)}</pre></div>\n`;
  };
  return md;
}
