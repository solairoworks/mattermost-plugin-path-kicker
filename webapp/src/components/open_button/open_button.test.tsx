import {TextEncoder} from 'util';

import {render, screen} from '@testing-library/react';
import React from 'react';
import {IntlProvider} from 'react-intl';
import {Provider} from 'react-redux';
import {createStore} from 'redux';

import OpenButton from './open_button';

// jsdom has no TextEncoder.
Object.assign(globalThis, {TextEncoder});

function show(code: string, settings: Record<string, string>) {
    const category = 'pp_works.solairo.mattermost-plug';
    const myPreferences = Object.fromEntries(Object.entries(settings).map(([name, value]) => [`${category}--${name}`, {value}]));
    const store = createStore(() => ({entities: {preferences: {myPreferences}}}));
    render(
        <IntlProvider locale='en'>
            <Provider store={store}>
                <OpenButton code={code}/>
            </Provider>
        </IntlProvider>,
    );
}

test('is hidden until the user turns it on', () => {
    show('Z:\\a.txt', {});
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

test('is hidden for code that is not a path', () => {
    show('npm install', {enabled: 'on'});
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
});

test.each([
    [{enabled: 'on'}, 'select'],
    [{enabled: 'on', open_mode: 'direct'}, 'direct'],
])('links to the path with the settings %j', (settings, mode) => {
    show('Z:\\a.txt', settings);
    const link = screen.getByRole('link', {name: 'Open in Explorer'});
    expect(link).toHaveAttribute('href', `mm-pathkicker://open?p=WjpcYS50eHQ&mode=${mode}`);
    expect(link).toHaveAttribute('target', '_blank');
});
