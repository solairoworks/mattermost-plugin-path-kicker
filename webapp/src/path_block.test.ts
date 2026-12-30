import {insertPathBlock} from 'path_block';

// | is the caret, and a pair of them the selection.
test.each([
    ['|', '```\n|\n```'],
    ['see|', 'see\n```\n|\n```'],
    ['see\n|', 'see\n```\n|\n```'],
    ['a|b', 'a\n```\n|\n```\nb'],
    ['a|\nb', 'a\n```\n|\n```\nb'],
    ['see |Z:\\a b.txt| now', 'see \n```\nZ:\\a b.txt|\n```\n now'],
])('%j becomes %j', (input, want) => {
    const [before, middle, after] = input.split('|');
    const selected = after === undefined ? '' : middle;
    const text = before + selected + (after ?? middle);
    const {message, caret} = insertPathBlock(text, before.length, before.length + selected.length);
    expect(`${message.slice(0, caret)}|${message.slice(caret)}`).toBe(want);
});
