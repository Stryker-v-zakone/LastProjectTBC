/**
 * Lightweight, safe markdown renderer for Gemini AI responses
 * Supports headings (###), bullet lists (- / *), numbered lists, and **bold**.
 * Renders React elements directly (zero dangerouslySetInnerHTML / XSS risk).
 */
function renderInline(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export function MarkdownLite({ content = '' }) {
  const lines = String(content).split('\n');
  const blocks = [];
  let listItems = [];
  let listType = null;

  const flushList = (keyBase) => {
    if (listItems.length === 0) return;
    if (listType === 'ol') {
      blocks.push(
        <ol key={`ol-${keyBase}`} className="my-2 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-700">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={`ul-${keyBase}`} className="my-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-slate-700">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(idx);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(idx);
      blocks.push(
        <h4 key={idx} className="mt-3 mb-1 text-sm font-bold text-teal-900">
          {renderInline(line.slice(4))}
        </h4>
      );
      return;
    }

    if (line.startsWith('## ') || line.startsWith('# ')) {
      flushList(idx);
      blocks.push(
        <h3 key={idx} className="mt-3 mb-1.5 text-base font-bold text-slate-900">
          {renderInline(line.replace(/^#+\s*/, ''))}
        </h3>
      );
      return;
    }

    if (/^[-*•]\s+/.test(line)) {
      if (listType !== 'ul') {
        flushList(idx);
        listType = 'ul';
      }
      listItems.push(line.replace(/^[-*•]\s+/, ''));
      return;
    }

    if (/^\d+\.\s+/.test(line)) {
      if (listType !== 'ol') {
        flushList(idx);
        listType = 'ol';
      }
      listItems.push(line.replace(/^\d+\.\s+/, ''));
      return;
    }

    flushList(idx);
    blocks.push(
      <p key={idx} className="my-1.5 text-sm leading-relaxed text-slate-700">
        {renderInline(line)}
      </p>
    );
  });

  flushList('end');

  return <div className="space-y-0.5">{blocks}</div>;
}
