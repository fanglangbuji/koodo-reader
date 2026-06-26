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

    const annotations = container.querySelectorAll("rt, rp");

    if (annotations.length === 0) {
      return fallbackText;
    }

    annotations.forEach((node) => node.remove());

    return trimSelectionText(container.textContent || fallbackText);
  } catch {
    return fallbackText;
  }
}

function trimSelectionText(text: string): string {
  return text ? text.trim() : "";
}