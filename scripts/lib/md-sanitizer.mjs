// Markdown sanitizer: finds/removes invisible watermark characters and
// normalises "pretty" punctuation in prose. Zero dependencies.
//
// Rules
//   invisible (everywhere, incl. code + front matter): zero-width, bidi
//     controls, soft hyphen, BOM, Unicode tag chars, ASCII control chars,
//     stray variation selectors / ZWJ (kept only when part of an emoji).
//   spaces    (everywhere): exotic Unicode spaces -> " ".
//   citation  (prose): (oaicite:N){index=N}, :contentReference[...], 【…】 refs.
//   punct     (prose only; not front matter, not code): curly quotes, en/em
//     dashes, ellipsis, bullets -> ASCII.

const INVISIBLE = /[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180B-\u180F\u200B\u200C\u200E\u200F\u202A-\u202E\u2060-\u206F\u3164\uFEFF\uFFA0\u{E0000}-\u{E007F}]/gu;
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const SPACES = new RegExp('[\\u00A0\\u1680\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000]', 'g');
const CITATION = /\s?\(oaicite:\d+\)\s?\{index=\d+\}|:contentReference\[[^\]]*\]\{[^}]*\}|\s?【[^】]*†[^】]*】/g;
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}|[⃣]/u;

const PUNCT = [
  [/[‘’‚‛′]/g, "'"],
  [/[“”„‟″]/g, '"'],
  [/[‐‑‒–—―−]/g, '-'],
  [/…/g, '...'],
  [/[•‣◦⁃]/g, '-'],
];

/** Remove ZWJ / variation selectors unless they belong to an emoji. */
function stripGlue(text, found, offset) {
  const re = /[\uFE00-\uFE0F\u{E0100}-\u{E01EF}\u200D]/gu;
  return text.replace(re, (m, idx, s) => {
    const prev = s.slice(Math.max(0, idx - 2), idx).match(/.$/su)?.[0] ?? '';
    const next = s.slice(idx + m.length, idx + m.length + 2).match(/^./su)?.[0] ?? '';
    const keep = m === '\u200D' ? EMOJI.test(prev) && EMOJI.test(next) : EMOJI.test(prev) || prev === '\uFE0F' || /[#*0-9©®™←-⯿]/u.test(prev);
    if (keep) return m;
    found('invisible', m, offset + idx);
    return '';
  });
}

function applyRegex(text, re, repl, rule, found, offset) {
  return text.replace(re, (m, ...rest) => {
    const idx = rest[rest.length - 2];
    found(rule, m, offset + idx);
    return typeof repl === 'function' ? repl(m) : repl;
  });
}

function cleanSegment(text, { prose }, found, offset) {
  let s = text;
  s = applyRegex(s, INVISIBLE, '', 'invisible', found, offset);
  s = applyRegex(s, CONTROL, '', 'invisible', found, offset);
  s = stripGlue(s, found, offset);
  s = applyRegex(s, SPACES, ' ', 'spaces', found, offset);
  if (prose) {
    s = applyRegex(s, CITATION, '', 'citation', found, offset);
    for (const [re, to] of PUNCT) s = applyRegex(s, re, to, 'punct', found, offset);
  }
  return s;
}

/**
 * @param {string} src markdown source
 * @returns {{text: string, findings: {rule:string, char:string, codepoint:string, line:number}[]}}
 */
export function sanitizeMarkdown(src) {
  const findings = [];
  const lineAt = (i) => src.slice(0, i).split('\n').length;
  const found = (rule, ch, at) =>
    findings.push({ rule, char: ch, codepoint: 'U+' + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'), line: lineAt(at) });

  let out = '';
  let pos = 0;
  const push = (seg, opts) => {
    out += cleanSegment(seg, opts, found, pos);
    pos += seg.length;
  };

  const fm = src.match(/^\uFEFF?(---|\+\+\+)\r?\n[\s\S]*?\r?\n\1[ \t]*(\r?\n|$)/);
  if (fm) {
    push(fm[0], { prose: false });
  }
  const body = src.slice(pos);
  const parts = body.split(/(^[ \t]*```[\s\S]*?^[ \t]*```[^\n]*$|^[ \t]*~~~[\s\S]*?^[ \t]*~~~[^\n]*$|`[^`\n]+`)/m);
  parts.forEach((p, i) => push(p, { prose: i % 2 === 0 }));
  return { text: out, findings };
}
