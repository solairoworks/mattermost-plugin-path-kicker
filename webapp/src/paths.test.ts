import {TextEncoder} from 'util';

import {linkInlinePaths, toURI, toWindowsPath} from 'paths';

// jsdom has no TextEncoder.
Object.assign(globalThis, {TextEncoder});

const decode = (uri: string) => Buffer.from(new URL(uri).searchParams.get('p') ?? '', 'base64url').toString();

test.each([
    ['Z:\\folder\\file.xlsx', 'Z:\\folder\\file.xlsx'],
    ['z:\\', 'z:\\'],
    ['z:¥共有¥見積 2026.xlsx', 'z:\\共有\\見積 2026.xlsx'],
    ['Z:￥a', 'Z:\\a'],
    ['  "C:\\Program Files\\x"\n', 'C:\\Program Files\\x'],
    ['\\\\server\\share', '\\\\server\\share'],
    ['¥¥server¥share¥a.txt', '\\\\server\\share\\a.txt'],
])('recognizes %s', (text, path) => {
    expect(toWindowsPath(text)).toBe(path);
});

test.each([
    'npm install',
    'Z:',
    'Z:file.txt',
    '\\\\server',
    '\\\\?\\C:\\a',
    '\\\\.\\pipe\\a',
    'C:\\a\nC:\\b',
    'C:\\a" /select,"b',
    'C:\\a.txt:stream',
    'C:\\evil.exe.',
    'C:\\a\\..\\b',
    'https://example.com/a',
])('does not take %s for a path', (text) => {
    expect(toWindowsPath(text)).toBeNull();
});

test('the link carries the path and the mode', () => {
    const uri = toURI('Z:\\共有\\見積.xlsx', 'direct');
    expect(uri).toMatch(/^mm-pathkicker:\/\/open\?p=[\w-]+&mode=direct$/);
    expect(decode(uri)).toBe('Z:\\共有\\見積.xlsx');
});

test('links inline code that holds a path, and nothing else', () => {
    expect(linkInlinePaths('see `Z:¥a.txt`, `ls` and `\\\\s\\b`', 'select')).toBe(
        `see [\`Z:¥a.txt\`](${toURI('Z:\\a.txt', 'select')}), \`ls\` and [\`\\\\s\\b\`](${toURI('\\\\s\\b', 'select')})`,
    );
});

test('links paths in nested lists', () => {
    expect(linkInlinePaths('- a\n    - `Z:\\a`', 'select')).toContain('    - [`Z:\\a`](');
});

test.each([
    ['a fenced block', '```\n`Z:\\a`\n```'],
    ['a longer fence', '````\n```\n`Z:\\a`\n````'],
    ['a tilde fence', '~~~\n`Z:\\a`\n~~~'],
    ['a fence that is never closed', '```\n`Z:\\a`'],
    ['an indented block', '    `Z:\\a`'],
    ['a link', '[`Z:\\a`](https://example.com)'],
    ['double backticks', '``Z:\\a``'],
    ['a bracket without a partner', '`Z:\\a].txt`'],
])('leaves %s alone', (_name, message) => {
    expect(linkInlinePaths(message, 'select')).toBe(message);
});

test('links again after a fence is closed', () => {
    expect(linkInlinePaths('```\nx\n```\n`Z:\\a`', 'select')).toContain('\n[`Z:\\a`](');
});
