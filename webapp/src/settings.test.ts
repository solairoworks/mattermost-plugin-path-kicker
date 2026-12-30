import {existsSync} from 'fs';
import {basename, join} from 'path';

import {makeUserSettings} from 'settings';

test.each([
    ['ja', undefined, '/plugins/works.solairo.mattermost-plugin-path-kicker/help_ja.html'],
    ['en', 'https://example.com', '/plugins/works.solairo.mattermost-plugin-path-kicker/help_en.html'],
    ['fr', 'https://example.com/chat/', '/chat/plugins/works.solairo.mattermost-plugin-path-kicker/help_en.html'],
])('opens the help for %s on %s', (locale, siteURL, want) => {
    const open = jest.spyOn(window, 'open').mockReturnValue(null);
    makeUserSettings(locale, siteURL).action?.onClick();
    expect(open).toHaveBeenCalledWith(want, '_blank');
    expect(existsSync(join(__dirname, '../../server', basename(want)))).toBe(true);
});
