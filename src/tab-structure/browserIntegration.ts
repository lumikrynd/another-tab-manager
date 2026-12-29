import { browser, type Browser } from '@wxt-dev/browser';
import * as events from './events.ts';
import * as storage from './storage.ts';

/** Ensure tab-structure updates depending on what the browser does */
export function listenToBrowserEvents() {
  browser.tabs.onUpdated.addListener(updated);
  browser.tabs.onRemoved.addListener(deleted);
  browser.tabs.onCreated.addListener(created);

  events.addListenerTabsModified(async () => {
    // If the message is send from a tab, send it out to all tabs...
    // This is a workaround for the sidebar changing the collection
    // not automatically updating.
    events.triggerTabsModifiedEvent();
  });
}

async function updated(
  tabId: number,
  changeInfo: Browser.tabs.OnUpdatedInfo,
  tab: Browser.tabs.Tab) {
  await storage.modifyTabs((tabs) => {
    tabs.updateTab(tab);
  });
}

async function deleted(
  tabId: number,
  removeInfo: Browser.tabs.OnRemovedInfo) {
  await storage.modifyTabs((tabs) => {
    tabs.remove(tabId);
  });
}

async function created(
  tab: Browser.tabs.Tab) {
  await storage.modifyTabs((tabs) => {
    tabs.Append(tab);
  });
}

