import mermaid from 'mermaid';

let isInitialized = false;

export function initMermaid() {
  if (isInitialized) return;
  mermaid.initialize({
    startOnLoad: false,
    suppressErrorRendering: true,
    theme: 'neutral',
    themeVariables: {
      primaryColor: '#ede7dc',
      primaryTextColor: '#1c1917',
      primaryBorderColor: '#dcd4c6',
      lineColor: '#78716c',
      secondaryColor: '#f5f1e8',
      tertiaryColor: '#faf8f5',
      fontFamily: 'Inter, sans-serif',
      fontSize: '13px',
    },
    securityLevel: 'loose',
  });
  isInitialized = true;
}

/**
 * Clean up any stray error elements that mermaid might inject into document.body
 */
function cleanupMermaidDOMArtifacts() {
  if (typeof document === 'undefined') return;
  const strayElements = document.querySelectorAll('body > [id^="dmermaid"], body > [id^="mermaid-"]');
  strayElements.forEach((el) => el.remove());
}

/**
 * Renders a mermaid diagram definition into an SVG string safely without inserting error bombs into document.body.
 */
export async function renderMermaidSVG(diagramCode: string, id: string): Promise<string> {
  initMermaid();
  cleanupMermaidDOMArtifacts();

  const cleanCode = diagramCode.trim();
  if (!cleanCode) return '';

  try {
    // Validate syntax first with suppressErrors
    const isValid = await mermaid.parse(cleanCode, { suppressErrors: true });
    if (isValid === false) {
      cleanupMermaidDOMArtifacts();
      throw new Error('Mermaid syntax error');
    }

    const uniqueId = `mermaid_${id}_${Date.now()}`;
    const { svg } = await mermaid.render(uniqueId, cleanCode);
    cleanupMermaidDOMArtifacts();
    return svg;
  } catch (err: any) {
    cleanupMermaidDOMArtifacts();
    throw new Error(err?.message || 'Invalid Mermaid syntax');
  }
}
