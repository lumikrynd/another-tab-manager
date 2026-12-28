import { browser, type Browser } from '@wxt-dev/browser';
import { assert } from "../Utility";
import * as data from "./data-structure";

export function register_events() {
  browser.tabs.onUpdated.addListener(updated);
  browser.tabs.onRemoved.addListener(deleted);
  browser.tabs.onCreated.addListener(created);
  browser.tabs.onActivated.addListener(activated);

  registerRender(async () => {
    // If the message is send from a tab, send it out to all tabs...
    // This is a workaround for the sidebar changing the collection
    // not automatically updating.
    makeWindowsRender();
  })
}

export async function initialize() {
  await browser.storage.local.clear();
  await initializeStorage();
}

export async function getTabs(): Promise<data.TabCollection> {
  let tabs = await retrieveTabs()
  assert(tabs != null, "Couldn't retrieve tabs")
  return tabs;
}

async function initializeStorage() {
  let tabs = await retrieveTabs();

  if (tabs == null) {
    let raw = await browser.tabs.query({});
    tabs = data.TabCollection.createFromTabs(raw);
    await storeTabs(tabs);
  }
}

/** Will ensure the given function is called when the tabs should be re-rendered */
export function registerRender(func: () => Promise<void>) {
  browser.runtime.onMessage.addListener((message: any) => {
    if (message == RENDER_MESSAGE) {
      //TODO: find way to handle this promise other than just dropping it
      func();
    }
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

async function activated(
  activeInfo: Browser.tabs.OnActivatedInfo) {
  // Nothing to do, active tab isn't a concept in the data structure
  // TODO, remove from here for the reason above (and mentioned further down)
  makeWindowsRender();
}

export async function modifyTabs(func: (t: data.TabCollection) => void) {
  let tabs = await getTabs();
  func(tabs);
  await storeTabs(tabs);

  makeWindowsRender();
}

/** Temporary logic which rebuild everything */
async function rebuild_everything() {
  let raw = await browser.tabs.query({});
  let tabs = data.TabCollection.createFromTabs(raw);
  await storeTabs(tabs);
}

// TODO, change "render" concept here to "tab structure updated"
// This file should be focused on what the collection is doing, not what the sidebar is supposed to do.
const RENDER_MESSAGE = "rebuild tabs"

function makeWindowsRender() {
  browser.runtime.sendMessage(RENDER_MESSAGE)
}

const STORAGE_KEY = "tab_structure"

function storeTabs(tabs: data.TabCollection): Promise<void> {
  let serialized = tabs.serialize();
  return browser.storage.local.set({ [STORAGE_KEY]: serialized });
}

async function retrieveTabs()
  : Promise<data.TabCollection | undefined> {
  const storage = await browser.storage.local.get(STORAGE_KEY)
  const rawValue = storage[STORAGE_KEY] as string;

  if (rawValue == null)
    return undefined;

  return data.TabCollection.fromSerialized(rawValue);
}
