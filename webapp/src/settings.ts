import manifest from 'manifest';
import type {OpenMode} from 'paths';

import type {GlobalState} from '@mattermost/types/store';

import type {PluginConfiguration} from 'types/mattermost-webapp';

// Mattermost stores plugin settings as preferences, and a category holds 32 characters.
const CATEGORY = `pp_${manifest.id}`.slice(0, 32);

const read = (state: GlobalState, name: string) => state.entities.preferences.myPreferences[`${CATEGORY}--${name}`]?.value;

export const isEnabled = (state: GlobalState): boolean => read(state, 'enabled') === 'on';

export const getOpenMode = (state: GlobalState): OpenMode => (read(state, 'open_mode') === 'direct' ? 'direct' : 'select');

const en = {
    enabled: 'Show the buttons for paths',
    enabledHelp: 'Path Kicker finds file paths written as code in posts and turns them into links. For security, the links only work on PCs where the setup has been run. For details, see the Path Kicker help or ask your system admin.',
    on: 'Show',
    off: 'Hide',
    mode: 'When the path leads to a file',
    select: 'Open the folder with the file selected',
    direct: 'Open the file',
    directHelp: 'Even then, programs and scripts are never started. Their folder opens instead.',
    help: 'Path Kicker help',
    helpText: 'How to write paths in posts, and how to set up your PC.',
    helpButton: 'Open the help',
};

const ja: typeof en = {
    enabled: 'パス展開ボタンの表示',
    enabledHelp: 'Path Kickerプラグインは投稿内に所定の書式で記載されたファイルパスを検知し、リンクを生成する機能です。セキュリティの都合上、利用するPC側でセットアップを実施していないと、実行できません。詳細はPath Kickerのヘルプを確認するか、システム管理者に確認してください。',
    on: '表示する',
    off: '表示しない',
    mode: 'ファイルパスが記述されている場合の挙動',
    select: '該当ファイルを選択した状態で、フォルダを展開する',
    direct: 'ファイルを開く',
    directHelp: 'ファイルを開くを選択した場合でも、プログラムやスクリプトは起動せず、フォルダを開きます。',
    help: 'Path Kickerのヘルプ',
    helpText: 'パスの書き方と、PCのセットアップ手順を確認できます。',
    helpButton: 'ヘルプを開く',
};

// The host takes plain strings here, so these texts can't go through react-intl.
export function makeUserSettings(locale: string, siteURL = ''): PluginConfiguration {
    const text = locale === 'ja' ? ja : en;

    // Only the path of the site URL, because the browser may have reached the server through another name.
    const basePath = siteURL ? new URL(siteURL).pathname.replace(/\/$/, '') : '';
    const helpURL = `${basePath}/plugins/${manifest.id}/help_${locale === 'ja' ? 'ja' : 'en'}.html`;
    return {
        id: manifest.id,
        uiName: manifest.name,

        // A class of the host's icon font, which takes the colors of the settings menu.
        icon: 'icon-soccer',
        action: {
            title: text.help,
            text: text.helpText,
            buttonText: text.helpButton,
            onClick: () => window.open(helpURL, '_blank'),
        },

        // One setting per section, because the host shows a section's title but not a setting's.
        sections: [
            {
                title: text.enabled,
                settings: [{
                    type: 'radio',
                    name: 'enabled',
                    helpText: text.enabledHelp,
                    default: 'off',
                    options: [
                        {value: 'on', text: text.on},
                        {value: 'off', text: text.off},
                    ],
                }],
            },
            {
                title: text.mode,
                settings: [{
                    type: 'radio',
                    name: 'open_mode',
                    default: 'select',
                    options: [
                        {value: 'select', text: text.select},
                        {value: 'direct', text: text.direct, helpText: text.directHelp},
                    ],
                }],
            },
        ],
    };
}
