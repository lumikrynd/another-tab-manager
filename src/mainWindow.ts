import { browser, type Browser } from '@wxt-dev/browser';
import lodash from "lodash";

export async function initializeMainWindow() {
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

export function setMain(window: Browser.windows.Window | undefined): Promise<void> {
  const mainWindowId = window?.id;
  if (mainWindowId == null)
    throw new Error('no main window id... Somehow');

  return storeMain(mainWindowId);
}

export function getMain(): Promise<number> {
  return retrieveMain()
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

/** Should only be called from non-primary tabs */
export async function sendInactiveTabsToMain(): Promise<void> {
  const [main, tabs] = await Promise.all([
    getMain(),
    browser.tabs.query({ active: false, currentWindow: true }),
  ]);

  let ids = tabs.map(t => t.id).filter(id => id != null)
  await browser.tabs.move(ids, { index: -1, windowId: main })
}
