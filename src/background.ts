import { browser } from '@wxt-dev/browser';
import { initializeMainWindow } from './mainWindow.ts'
import * as tabEvents from './tab-structure/events.ts'
import * as modifyTabs from './tab-structure/storage.ts';

registerStartup(initializeMainWindow)
registerStartup(modifyTabs.initialize)

tabEvents.register_background_events();

function registerStartup(init: () => any) {
  browser.runtime.onStartup.addListener(init);
  browser.runtime.onInstalled.addListener(init);
}
