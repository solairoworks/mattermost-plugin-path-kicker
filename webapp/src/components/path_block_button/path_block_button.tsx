import {insertPathBlock} from 'path_block';
import React from 'react';
import {useIntl} from 'react-intl';
import {useSelector} from 'react-redux';
import {isEnabled} from 'settings';

import SoccerIcon from '@mattermost/compass-icons/components/soccer';

import WithTooltip from 'components/with_tooltip/with_tooltip';

import './path_block_button.css';

type Props = {
    draft: {message: string};
    getSelectedText: () => {start?: number | null; end?: number | null};
    updateText: (message: string) => void;
};

// PathBlockButton sits in the formatting bar and inserts a code block to paste a path into.
export default function PathBlockButton({draft, getSelectedText, updateText}: Props) {
    const {formatMessage} = useIntl();
    if (!useSelector(isEnabled)) {
        return null;
    }

    const label = formatMessage({id: 'path_block_button.label', defaultMessage: 'Paste a Windows path'});
    const insert = (event: React.MouseEvent<HTMLButtonElement>) => {
        // The host has no way to move the caret, so find the text box this button belongs to.
        const input = event.currentTarget.closest('form')?.querySelector('textarea');
        const {start, end} = getSelectedText();
        const from = start ?? draft.message.length;
        const {message, caret} = insertPathBlock(draft.message, from, end ?? from);
        updateText(message);

        // Wait until the host has shown the new text.
        requestAnimationFrame(() => {
            input?.focus();
            input?.setSelectionRange(caret, caret);
        });
    };

    return (
        <WithTooltip title={label}>
            <button
                type='button'
                className='PathKicker-PathBlockButton'
                aria-label={label}
                onClick={insert}
            >
                <SoccerIcon size={18}/>
            </button>
        </WithTooltip>
    );
}
