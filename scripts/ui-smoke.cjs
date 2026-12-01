const { _electron: electron, expect } = require('@playwright/test');
const { downloadAndUnzipVSCode, resolveCliPathFromVSCodeExecutablePath } = require('@vscode/test-electron');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { version } = require('../package.json');

async function main() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const output = path.resolve('.file/tmp', date + '-validation');
  await fs.mkdir(output, { recursive: true });
  const run = await fs.mkdtemp(path.join(output, 'ui-'));
  const executablePath = process.env.VSCODE_EXECUTABLE_PATH || await downloadAndUnzipVSCode({
    version: '1.96.4', cachePath: path.join(output, 'vscode'),
  });
  const profile = path.join(run, 'profile');
  const args = ['--user-data-dir=' + profile, '--extensions-dir=' + path.join(run, 'extensions')];
  await fs.mkdir(path.join(profile, 'User'), { recursive: true });
  await fs.writeFile(path.join(profile, 'User/settings.json'), JSON.stringify({
    'workbench.startupEditor': 'none', 'extensions.autoUpdate': false,
    'telemetry.telemetryLevel': 'off', 'update.mode': 'none', 'editor.minimap.enabled': false,
  }));
  const vsix = path.resolve(`mermaid-preview-${version}.vsix`);
  const install = [...args, '--install-extension', vsix];
  if (process.env.VSCODE_CLI_JS_PATH) {
    execFileSync(executablePath, [process.env.VSCODE_CLI_JS_PATH, ...install], {
      stdio: 'inherit', env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' },
    });
  } else {
    execFileSync(resolveCliPathFromVSCodeExecutablePath(executablePath), install, {
      stdio: 'inherit', env: { ...process.env, DONT_PROMPT_WSL_INSTALL: '1' },
    });
  }
  const app = await electron.launch({ executablePath, args: [...args, '--locale=en', '--no-sandbox',
    '--disable-gpu', '--disable-updates', '--skip-welcome', '--skip-release-notes', '--disable-workspace-trust', path.resolve('examples/sample.md')] });
  const page = await app.firstWindow();
  try {
    await page.locator('.monaco-workbench').waitFor();
    await page.locator('.monaco-editor .view-lines').first().waitFor();
    await page.keyboard.press('Control+Shift+p');
    await page.locator('.quick-input-widget input[type=text]').fill('>Mermaid Preview: 打开示例');
    await page.locator('.quick-input-list .monaco-list-row').filter({ hasText: 'Mermaid Preview: 打开示例' }).first().click();
    const findPreview = () => page.frames().find(f => f.url().includes('/fake.html'));
    await expect.poll(() => !!findPreview(), { timeout: 30000 }).toBe(true);
    const frame = findPreview();
    const diagrams = frame.locator('svg[aria-roledescription]');
    await expect(diagrams).toHaveCount(2, { timeout: 30000 });
    await expect(diagrams.first()).toContainText('编写 Markdown');
    await expect(diagrams.last()).toContainText('显示 Mermaid 图');
    await page.screenshot({ path: path.join(run, 'preview.png') });

    const input = page.locator('.monaco-editor .view-lines').first();
    await input.click();
    await page.keyboard.press('Control+a');
    const fixture = ['# Preview', '```mermaid', 'flowchart LR', 'A[Live update] --> B', '```',
      '```mermaid', 'invalid diagram', '```', '```js', 'const regularCode = 1;', '```'].join('\n');
    await page.keyboard.insertText(fixture);
    await expect(diagrams.first()).toContainText('Live update', { timeout: 20000 });
    await expect(frame.locator('pre').filter({ hasText: 'regularCode' })).toBeVisible();
    if (await frame.locator('[data-mermaid-preview]').count()) {
      await expect(frame.locator('.mermaid-preview-error')).toBeVisible();
    }
    await page.keyboard.press('Control+a');
    await page.keyboard.insertText(fixture.replace('invalid diagram', 'flowchart LR\nC[Recovered] --> D'));
    await expect(diagrams).toHaveCount(2);
    await expect(diagrams.last()).toContainText('Recovered');
    console.log('PASS: packaged extension, example command, two diagrams, live edit, ordinary code, and recovery.');
  } catch (error) {
    for (const f of page.frames().slice(1)) console.error('Preview:', (await f.locator('body').innerText({ timeout: 1500 }).catch(() => '')).slice(-1500));
    console.error('Frames:', page.frames().map(f => [f.name(), f.url().slice(0, 135)]));
    console.error((await page.locator('body').innerText()).slice(-2200));
    await page.screenshot({ path: path.join(run, 'failure.png') });
    throw error;
  } finally {
    await app.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
