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

function props(model = MODEL) {
  project = new Project().stage({
    'docs/design/style.md': STYLE,
    'docs/design/props/overview.md': '# Props\n\n## Models\n\n- [Lamp](models/lamp.md) - the desk lamp\n',
    'docs/design/props/blueprint.md': BLUEPRINT,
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
