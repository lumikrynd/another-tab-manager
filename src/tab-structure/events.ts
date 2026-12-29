import { browser, type Browser } from '@wxt-dev/browser';
import { modifyTabs } from './storage.ts';

/** Will ensure the given function is called when the tabs should be re-rendered */
export function addListenerTabsModified(func: () => Promise<void>) {
  browser.runtime.onMessage.addListener((message: any) => {
    if (message == TABS_MODIFIED_MESSAGE) {
      //TODO: find way to handle this promise other than just dropping it
      func();
    }
  })
}

export function triggerTabsModifiedEvent() {
  browser.runtime.sendMessage(TABS_MODIFIED_MESSAGE)
}

const TABS_MODIFIED_MESSAGE = "tabs modified"

export function register_background_events() {
  browser.tabs.onUpdated.addListener(updated);
  browser.tabs.onRemoved.addListener(deleted);
  browser.tabs.onCreated.addListener(created);

  addListenerTabsModified(async () => {
    // If the message is send from a tab, send it out to all tabs...
    // This is a workaround for the sidebar changing the collection
    // not automatically updating.
    triggerTabsModifiedEvent();
  })
}

async function updated(
  tabId: number,
  changeInfo: Browser.tabs.OnUpdatedInfo,
  tab: Browser.tabs.Tab) {
  await modifyTabs((tabs) => {
    tabs.updateTab(tab);
  })
}

async function deleted(
  tabId: number,
  removeInfo: Browser.tabs.OnRemovedInfo) {
  await modifyTabs((tabs) => {
    tabs.remove(tabId);
  })
}

async function created(
  tab: Browser.tabs.Tab) {
  await modifyTabs((tabs) => {
    tabs.Append(tab);
  })
}
