import lodash from "lodash";
import * as constants from './constants.ts'

browser.runtime.onInstalled.addListener(initializeMainWindow);

browser.runtime.onMessage.addListener((message: any) => {
  if (message === constants.mainMessage) { return retrieveMain(); }
  return false;
});

async function initializeMainWindow() {
  const windows = await browser.windows.getAll({ populate: true });

  if (windows.length < 2) {
    const id = windows[0].id
    if (typeof id === "number") {
      storeMain(id)
    }

    return
  }

  const mainWindow = lodash.maxBy(windows, (w) => w.tabs?.length ?? 0);
  return setMain(mainWindow);
}

function setMain(window: browser.windows.Window | undefined): Promise<void> {
  const mainWindowId = window?.id;
  if (mainWindowId == null)
    throw new Error('no main window id... Somehow');

  return storeMain(mainWindowId);
}

const MAIN = "main_window"

function storeMain(window: number): Promise<void> {
  return browser.storage.session.set({ [MAIN]: window })
}

async function retrieveMain(): Promise<number> {
  const raw = await browser.storage.session.get(MAIN)
  const val = raw[MAIN];
  return val as number
}

// browser.tabs.onActivated.addListener(CollectInactiveTabs);

/** Keep inactive tabs in the main window */
async function CollectInactiveTabs(activeInfo: browser.tabs._OnActivatedActiveInfo) {
  if (activeInfo.previousTabId == null) return;

  const main = await retrieveMain();
  if (activeInfo.windowId == main) return;

  browser.tabs.move(activeInfo.previousTabId, { index: -1, windowId: main });
}
