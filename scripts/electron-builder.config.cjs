const fs = require('node:fs/promises');
const path = require('node:path');
const { build } = require('../package.json');

async function afterPack({ electronPlatformName, appOutDir, packager }) {
  if (electronPlatformName !== 'linux') return;
  const name = packager.executableName;
  if (!/^[a-zA-Z0-9._-]+$/.test(name)) throw new Error('Invalid Linux executable name');
  const executable = path.join(appOutDir, name);
  await fs.rename(executable, executable + '.bin');
  await fs.writeFile(
    executable,
    [
      '#!/bin/sh',
      'directory=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)',
      'for arg do',
      '  case "$arg" in --ozone-platform|--ozone-platform=*)',
      `    exec "$directory/${name}.bin" "$@" ;;`,
      '  esac',
      'done',
      'if [ -n "${DISPLAY:-}" ]; then',
      '  set -- --ozone-platform=x11 "$@"',
      'fi',
      `exec "$directory/${name}.bin" "$@"`,
      '',
    ].join('\n'),
    { flag: 'wx', mode: 0o755 },
  );
}

module.exports = {
  ...build,
  afterPack,
  electronDownload: {
    cache: path.resolve(__dirname, '..', '.cache', 'electron'),
  },
};
