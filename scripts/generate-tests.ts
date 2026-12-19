import fs from 'node:fs/promises';

import YAML from 'js-yaml';
import { Liquid } from 'liquidjs';

const fixtures = {
  ua: {
    file: 'submodules/uap-core/tests/test_ua.yaml',
    fn: 'get_parsed_useragent',
    fields: { family: 'family', major: 'major', minor: 'minor', patch: 'patch' },
  },
  os: {
    file: 'submodules/uap-core/tests/test_os.yaml',
    fn: 'get_useragent_os',
    fields: {
      family: 'family',
      major: 'major',
      minor: 'minor',
      patch: 'patch',
      patchMinor: 'patch_minor',
    },
  },
  device: {
    file: 'submodules/uap-core/tests/test_device.yaml',
    fn: 'get_useragent_device',
    fields: { family: 'family', brand: 'brand', model: 'model' },
  },
};

// VCL の "..." は % をエスケープとして扱うため、含む場合は長文字列にする
const literal = (value) => {
  const str = value == null ? '' : String(value);
  return /["\\%]/.test(str) ? `{"${str}"}` : `"${str}"`;
};

const names = process.argv.slice(2);
const selected = names.length ? names : ['ua', 'os'];

const tests = [];
for (const name of selected) {
  const { file, fn, fields } = fixtures[name];
  const { test_cases } = YAML.load(await fs.readFile(file, 'utf-8'));
  test_cases.forEach((testCase, index) => {
    const id = `${name}_${index + 1}`;
    tests.push({
      name: id,
      label: `${name} #${index + 1}`,
      fn,
      userAgent: literal(testCase.user_agent_string),
      fields: Object.entries(fields).map(([key, fixtureKey]) => ({
        name: key,
        // uap-core の参照実装は未マッチ時に family を "Other" にするが、
        // この VCL ポートは空になる。マッチして "Other" の場合もあるので両方許容する
        other: fixtureKey === 'family' && testCase[fixtureKey] === 'Other',
        expected: literal(testCase[fixtureKey]),
      })),
    });
  });
}

const engine = new Liquid();
const template = await fs.readFile(new URL('../templates/tests.vcl.liquid', import.meta.url), 'utf-8');
await fs.writeFile('tests/generated.test.vcl', await engine.parseAndRender(template, { tests }));
