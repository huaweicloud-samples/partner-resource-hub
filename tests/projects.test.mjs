import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, cp, rm, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

test('project and legacy posts coexist, with shared files and validated translations', async t => {
  const root = await mkdtemp(join(tmpdir(), 'prh-test-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const file of ['package.json', 'scripts/build-manifest.mjs', 'assets/vendor/marked.min.js']) {
    await cp(new URL('../' + file, import.meta.url), join(root, file));
  }
  const { buildManifest, CATEGORIES } = await import(pathToFileURL(join(root, 'scripts/build-manifest.mjs')));
  for (const {dir} of CATEGORIES) await mkdir(join(root, 'content', dir), {recursive: true});
  const build = () => buildManifest({silent:true});
  const project = join(root, 'content/solutions/sample');
  await mkdir(join(project, 'files'), {recursive:true});
  const md = '---\ntitle: Sample\ndate: 2026-01-01\nexcerpt: Sample\ntags: [test]\n---\n';
  const en = join(project, 'README.en.md');
  await writeFile(join(project, 'README.zh.md'), md);
  await assert.rejects(build(), /README.en.md/);
  await writeFile(en, md + '[Download](<./files/示例 1.zip>)');
  await assert.rejects(build(), /示例 1.zip/);
  await writeFile(join(project, 'files/示例 1.zip'), 'abc');
  await writeFile(join(project, 'files/~$temp.pptx'), '');
  await writeFile(join(root, 'content/demos/old.zh.md'), md);
  await writeFile(join(root, 'content/demos/old.en.md'), md);
  const {resources} = await build();
  assert.equal(resources.length, 2);
  const record = resources.find(r => r.slug === 'sample');
  assert.equal(record.translations.en.contentPath, 'content/solutions/sample/README.en.md');
  assert.deepEqual(record.attachments, [{name:'示例 1.zip', path:'content/solutions/sample/files/示例 1.zip', size:3}]);
  const output = join(root, 'content/manifest.json');
  const before = await readFile(output, 'utf8');
  await writeFile(en, md + '![Diagram](./images/missing.png)');
  await assert.rejects(build(), /missing.png/);
  assert.equal(await readFile(output, 'utf8'), before);
  await writeFile(en, md.replace('01-01','01-02'));
  await assert.rejects(build(), /date/);
  await writeFile(en, md);
  await writeFile(join(root, 'content/solutions/sample.en.md'), md);
  await assert.rejects(build(), /slug/);
});
