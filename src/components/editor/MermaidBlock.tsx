import React, { useEffect, useState } from 'react';
import { NodeViewWrapper, NodeViewContent, type NodeViewProps } from '@tiptap/react';
import { renderMermaidSVG } from '../../lib/mermaidUtils';
import { Code, Eye, AlertCircle, Copy, Check } from 'lucide-react';

export const MermaidBlock: React.FC<NodeViewProps> = ({ node }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [svgHtml, setSvgHtml] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isMermaid = node.attrs.language === 'mermaid';
  const code = node.textContent;

  useEffect(() => {
    if (!isMermaid) return;
    let isMounted = true;
    const diagramCode = code.trim() || 'graph TD;\n    A[Start] --> B(End);';
    renderMermaidSVG(diagramCode, Math.random().toString(36).substring(7))
      .then((svg) => {
        if (isMounted) {
          setSvgHtml(svg);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(err?.message || 'Invalid Mermaid syntax');
        }
      });

    return () => {
      isMounted = false;
    };
  }, [code, isMermaid]);

  // Standard code block (typescript, python, bash, json, etc.)
  if (!isMermaid) {
    const lang = node.attrs.language || 'text';
    return (
      <NodeViewWrapper className="code-block-wrapper relative group my-4">
        <div className="absolute right-2.5 top-2.5 z-10 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#eae4d8] text-[#78716c] border border-[#ded7ca]">
            {lang}
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(node.textContent);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="p-1 rounded bg-[#eae4d8] hover:bg-[#ded7ca] text-[#78716c] hover:text-[#1c1917] border border-[#ded7ca] cursor-pointer"
            title="Copy code"
          >
            {copied ? <Check className="w-3 h-3 text-[#466b44]" /> : <Copy className="w-3 h-3" />}
          </button>
        </div>
        <pre>
          <NodeViewContent as={"code" as any} />
        </pre>
      </NodeViewWrapper>
    );
  }

  // Mermaid Diagram View
  return (
    <NodeViewWrapper className="my-4 rounded-xl border border-[#ded7ca] bg-[#f5f1e8] overflow-hidden shadow-xs">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#ede7dc] border-b border-[#ded7ca] text-xs text-[#78716c]">
        <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#ad5a2d]">
          <span>📊 Mermaid Diagram</span>
        </div>

        <button
          type="button"
          onClick={() => setIsEditing((prev) => !prev)}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-[#faf8f5] hover:bg-[#ded7ca] text-[#2c2824] border border-[#ded7ca] transition-colors cursor-pointer"
        >
          {isEditing ? (
            <>
              <Eye className="w-3 h-3 text-[#ad5a2d]" />
              <span>Preview Diagram</span>
            </>
          ) : (
            <>
              <Code className="w-3 h-3 text-[#ad5a2d]" />
              <span>Edit Code</span>
            </>
          )}
        </button>
      </div>

      {/* Code Editor or Live SVG Preview */}
      <div className={isEditing ? 'p-3 bg-[#faf8f5]' : 'hidden'}>
        <pre className="!bg-[#f5f1e8] !p-3 !m-0 !border-[#ded7ca] text-xs font-mono">
          <NodeViewContent as={"code" as any} />
        </pre>
      </div>

      {!isEditing && (
        <div className="p-4 flex flex-col items-center justify-center bg-[#faf8f5] min-h-[100px] overflow-x-auto">
          {error ? (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : svgHtml ? (
            <div
              dangerouslySetInnerHTML={{ __html: svgHtml }}
              className="mermaid-svg-container w-full flex justify-center"
            />
          ) : (
            <span className="text-xs text-[#a8a29e] animate-pulse">Rendering diagram...</span>
          )}
        </div>
      )}
    </NodeViewWrapper>
  );
};
