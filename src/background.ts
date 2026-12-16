import { browser } from '@wxt-dev/browser';
import { initializeMainWindow } from './mainWindow.ts'
import * as tabLogic from './tab-structure/logic.ts'

registerStartup(initializeMainWindow)
registerStartup(tabLogic.initialize)

tabLogic.register_events();

function registerStartup(init: () => any) {
  browser.runtime.onStartup.addListener(init);
  browser.runtime.onInstalled.addListener(init);
}
