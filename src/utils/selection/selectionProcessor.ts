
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
    if (!context.ignoreJapaneseRubyAnnotations) {
        return trimSelectionText(text);
    }

    const selection = context.selection;

    if (!selection || selection.rangeCount === 0) {
        return trimSelectionText(text);
    }

    const doc = context.document;

    if (!doc) {
        return trimSelectionText(text);
    }

    try {
        const container = doc.createElement("div");

        for (let i = 0; i < selection.rangeCount; i++) {
            container.appendChild(selection.getRangeAt(i).cloneContents());
        }

        const annotations = container.querySelectorAll("rt, rp");

        if (annotations.length === 0) {
            return trimSelectionText(text);
        }

        annotations.forEach((node) => node.remove());

        return trimSelectionText(container.textContent || text);
    } catch {
        return trimSelectionText(text);
    }
}

function trimSelectionText(text: string): string {
    return text ? text.trim() : "";
}