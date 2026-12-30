import manifest from 'manifest';
import {linkInlinePaths} from 'paths';
import type {Store} from 'redux';
import {getOpenMode, isEnabled, makeUserSettings} from 'settings';

import type {GlobalState} from '@mattermost/types/store';

import {getConfig} from 'mattermost-redux/selectors/entities/general';
import {getCurrentUserLocale} from 'mattermost-redux/selectors/entities/i18n';

import OpenButton from 'components/open_button/open_button';
import PathBlockButton from 'components/path_block_button/path_block_button';

import type {PluginRegistry} from 'types/mattermost-webapp';

import en from '../i18n/en.json';
import ja from '../i18n/ja.json';

const translations: Record<string, Record<string, string>> = {en, ja};

export default class Plugin {
    public initialize(registry: PluginRegistry, store: Store<GlobalState>) {
        // The links only work on Windows, so other devices keep the normal look.
        if (!(/Windows NT/).test(navigator.userAgent)) {
            return;
        }

        registry.registerTranslations((locale) => translations[locale] ?? {});
        registry.registerUserSettings(makeUserSettings(getCurrentUserLocale(store.getState()), getConfig(store.getState()).SiteURL));
        registry.registerCodeBlockActionComponent(OpenButton);
        registry.registerPostEditorActionComponent(PathBlockButton);
        registry.registerMessageWillFormatHook((_post, message) => {
            const state = store.getState();
            return isEnabled(state) ? linkInlinePaths(message, getOpenMode(state)) : message;
        });
    }
}

declare global {
    interface Window {
        registerPlugin(pluginId: string, plugin: Plugin): void;
    }
}

window.registerPlugin(manifest.id, new Plugin());
