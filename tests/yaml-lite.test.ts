import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { collectYamlFiles, parseYaml } from '../src/assets/yaml-lite.ts';

function y(lines: string[]): string {
  return `${lines.join('\n')}\n`;
}

describe('parseYaml supported subset', () => {
  it('parses plain scalars, strict numbers, booleans, and null forms', () => {
    const doc = parseYaml(
      y([
        'name: Hale',
        'slug: vis_hale-01',
        'url: https://example.test/a:b',
        'apostrophe: Goa\'uld Jaffa',
        'int: 42',
        'neg: -7',
        'zero: 0',
        'float: 1.25',
        'negFloat: -0.5',
        'yes: true',
        'no: false',
        'upperBool: TRUE',
        'nullWord: null',
        'tilde: ~',
        'empty:',
        'version: 1.0.0',
        'date: 2026-12-15',
        'hexish: 67145e2',
        'hexNum: 0x1F',
        'leadingZero: 007',
      ]),
    );
    assert.deepEqual(doc, {
      name: 'Hale',
      slug: 'vis_hale-01',
      url: 'https://example.test/a:b',
      apostrophe: "Goa'uld Jaffa",
      int: 42,
      neg: -7,
      zero: 0,
      float: 1.25,
      negFloat: -0.5,
      yes: true,
      no: false,
      upperBool: true,
      nullWord: null,
      tilde: null,
      empty: null,
      version: '1.0.0',
      date: '2026-12-15',
      hexish: '67145e2',
      hexNum: '0x1F',
      leadingZero: '007',
    });
  });

  it('parses double-quoted strings with every supported escape and single-quoted strings', () => {
    const doc = parseYaml(
      y([
        String.raw`dq: "say \"kree\"\nnext\tline \\ \/ \u00e9 # not a comment"`,
        String.raw`dqColon: "key: value"`,
        "sq: 'It''s # still text'",
        "sqBackslash: 'C:\\path'",
        'emptyDq: ""',
        "emptySq: ''",
        'quotedNumber: "42"',
        "quotedBool: 'true'",
      ]),
    ) as Record<string, unknown>;
    assert.equal(doc.dq, 'say "kree"\nnext\tline \\ / \u00e9 # not a comment');
    assert.equal(doc.dqColon, 'key: value');
    assert.equal(doc.sq, "It's # still text");
    assert.equal(doc.sqBackslash, 'C:\\path');
    assert.equal(doc.emptyDq, '');
    assert.equal(doc.emptySq, '');
    assert.equal(doc.quotedNumber, '42');
    assert.equal(doc.quotedBool, 'true');
  });

  it('parses quoted keys', () => {
    assert.deepEqual(parseYaml(y(['"a: b": 1', "'c d': 2"])), { 'a: b': 1, 'c d': 2 });
  });

  it('parses nested maps, sequences of scalars, and sequences of maps', () => {
    const doc = parseYaml(
      y([
        'id: consequences',
        'meta:',
        '  season: season-1',
        '  nested:',
        '    deep: 3',
        'entries:',
        '  - id: flag_a',
        '    payoffEpisodes:',
        '      - ep01',
        '      - ep09',
        '    detail:',
        '      kind: world_state_flag',
        '  - id: flag_b',
        '    payoffEpisodes:',
        '    - ep02',
        'unindentedSeq:',
        '- one',
        '- 2',
        '-',
        '  - nestedViaEmptyDash',
      ]),
    );
    assert.deepEqual(doc, {
      id: 'consequences',
      meta: { season: 'season-1', nested: { deep: 3 } },
      entries: [
        {
          id: 'flag_a',
          payoffEpisodes: ['ep01', 'ep09'],
          detail: { kind: 'world_state_flag' },
        },
        { id: 'flag_b', payoffEpisodes: ['ep02'] },
      ],
      unindentedSeq: ['one', 2, ['nestedViaEmptyDash']],
    });
  });

  it('handles empty values followed by siblings and empty sequence entries', () => {
    assert.deepEqual(parseYaml(y(['a:', 'b:', '  c:', 'd: 1', 'list:', '  -', '  - x'])), {
      a: null,
      b: { c: null },
      d: 1,
      list: [null, 'x'],
    });
  });

  it('ignores full-line and inline comments, blank lines, and a single leading --- marker', () => {
    const doc = parseYaml(
      y([
        '# header comment',
        '---',
        '',
        'a: 1 # inline',
        '  # indented comment',
        'b: text#not-a-comment',
        'c:',
        '  # comment between key and child',
        '  - x # trailing',
        '',
      ]),
    );
    assert.deepEqual(doc, { a: 1, b: 'text#not-a-comment', c: ['x'] });
  });

  it('returns an empty mapping for an empty or comment-only document', () => {
    assert.deepEqual(parseYaml(''), {});
    assert.deepEqual(parseYaml(y(['# only a comment', '---'])), {});
  });

  it('parses literal block scalars with clip and strip chomping', () => {
    const doc = parseYaml(
      y([
        'strip: |-',
        '  line one # kept',
        '    indented "quote" \'s',
        '',
        '  line three',
        '',
        'clip: |',
        '  a',
        '  b',
        '',
        'seq:',
        '  - |-',
        '    in seq',
        'emptyBlock: |-',
        'after: 1',
      ]),
    );
    assert.deepEqual(doc, {
      strip: 'line one # kept\n  indented "quote" \'s\n\nline three',
      clip: 'a\nb\n',
      seq: ['in seq'],
      emptyBlock: '',
      after: 1,
    });
  });

  it('parses folded block scalars with clip and strip chomping', () => {
    const doc = parseYaml(y(['f: >', '  a', '  b', '', '  c', 'g: >-', '  x', '  y']));
    assert.deepEqual(doc, { f: 'a b\nc\n', g: 'x y' });
  });

  it('parses single-line flow sequences and flow mappings of scalars', () => {
    const doc = parseYaml(
      y([
        'empty: []',
        'emptyMap: {}',
        'seq: [a, "b, c", 3, true, null]',
        'map: {k: v, "q": 2}',
        'trailingComma: [a, b,]',
      ]),
    );
    assert.deepEqual(doc, {
      empty: [],
      emptyMap: {},
      seq: ['a', 'b, c', 3, true, null],
      map: { k: 'v', q: 2 },
      trailingComma: ['a', 'b'],
    });
  });

  it('accepts CRLF line endings and top-level sequences', () => {
    assert.deepEqual(parseYaml('- a\r\n- b: 1\r\n'), ['a', { b: 1 }]);
  });

  it('treats __proto__ as an ordinary own key without touching the prototype', () => {
    const doc = parseYaml(y(['__proto__: x'])) as Record<string, unknown>;
    assert.equal(Object.getPrototypeOf(doc), Object.prototype);
    assert.ok(Object.prototype.hasOwnProperty.call(doc, '__proto__'));
  });
});

describe('parseYaml rejects unsupported constructs loudly', () => {
  const cases: Array<{ name: string; src: string[]; match: RegExp }> = [
    { name: 'anchor on a scalar', src: ['a: &x 1'], match: /line 1: anchors/ },
    { name: 'anchor on a nested node', src: ['a: &base', '  k: v'], match: /line 1: anchors/ },
    { name: 'anchor on a sequence item', src: ['- &x a'], match: /line 1: anchors/ },
    { name: 'alias', src: ['a: 1', 'b: *x'], match: /line 2: aliases/ },
    { name: 'alias in a sequence', src: ['- *x'], match: /line 1: aliases/ },
    { name: 'merge key', src: ['base:', '  k: v', 'child:', '  <<: *base'], match: /line 4: merge keys/ },
    { name: 'tag !!', src: ['a: !!str 1'], match: /line 1: tags/ },
    { name: 'local tag !', src: ['a: !custom x'], match: /line 1: tags/ },
    { name: 'tag on a key', src: ['!!str a: 1'], match: /line 1: tags/ },
    { name: 'keep chomping block scalar', src: ['a: |+', '  x'], match: /line 1: keep chomping/ },
    { name: 'explicit indentation block scalar', src: ['a: |2', '  x'], match: /line 1: explicit indentation/ },
    { name: 'folded keep chomping', src: ['a: >+', '  x'], match: /line 1: keep chomping/ },
    { name: 'folded with more-indented lines', src: ['a: >', '  x', '    y'], match: /line 1: folded block scalars/ },
    { name: 'invalid block header', src: ['a: |x'], match: /line 1: unsupported block scalar header/ },
    { name: 'multi-line flow sequence', src: ['a: [x,', '  y]'], match: /line 1: unterminated flow sequence/ },
    { name: 'multi-line flow mapping', src: ['a: {k: v,', '  j: w}'], match: /line 1: unterminated flow mapping/ },
    { name: 'content after flow sequence', src: ['a: [x] y'], match: /line 1: unterminated flow sequence/ },
    { name: 'nested flow collection', src: ['a: [[x]]'], match: /line 1: nested flow collections/ },
    { name: 'implicit mapping in flow sequence', src: ['a: [k: v]'], match: /line 1: implicit mapping/ },
    { name: 'empty flow entry', src: ['a: [x,,y]'], match: /line 1: empty entry/ },
    { name: 'duplicate key in flow mapping', src: ['a: {k: 1, k: 2}'], match: /line 1: duplicate key "k"/ },
    { name: 'flow key', src: ['[a]: 1'], match: /line 1: flow collections as mapping keys/ },
    { name: '--- after content', src: ['a: 1', '---', 'b: 2'], match: /line 2: multi-document/ },
    { name: 'second leading ---', src: ['---', 'a: 1', '---'], match: /line 3: multi-document/ },
    { name: 'content on --- line', src: ['--- a'], match: /line 1: content on the --- document marker/ },
    { name: 'document end marker', src: ['a: 1', '...'], match: /line 2: document end markers/ },
    { name: 'directive', src: ['%YAML 1.2', '---', 'a: 1'], match: /line 1: directives/ },
    { name: 'tab indentation', src: ['a:', '\tb: 1'], match: /line 2: tabs are not allowed for indentation/ },
    { name: 'tab after a dash', src: ['-\ta'], match: /line 1: tabs are not allowed after a sequence dash/ },
    { name: 'duplicate top-level key', src: ['a: 1', 'b: 2', 'a: 3'], match: /line 3: duplicate key "a"/ },
    { name: 'duplicate nested key', src: ['m:', '  k: 1', '  k: 2'], match: /line 3: duplicate key "k"/ },
    { name: 'duplicate key in a sequence item map', src: ['- k: 1', '  k: 2'], match: /line 2: duplicate key "k"/ },
    { name: 'duplicate quoted and plain key', src: ['k: 1', '"k": 2'], match: /line 2: duplicate key "k"/ },
    { name: 'over-indented mapping sibling', src: ['a: 1', '  b: 2'], match: /line 2: inconsistent indentation in mapping/ },
    { name: 'dedent to an unknown level', src: ['a:', '    b: 1', '  c: 2'], match: /line 3: inconsistent indentation in mapping/ },
    { name: 'over-indented sequence item', src: ['- a', '  - b'], match: /line 2: inconsistent indentation in sequence/ },
    { name: 'under-indented sequence item', src: ['a:', '  - x', ' - y'], match: /line 3: inconsistent indentation/ },
    { name: 'sequence after mapping at same level', src: ['a: 1', '- b'], match: /line 2: inconsistent indentation or unexpected trailing content/ },
    { name: 'mapping after nested sequence at same level', src: ['a:', '  - x', '  b: 1'], match: /line 3: inconsistent indentation/ },
    { name: 'multi-line plain scalar', src: ['a:', '  first', '  second'], match: /line 3: inconsistent indentation/ },
    { name: 'multi-line plain scalar at top level', src: ['a: 1', 'continuation'], match: /line 2: expected "key: value"/ },
    { name: 'multi-line double-quoted scalar', src: ['a: "one', '  two"'], match: /line 1: unterminated double-quoted/ },
    { name: 'multi-line single-quoted scalar', src: ["a: 'one", "  two'"], match: /line 1: unterminated single-quoted/ },
    { name: 'content after a double-quoted string', src: ['a: "x" y'], match: /line 1: unexpected content after double-quoted/ },
    { name: 'content after a single-quoted string', src: ["a: 'x' y"], match: /line 1: unexpected content after single-quoted/ },
    { name: 'unsupported escape', src: [String.raw`a: "\q"`], match: /line 1: unsupported escape/ },
    { name: 'mapping value inside plain scalar', src: ['a: b: c'], match: /line 1: unquoted ": "/ },
    { name: 'complex key', src: ['? a', ': b'], match: /line 1: complex mapping keys/ },
    { name: 'compact nested sequence', src: ['- - a'], match: /line 1: block sequence entries are not allowed inline/ },
    { name: 'inline sequence after key', src: ['a: - b'], match: /line 1: block sequence entries are not allowed inline/ },
    { name: 'reserved indicator', src: ['a: @x'], match: /line 1: reserved indicator/ },
    { name: 'empty key', src: [': v'], match: /line 1: empty mapping key/ },
  ];

  for (const c of cases) {
    it(`throws on ${c.name}`, () => {
      assert.throws(() => parseYaml(y(c.src)), c.match);
    });
  }

  it('prefixes errors with the file name when provided', () => {
    assert.throws(
      () => parseYaml(y(['a: 1', 'a: 2']), 'docs/art/profiles/vis_bad.yaml'),
      /^Error: docs\/art\/profiles\/vis_bad\.yaml: YAML line 2: duplicate key "a"/,
    );
  });
});

describe('parseYaml round-trip over real docs data', () => {
  const docsDir = path.join(process.cwd(), 'docs');
  const files = collectYamlFiles(docsDir);

  it('finds the repository YAML data files', () => {
    assert.ok(files.length > 0, 'expected docs/**/*.yaml files');
  });

  for (const absPath of files) {
    const relFile = path.relative(process.cwd(), absPath).split(path.sep).join('/');
    it(`parses ${relFile} without throwing`, () => {
      const parsed = parseYaml(fs.readFileSync(absPath, 'utf8'), relFile);
      assert.equal(typeof parsed, 'object');
      assert.notEqual(parsed, null);
    });
  }
});
