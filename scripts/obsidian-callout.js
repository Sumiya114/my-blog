/**
 * Convert Obsidian / GFM callout blockquotes (`> [!note]`, `[!tip]`, `[!important]`,
 * `[!warning]`, `[!caution]`) into Butterfly `.note` blocks during Hexo generation.
 */
'use strict';

const CALLOUT_TYPE_MAP = {
  note: { btfType: 'info', fallbackTitle: 'NOTE' },
  tip: { btfType: 'success', fallbackTitle: 'TIP' },
  important: { btfType: 'primary', fallbackTitle: 'IMPORTANT' },
  warning: { btfType: 'warning', fallbackTitle: 'WARNING' },
  caution: { btfType: 'danger', fallbackTitle: 'CAUTION' },
};

const CALLOUT_PREFIX_RE =
  /^\s*<p>\[!(note|tip|important|warning|caution)\](?:[ \t]+([^\r\n<]*?))?\s*(<br\s*\/?>|<\/p>)/i;

function convertTopLevelBlockquotes(html) {
  if (!html || !html.includes('<blockquote>')) return html;

  let out = '';
  let cursor = 0;
  const openTag = '<blockquote>';
  const closeTag = '</blockquote>';

  while (cursor < html.length) {
    const startIdx = html.indexOf(openTag, cursor);
    if (startIdx === -1) {
      out += html.slice(cursor);
      break;
    }

    out += html.slice(cursor, startIdx);

    // Walk balanced nested <blockquote> tags so inner blockquotes do not truncate early
    let depth = 1;
    let scan = startIdx + openTag.length;
    while (scan < html.length && depth > 0) {
      const nextOpen = html.indexOf(openTag, scan);
      const nextClose = html.indexOf(closeTag, scan);
      if (nextClose === -1) {
        scan = html.length;
        break;
      }
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth += 1;
        scan = nextOpen + openTag.length;
      } else {
        depth -= 1;
        scan = nextClose + closeTag.length;
      }
    }

    if (depth !== 0) {
      out += html.slice(startIdx);
      break;
    }

    const inner = html.slice(startIdx + openTag.length, scan - closeTag.length);
    const match = inner.match(CALLOUT_PREFIX_RE);
    if (!match) {
      out += html.slice(startIdx, scan);
      cursor = scan;
      continue;
    }

    const kind = match[1].toLowerCase();
    const spec = CALLOUT_TYPE_MAP[kind] || CALLOUT_TYPE_MAP.note;
    const rawTitle = (match[2] || '').trim();
    const title = rawTitle || spec.fallbackTitle;
    const terminator = match[3].toLowerCase();
    const rest = inner.slice(match[0].length);

    const titleHtml = `<p class="btf-callout-title"><strong>${title}</strong></p>`;
    const bodyHtml = terminator.startsWith('<br') ? `\n<p>${rest}` : rest;

    out += `<div class="note ${spec.btfType} flat">${titleHtml}${bodyHtml}</div>`;
    cursor = scan;
  }

  return out;
}

hexo.extend.filter.register('after_post_render', function obsidianCalloutFilter(data) {
  if (data && typeof data.content === 'string') {
    data.content = convertTopLevelBlockquotes(data.content);
  }
  return data;
});
