// Lightweight line-by-line syntax highlighter used by the code viewer and fix blocks.
// It returns HTML strings; every token is escaped before wrapping.

const KEYWORDS = {
  python:
    'def|return|if|elif|else|for|while|import|from|as|class|try|except|finally|with|lambda|pass|break|continue|in|not|and|or|is|None|True|False|raise|yield|global|nonlocal|assert|del|async|await',
  javascript:
    'const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|from|export|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|this|null|undefined|true|false|void|delete|yield|static|get|set',
  typescript:
    'const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|class|extends|import|from|export|default|async|await|try|catch|finally|throw|typeof|instanceof|in|of|this|null|undefined|true|false|void|delete|yield|static|get|set|interface|type|enum|implements|public|private|protected|readonly|as|unknown|any|string|number|boolean|never|declare',
  java:
    'public|private|protected|class|interface|extends|implements|static|final|void|return|if|else|for|while|new|import|package|try|catch|finally|throw|throws|boolean|int|double|long|String|true|false|null|this|break|continue|switch|case|default|abstract|synchronized|byte|char|short|float',
  go: 'package|import|func|return|if|else|for|range|var|const|type|struct|interface|map|go|defer|chan|select|switch|case|default|break|continue|nil|true|false|make|new|string|int|error|byte',
};

const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const ruleCache = {};

function getRules(languageKey) {
  if (ruleCache[languageKey]) return ruleCache[languageKey];

  const rules = [];
  if (languageKey === 'python') {
    rules.push(['com', /#[^\n]*/y]);
    rules.push([
      'str',
      /(?:[fFrRbBuU]{0,2})("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')/y,
    ]);
    rules.push(['num', /\b\d+(?:\.\d+)?\b/y]);
    rules.push(['dec', /@[A-Za-z_][\w.]*/y]);
  } else if (languageKey === 'javascript' || languageKey === 'typescript') {
    rules.push(['com', /\/\/[^\n]*/y]);
    rules.push(['str', /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/y]);
    rules.push(['num', /\b\d+(?:\.\d+)?\b/y]);
  } else if (languageKey === 'java' || languageKey === 'go') {
    rules.push(['com', /\/\/[^\n]*/y]);
    rules.push(['str', /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y]);
    rules.push(['num', /\b\d+(?:\.\d+)?\b/y]);
  } else {
    ruleCache[languageKey] = null;
    return null;
  }

  rules.push(['kw', new RegExp('\\b(?:' + KEYWORDS[languageKey] + ')\\b', 'y')]);
  rules.push(['fn', /\b[A-Za-z_]\w*(?=\s*\()/y]);
  rules.push(['cls', /\b[A-Z][A-Za-z0-9_]*\b/y]);
  rules.push(['punc', /[{}()\[\];:,.]/y]);
  rules.push(['op', /[+\-*/%=<>!&|^~?@]+/y]);
  rules.push(['id', /[A-Za-z_]\w*/y]);

  ruleCache[languageKey] = rules;
  return rules;
}

function tokenizeLine(line, rules) {
  let html = '';
  let index = 0;
  while (index < line.length) {
    let matched = false;
    for (let r = 0; r < rules.length; r += 1) {
      const type = rules[r][0];
      const regex = rules[r][1];
      regex.lastIndex = index;
      const match = regex.exec(line);
      if (match && match[0].length > 0) {
        html += '<span class="tok-' + type + '">' + escapeHtml(match[0]) + '</span>';
        index += match[0].length;
        matched = true;
        break;
      }
    }
    if (!matched) {
      html += escapeHtml(line[index]);
      index += 1;
    }
  }
  return html;
}

export function highlightLines(code, language) {
  const key = String(language || '').toLowerCase();
  const rules = getRules(key);
  const lines = String(code || '').replace(/\r\n/g, '\n').split('\n');
  if (!rules) return lines.map(escapeHtml);
  return lines.map((line) => tokenizeLine(line, rules));
}

export function highlightToHtml(code, language) {
  return highlightLines(code, language)
    .map((line) => (line.length ? line : '&nbsp;'))
    .join('\n');
}
