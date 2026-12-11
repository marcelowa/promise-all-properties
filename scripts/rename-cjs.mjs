import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cjsDir = fileURLToPath(new URL('../lib/cjs/', import.meta.url));

async function renameCjsFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const path = join(directory, entry.name);

    if (entry.isDirectory()) {
      await renameCjsFiles(path);
    } else if (entry.name.endsWith('.js.map')) {
      const renamed = path.slice(0, -'.js.map'.length) + '.cjs.map';
      await rename(path, renamed);

      const sourceMap = JSON.parse(await readFile(renamed, 'utf8'));
      if (typeof sourceMap.file === 'string' && sourceMap.file.endsWith('.js')) {
        sourceMap.file = sourceMap.file.slice(0, -'.js'.length) + '.cjs';
        await writeFile(renamed, JSON.stringify(sourceMap));
      }
    } else if (entry.name.endsWith('.js')) {
      const renamed = path.slice(0, -'.js'.length) + '.cjs';
      await rename(path, renamed);

      // TypeScript writes the map name before the file is renamed, so fix it up.
      const source = await readFile(renamed, 'utf8');
      const fixed = source.replace(
        /sourceMappingURL=(.+)\.js\.map$/m,
        'sourceMappingURL=$1.cjs.map'
      );
      if (fixed !== source) {
        await writeFile(renamed, fixed);
      }
    }
  }
}

await renameCjsFiles(cjsDir);
