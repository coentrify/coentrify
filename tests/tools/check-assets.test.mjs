// Cases of the asset check, run against the script.
import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { Project } from './project.mjs';

const STYLE = '# Style\n\n- Realism: cartoony\n- Detail: low poly\n- Palette: muted\n- Materials: matte\n- Light: warm\n- References: none - own style\n';
const BLUEPRINT =
  '# Props Blueprint\n\n## Blueprint\n\n- Style: [Style](../style.md)\n- Scale: a hand\n- Materials: wood\n- Decoration: none - plain\n- Reference set: none - own world\n- Captures: by day, and from above\n- Traits: none - nothing to do with a prop\n';
// A config that opens with the list of its groups, as a section with subsections does.
const CONFIG =
  '# Props Config\n\n## Config\n\n- [Identity](#identity)\n- [Outside](#outside)\n\n### Identity\n\n- Name\n- Player Sets - what of the prop the player can change\n\n### Outside\n\n- Paint\n';
const MODEL = '# Lamp\n\nA lamp, for light at the desk.\n\n## Config\n\n### Identity\n\n- Name: Lamp\n- Player Sets: none - a lamp stays as it is\n\n### Outside\n\n- Paint: brass\n';

let project;
afterEach(() => project?.remove());

function props(model = MODEL, blueprint = BLUEPRINT) {
  project = new Project().stage({
    'docs/design/style.md': STYLE,
    'docs/design/props/overview.md': '# Props\n\n## Models\n\n- [Lamp](models/lamp.md) - the desk lamp\n',
    'docs/design/props/blueprint.md': blueprint,
    'docs/design/props/config.md': CONFIG,
    'docs/design/props/models/lamp.md': model,
  });
  return project.run('check-assets.mjs');
}

test("a config that opens with the list of its groups passes, its links no points", () => {
  const result = props();
  assert.equal(result.status, 0, result.output);
});

test('a model that leaves a point of its config unanswered fails, naming the point', () => {
  const result = props(MODEL.replace('- Paint: brass\n', ''));
  assert.equal(result.status, 1);
  assert.match(result.output, /the config's Paint unanswered/);
  assert.doesNotMatch(result.output, /Identity|Outside/);
});

const GROUPS = '\n### Captures\n\n- Lamp: by day, at night and from above\n- Sprite: the reference and the sheet\n';
const GROUPED = `${BLUEPRINT.replace('- Captures: by day, and from above\n', '')}${GROUPS}`;
const shots = (count) => `\n## Captures\n\n${Array.from({ length: count }, (_, index) => `![Shot ${index}](lamp-${index}.png)\n`).join('')}`;

test("a blueprint's captures in groups under ### Captures make one set, which a model's page holds to", () => {
  const passed = props(`${MODEL}${shots(5)}`, GROUPED);
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = props(`${MODEL}${shots(6)}`, GROUPED);
  assert.equal(refused.status, 1);
  assert.match(refused.output, /shows 6 captures, past the 5 of its set: by day, at night, from above, the reference, the sheet/);
});

test('a blueprint that names its captures on a line and in groups fails, naming both', () => {
  const result = props(MODEL, `${BLUEPRINT}${GROUPS}`);
  assert.equal(result.status, 1);
  assert.match(result.output, /names its captures on a Captures line and under ### Captures/);
});

test("a kind's groups of captures stand in place of its family's set", () => {
  const kind = (blueprint) => {
    project = new Project().stage({
      'docs/design/style.md': STYLE,
      'docs/design/props/overview.md': '# Props\n\n## Kinds\n\n- [Lamps](lamps/overview.md) - the lamps\n',
      'docs/design/props/blueprint.md': BLUEPRINT,
      'docs/design/props/config.md': CONFIG,
      'docs/design/props/lamps/overview.md': '# Lamps\n\n## Models\n\n- [Lamp](models/lamp.md) - the desk lamp\n',
      'docs/design/props/lamps/blueprint.md': blueprint,
      'docs/design/props/lamps/models/lamp.md': `${MODEL}${shots(3)}`,
    });
    return project.run('check-assets.mjs');
  };
  const family = '# Lamps Blueprint\n\n## Blueprint\n\n- Family: [Props](../blueprint.md)\n';
  const passed = kind(`${family}\n### Captures\n\n- Lamp: by day and at night\n- Sprite: the sheet\n`);
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = kind(family);
  assert.equal(refused.status, 1);
  assert.match(refused.output, /shows 3 captures, past the 2 of its set/);
});

test('a folder that holds only a file git ignores is no type, and the same folder with a page is read as one', () => {
  const ignoredOnly = (files) => {
    project = new Project().stage({
      '.gitignore': '.DS_Store\n',
      'docs/design/style.md': STYLE,
      'docs/design/props/overview.md': '# Props\n\n## Models\n\n- [Lamp](models/lamp.md) - the desk lamp\n',
      'docs/design/props/blueprint.md': BLUEPRINT,
      'docs/design/props/config.md': CONFIG,
      'docs/design/props/models/lamp.md': MODEL,
      'docs/design/images/.DS_Store': 'stray',
      ...files,
    });
    return project.run('check-assets.mjs');
  };
  const passed = ignoredOnly({});
  assert.equal(passed.status, 0, passed.output);
  project.remove();
  const refused = ignoredOnly({ 'docs/design/images/notes.md': '# Notes\n' });
  assert.equal(refused.status, 1);
  assert.match(refused.output, /docs\/design\/images\/blueprint\.md: no ## Blueprint/);
});
