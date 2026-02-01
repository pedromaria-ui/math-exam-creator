import React, { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathRendererProps {
    content: string;
    block?: boolean;
    className?: string;
    isRawLatex?: boolean; // If true, treats the whole content as LaTeX
}

/**
 * Renders mathematical content using KaTeX.
 * Supports inline ($...$) and block ($$...$$) math parsing if mixed with text,
 * or direct rendering if `isRawLatex` is true.
 */
export const MathRenderer: React.FC<MathRendererProps> = ({
    content,
    block = false,
    className = '',
    isRawLatex = false
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current) return;

        if (isRawLatex) {
            try {
                katex.render(content, containerRef.current, {
                    displayMode: block,
                    throwOnError: false,
                });
            } catch (error) {
                console.error('KaTeX rendering error:', error);
                containerRef.current.innerText = content;
            }
            return;
        }

        // Naive parser for mixed text and math ($...$)
        // We will build a simple HTML string and setInnerHTML to be safe-ish for this local app
        // Alternatively, we render segment by segment.

        // Let's go with segment rendering for safety in React
        // Actually, setting innerHTML based on our parsed segments is easier for now to get consistent baseline

        const renderToHtml = (text: string) => {
            let html = '';
            // Split by:
            // 1. $$...$$ (block)
            // 2. \[...\] (block)
            // 3. $...$ (inline)
            // 4. \(...\) (inline)
            // 5. \begin{env}...\end{env} (block)
            const regex = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$[^$]+\$|\\\(.*?\\\)|\\begin\{([\s\S]*?)\}[\s\S]*?\\end\{\2\})/g;

            // The capture group in the regex for environment name means we get extra parts, 
            // but we only care about the full match.
            // Actually, we should filter or use a non-capturing group for the inner name if possible.

            // Re-splitting without capturing inner group to avoid confusion
            const cleanParts = text.split(/(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$[^$]+\$|\\\(.*?\\\)|\\begin\{[\s\S]*?\}[\s\S]*?\\end\{[\s\S]*?\})/g);

            for (const part of cleanParts) {
                if (!part) continue;

                if ((part.startsWith('$$') && part.endsWith('$$')) || (part.startsWith('\\\[') && part.endsWith('\\\]')) || part.startsWith('\\begin{')) {
                    const isBlock = true;
                    let math = part;
                    if (part.startsWith('$$')) math = part.slice(2, -2);
                    else if (part.startsWith('\\\[')) math = part.slice(2, -2);

                    try {
                        html += katex.renderToString(math, {
                            displayMode: isBlock,
                            throwOnError: false,
                        });
                    } catch {
                        html += `<div class="text-red-500 error">${part}</div>`;
                    }
                } else if ((part.startsWith('$') && part.endsWith('$')) || (part.startsWith('\\(') && part.endsWith('\\)'))) {
                    const isBlock = false;
                    let math = part;
                    if (part.startsWith('$')) math = part.slice(1, -1);
                    else if (part.startsWith('\\(')) math = part.slice(2, -2);

                    try {
                        html += katex.renderToString(math, {
                            displayMode: isBlock,
                            throwOnError: false,
                        });
                    } catch {
                        html += `<span class="text-red-500 error">${part}</span>`;
                    }
                } else {
                    // Simple escape for html and preserve newlines
                    html += part
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        // Basic Markdown Bold
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/__(.*?)__/g, '<strong>$1</strong>')
                        .replace(/\\newline/g, '<br/>')
                        .replace(/\n/g, '<br/>');
                }
            }
            return html;
        };

        containerRef.current.innerHTML = renderToHtml(content);

    }, [content, block, isRawLatex]);

    return (
        <div
            ref={containerRef}
            className={`math-rendered-content ${className}`}
            style={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
        />
    );
};
