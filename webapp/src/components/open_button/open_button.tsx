import {toURI, toWindowsPath} from 'paths';
import React from 'react';
import {useIntl} from 'react-intl';
import {useSelector} from 'react-redux';
import {getOpenMode, isEnabled} from 'settings';

import FolderOutlineIcon from '@mattermost/compass-icons/components/folder-outline';

import WithTooltip from 'components/with_tooltip/with_tooltip';

import './open_button.css';

// OpenButton appears next to the copy button of a code block that holds one path.
export default function OpenButton({code}: {code: string}) {
    const {formatMessage} = useIntl();
    const enabled = useSelector(isEnabled);
    const mode = useSelector(getOpenMode);
    const path = toWindowsPath(code);
    if (!enabled || !path) {
        return null;
    }

    const label = formatMessage({id: 'open_button.label', defaultMessage: 'Open in Explorer'});

    // The desktop app only opens other schemes from links that ask for a new window.
    // The host's ExternalLink isn't available to plugins.
    return (
        <WithTooltip title={label}>
            {/* eslint-disable-next-line @mattermost/use-external-link */}
            <a
                className='PathKicker-OpenButton'
                href={toURI(path, mode)}
                target='_blank'
                rel='noreferrer'
                aria-label={label}
            >
                <FolderOutlineIcon size={18}/>
            </a>
        </WithTooltip>
    );
}
