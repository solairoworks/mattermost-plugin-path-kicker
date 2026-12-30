import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React, {useState} from 'react';
import {IntlProvider} from 'react-intl';
import {Provider} from 'react-redux';
import {createStore} from 'redux';

import PathBlockButton from './path_block_button';

function Editor() {
    const [message, setMessage] = useState('');
    return (
        <form>
            <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
            />
            <PathBlockButton
                draft={{message}}
                getSelectedText={() => {
                    const input = screen.getByRole<HTMLTextAreaElement>('textbox');
                    return {start: input.selectionStart, end: input.selectionEnd};
                }}
                updateText={setMessage}
            />
        </form>
    );
}

function show(enabled: string) {
    const myPreferences = {'pp_works.solairo.mattermost-plug--enabled': {value: enabled}};
    const store = createStore(() => ({entities: {preferences: {myPreferences}}}));
    render(
        <IntlProvider locale='en'>
            <Provider store={store}>
                <Editor/>
            </Provider>
        </IntlProvider>,
    );
}

test('is hidden until the user turns the plugin on', () => {
    show('off');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('a path can be pasted right after the click', async () => {
    show('on');
    const input = screen.getByRole<HTMLTextAreaElement>('textbox');
    await userEvent.type(input, 'see');
    await userEvent.click(screen.getByRole('button', {name: 'Paste a Windows path'}));
    await waitFor(() => expect(input.selectionStart).toBe('see\n```\n'.length));
    await userEvent.paste('Z:\\a.txt');
    expect(input).toHaveValue('see\n```\nZ:\\a.txt\n```');
});
