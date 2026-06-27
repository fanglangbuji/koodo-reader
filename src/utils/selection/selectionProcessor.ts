export interface SelectionProcessContext {
  format: string;
  bookKey?: string;
  selection?: Selection;
  document?: Document;
  ignoreJapaneseRubyAnnotations?: boolean;
}

export function processSelectionText(
  text: string,
  context: SelectionProcessContext
): string {
  let result = trimSelectionText(text);

  if (context.ignoreJapaneseRubyAnnotations) {
    result = removeRubyAnnotations(result, context);
  }

  return result;
}

export function processReaderHtml(
  html: string,
  context: SelectionProcessContext
): string {
  const doc = context.document || document;
  const container = doc.createElement("div");

  container.innerHTML = html;

  if (context.ignoreJapaneseRubyAnnotations) {
    removeRubyAnnotationsFromElement(container);
  }

  return trimSelectionText(container.textContent || "");
}

function removeRubyAnnotationsFromElement(element: Element): void {
  element.querySelectorAll("rt, rp").forEach((node) => node.remove());
}

function removeRubyAnnotations(
  fallbackText: string,
  context: SelectionProcessContext
): string {
  const selection = context.selection;

  if (!selection || selection.rangeCount === 0) {
    return fallbackText;
  }

  const doc = context.document;

  if (!doc) {
    return fallbackText;
  }

  try {
    const container = doc.createElement("div");

    for (let i = 0; i < selection.rangeCount; i++) {
      container.appendChild(selection.getRangeAt(i).cloneContents());
    }

    removeRubyAnnotationsFromElement(container);

    return trimSelectionText(container.textContent || fallbackText);
  } catch {
    return fallbackText;
  }
}

function trimSelectionText(text: string): string {
  return text ? text.trim() : "";
}