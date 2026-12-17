import { Fragment } from 'react';
import CodeBlock from '../components/ui/CodeBlock';

function renderInline(text, keyBase) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter((part) => part !== '');
  return parts.map((part, index) => {
    const key = keyBase + '-i' + index;
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={key} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={key}
          className="px-1 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[0.85em] text-slate-800"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

// Minimal markdown renderer for assistant messages: paragraphs, lists, bold,
// inline code and fenced code blocks.
export function renderMessageContent(content) {
  const blocks = String(content || '').split('```');
  const nodes = [];

  blocks.forEach((block, blockIndex) => {
    if (blockIndex % 2 === 1) {
      const rawLines = block.replace(/^\n/, '').split('\n');
      const language = (rawLines[0] || '').trim() || 'text';
      const code = rawLines.slice(1).join('\n').replace(/\n$/, '');
      nodes.push(
        <div key={'code-' + blockIndex} className="my-2.5">
          <CodeBlock code={code} language={language} compact />
        </div>
      );
      return;
    }

    const text = block.replace(/^\n+|\n+$/g, '');
    if (!text) return;

    const lines = text.split('\n');
    let bullets = [];
    const flushBullets = (key) => {
      if (!bullets.length) return;
      nodes.push(
        <ul key={key} className="my-1.5 pl-4 space-y-1 list-disc marker:text-slate-400">
          {bullets.map((item, index) => (
            <li key={index} className="leading-relaxed">
              {renderInline(item, key + '-' + index)}
            </li>
          ))}
        </ul>
      );
      bullets = [];
    };

    lines.forEach((raw, lineIndex) => {
      const line = raw.trimEnd();
      const keyBase = 'b' + blockIndex + '-l' + lineIndex;
      if (line.startsWith('- ')) {
        bullets.push(line.slice(2));
        return;
      }
      flushBullets('ul-' + blockIndex + '-' + lineIndex);
      if (!line.trim()) return;
      if (line.startsWith('### ')) {
        nodes.push(
          <h4 key={keyBase} className="mt-3 mb-1 text-sm font-semibold text-slate-900">
            {renderInline(line.slice(4), keyBase)}
          </h4>
        );
        return;
      }
      const numbered = line.match(/^(\d+)\.\s+(.*)$/);
      if (numbered) {
        nodes.push(
          <p key={keyBase} className="my-1 pl-1 leading-relaxed">
            <span className="font-semibold text-slate-700 mr-1">{numbered[1]}.</span>
            {renderInline(numbered[2], keyBase)}
          </p>
        );
        return;
      }
      nodes.push(
        <p key={keyBase} className="my-1.5 leading-relaxed">
          {renderInline(line, keyBase)}
        </p>
      );
    });
    flushBullets('ul-end-' + blockIndex);
  });

  return nodes;
}
