import mermaid from 'mermaid';

let generation = 0;
let rendering = false;
let nextId = 0;
let activeTheme = '';
const completed = new WeakMap<Element, { source: string; theme: string; result: Element }>();

function themeName() {
  return document.body.matches('.vscode-dark, .vscode-high-contrast') ? 'dark' : 'default';
}

// VS Code can replace a fence's children, or reuse the fence, during an asynchronous render.
async function renderAll() {
  generation++;
  if (rendering) return;
  rendering = true;
  try {
    let pass: number;
    do {
      pass = generation;
      const theme = themeName();
      if (activeTheme !== theme) {
        mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', suppressErrorRendering: true, theme });
        activeTheme = theme;
      }
      for (const block of document.querySelectorAll('[data-mermaid-preview]')) {
        if (pass !== generation) break;
        const pre = block.querySelector<HTMLElement>(':scope > pre.mermaid-preview-source');
        if (!pre) continue;
        const source = pre.textContent ?? '';
        const cached = completed.get(block);
        if (cached?.source === source && cached.theme === theme && cached.result.parentNode === block) continue;

        const scratch = document.createElement('div');
        scratch.className = 'mermaid-preview-scratch';
        document.body.append(scratch);
        const result = document.createElement('div');
        let success = false;
        try {
          const { svg } = await mermaid.render(`mermaid-preview-${++nextId}`, source, scratch);
          result.innerHTML = svg;
          success = true;
        } catch (error) {
          result.className = 'mermaid-preview-error';
          result.textContent = error instanceof Error ? error.message : String(error);
        } finally {
          scratch.remove();
        }
        if (!pre.isConnected || pre.parentNode !== block || pre.textContent !== source || pass !== generation) continue;
        block.replaceChildren(pre, result);
        pre.hidden = success;
        completed.set(block, { source, theme, result });
      }
    } while (pass !== generation);
  } finally {
    rendering = false;
  }
}

window.addEventListener('vscode.markdown.updateContent', renderAll);
new MutationObserver(renderAll).observe(document.body, { attributes: true, attributeFilter: ['class'] });
void renderAll();
