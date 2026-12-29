import { browser } from '@wxt-dev/browser';
import * as mainWindow from './mainWindow.ts'
import * as integration from './tab-structure/browserIntegration.ts';
import * as tabStorage from './tab-structure/storage.ts';

registerStartup(mainWindow.initializeMainWindow)
registerStartup(tabStorage.initialize)

integration.listenToBrowserEvents();

function registerStartup(init: () => any) {
  browser.runtime.onStartup.addListener(init);
  browser.runtime.onInstalled.addListener(init);
}
