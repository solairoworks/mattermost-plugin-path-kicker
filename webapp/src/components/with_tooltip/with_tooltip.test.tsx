import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import WithTooltip from './with_tooltip';

beforeEach(() => {
    render(
        <WithTooltip title='Open'>
            <button aria-label='Open'/>
        </WithTooltip>,
    );
});

test('shows while the pointer is on the button', async () => {
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    await userEvent.hover(screen.getByRole('button'));
    expect(screen.getByRole('tooltip')).toHaveTextContent('Open');
    await userEvent.unhover(screen.getByRole('button'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});

test('goes away on a click', async () => {
    // jsdom treats any focus as keyboard focus, so focus the button before the click.
    await userEvent.tab();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});

test('shows on keyboard focus until Escape', async () => {
    await userEvent.tab();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});
