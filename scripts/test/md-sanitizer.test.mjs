import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeMarkdown as s } from '../lib/md-sanitizer.mjs';

test('removes zero-width and BOM', () => assert.equal(s('a\u200Bb\uFEFFc').text, 'abc'));
test('removes citations', () => assert.equal(s('Hi (oaicite:5){index=5} there').text, 'Hi there'));
test('prose punctuation', () => assert.equal(s('“a” – b…').text, '"a" - b...'));
test('code keeps punctuation but loses invisibles', () => {
  assert.equal(s('```\n“x”\u200B\n```').text, '```\n“x”\n```');
  assert.equal(s('`“x”`').text, '`“x”`');
});
test('front matter keeps punctuation', () => assert.equal(s('---\ntitle: “A”\n---\n“B”\n').text, '---\ntitle: “A”\n---\n"B"\n'));
test('keeps emoji ZWJ / VS16', () => {
  const e = '👨\u200D👩\u200D👧 ❤\uFE0F';
  assert.equal(s(e).text, e);
});
test('strips stray ZWJ', () => assert.equal(s('a\u200Db').text, 'ab'));
test('reports line numbers', () => assert.equal(s('a\nb\u200B').findings[0].line, 2));
test('clean input has no findings', () => assert.equal(s('# Hi\n\nplain').findings.length, 0));
