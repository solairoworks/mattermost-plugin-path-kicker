export type OpenMode = 'select' | 'direct';

const YEN = /[\u00A5\uFFE5]/g;

// The names between the backslashes. Windows forbids these characters in names.
const DRIVE = /^[a-zA-Z]:\\[^<>:"|?*\r\n\t]*$/;
const SHARE = /^\\\\[^\\<>:"|?*\s]+\\[^\\<>:"|?*\r\n\t]+(?:\\[^<>:"|?*\r\n\t]*)?$/;

// Windows drops a dot or space at the end of a name, so such a name isn't what it looks like. The handler rejects it too.
const ODD_NAME = /[. ](?:\\|$)/;

// toWindowsPath returns text as a path with backslashes, or null when it isn't one drive or shared-folder path.
export function toWindowsPath(text: string): string | null {
    const path = text.trim().replace(/^"(.*)"$/, '$1').replace(YEN, '\\');
    if (path.length > 1024 || ODD_NAME.test(path)) {
        return null;
    }
    return DRIVE.test(path) || SHARE.test(path) ? path : null;
}

// toURI builds the link that windows-client/setup-mm-pathkicker.ps1 handles. Change both together.
export function toURI(path: string, mode: OpenMode): string {
    const binary = Array.from(new TextEncoder().encode(path), (byte) => String.fromCharCode(byte)).join('');
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/[=]+$/, '');
    return `mm-pathkicker://open?p=${encoded}&mode=${mode}`;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})/;

// An indented code block, but not a nested list item.
const INDENTED_CODE = /^(?: {4}|\t)\s*(?![-*+]\s|\d+[.)]\s|\s)/;
const INLINE_CODE = /(^|[^`[\\])`([^`]+)`(?!`)/g;

function hasBalancedBrackets(text: string): boolean {
    let depth = 0;
    for (const char of text) {
        if (char === '[') {
            depth++;
        } else if (char === ']' && --depth < 0) {
            return false;
        }
    }
    return depth === 0;
}

// linkInlinePaths turns inline code that holds a path into a link and leaves code blocks alone.
export function linkInlinePaths(message: string, mode: OpenMode): string {
    if (!message.includes('`')) {
        return message;
    }

    let fence = '';
    return message.split('\n').map((line) => {
        const marker = line.match(FENCE)?.[1];
        if (fence) {
            if (marker?.startsWith(fence) && line.trim() === marker) {
                fence = '';
            }
            return line;
        }
        if (marker) {
            fence = marker;
            return line;
        }
        if (INDENTED_CODE.test(line)) {
            return line;
        }
        return line.replace(INLINE_CODE, (all, before: string, code: string) => {
            const path = toWindowsPath(code);

            // Markdown ends the link text at a bracket without a partner.
            return path && hasBalancedBrackets(code) ? `${before}[\`${code}\`](${toURI(path, mode)})` : all;
        });
    }).join('\n');
}
