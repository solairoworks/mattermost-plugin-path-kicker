import React, {cloneElement, useEffect, useState} from 'react';
import {createPortal} from 'react-dom';

import './with_tooltip.css';

type Props = {
    title: string;
    children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
};

// WithTooltip looks like the host's own tooltips, which plugins can only use from Mattermost 12.0.
// Once min_server_version is 12.0, replace it with @mattermost/shared/components/tooltip.
export default function WithTooltip({title, children}: Props) {
    const [anchor, setAnchor] = useState<DOMRect | null>(null);
    const hide = () => setAnchor(null);
    const show = (event: React.SyntheticEvent<HTMLElement>) => setAnchor(event.currentTarget.getBoundingClientRect());

    useEffect(() => {
        if (!anchor) {
            return undefined;
        }
        const hideOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && hide();
        document.addEventListener('scroll', hide, true);
        document.addEventListener('keydown', hideOnEscape);
        return () => {
            document.removeEventListener('scroll', hide, true);
            document.removeEventListener('keydown', hideOnEscape);
        };
    }, [anchor]);

    const position = anchor && {
        '--x': `${anchor.left + (anchor.width / 2)}px`,
        '--y': `${anchor.top}px`,
    } as React.CSSProperties;

    return (
        <>
            {cloneElement(children, {
                onMouseEnter: show,
                onMouseLeave: hide,
                onMouseDown: hide,
                onFocus: (event: React.FocusEvent<HTMLElement>) => event.currentTarget.matches(':focus-visible') && show(event),
                onBlur: hide,
            })}
            {position && createPortal(
                <div
                    className='PathKicker-WithTooltip'
                    style={position}
                >
                    <div
                        className='PathKicker-WithTooltip__title'
                        role='tooltip'
                    >
                        {title}
                    </div>
                </div>,
                document.body,
            )}
        </>
    );
}
