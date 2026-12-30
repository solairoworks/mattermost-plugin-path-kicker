// insertPathBlock puts an empty code block in place of the selection, or wraps the selected text in one.
// The caret ends up inside the block, after that text.
export function insertPathBlock(message: string, start: number, end: number): {message: string; caret: number} {
    const before = message.slice(0, start);
    const after = message.slice(end);
    const lead = before === '' || before.endsWith('\n') ? '' : '\n';
    const trail = after.startsWith('\n') ? '' : '\n';
    const head = `${before}${lead}\`\`\`\n${message.slice(start, end).trim()}`;
    return {
        message: `${head}\n\`\`\`${after && trail}${after}`,
        caret: head.length,
    };
}
