import {initializeMainWindow, getMain} from './mainWindow.ts'
import * as constants from './constants.ts'
import * as tabLogic from './tab-structure/logic.ts'

browser.runtime.onStartup.addListener(initializeMainWindow);
browser.runtime.onInstalled.addListener(initializeMainWindow);

tabLogic.register_events();

browser.runtime.onMessage.addListener((message: any) => {
  if (message === constants.mainMessage) { return getMain(); }
  return false;
});


// browser.tabs.onActivated.addListener(CollectInactiveTabs);

/** Keep inactive tabs in the main window */
async function CollectInactiveTabs(activeInfo: browser.tabs._OnActivatedActiveInfo) {
  if (activeInfo.previousTabId == null) return;

  const main = await getMain();
  if (activeInfo.windowId == main) return;

  browser.tabs.move(activeInfo.previousTabId, { index: -1, windowId: main });
}
