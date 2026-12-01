// The Markdown webview's CSP authorizes scripts using a per-preview nonce.
const bootstrap = document.currentScript as HTMLScriptElement;
function loadRenderer() {
  if (!document.querySelector('[data-mermaid-preview]')) return;
  document.removeEventListener('DOMContentLoaded', loadRenderer);
  window.removeEventListener('vscode.markdown.updateContent', loadRenderer);
  const script = document.createElement('script');
  script.src = new URL('renderer.js', bootstrap.src).href;
  script.nonce = bootstrap.nonce;
  document.head.append(script);
}

window.addEventListener('vscode.markdown.updateContent', loadRenderer);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadRenderer, { once: true });
} else {
  loadRenderer();
}
