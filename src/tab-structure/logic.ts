import { assert } from "../Utility";
import * as data from "./data-structure";

export function register_events() {
  browser.runtime.onInstalled.addListener(initialize);
  browser.runtime.onStartup.addListener(initialize);

  browser.tabs.onUpdated.addListener(updated);
  browser.tabs.onRemoved.addListener(deleted);
  browser.tabs.onCreated.addListener(created);
  browser.tabs.onActivated.addListener(activated);
}

export async function initialize() {
  await browser.storage.local.clear();
  await initializeStorage();
}

export async function getTabs(): Promise<data.TabCollection> {
  let tabs = await retrieveTabs()
  assert(tabs != null)
  return tabs;
}

async function initializeStorage() {
  let tabs = await retrieveTabs();

  if (tabs == null) {
    let raw = await browser.tabs.query({});
    tabs = data.TabCollection.createFromTabs(raw);
    await storeTabs(tabs);
  }

  makeWindowsRender();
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
  changeInfo: browser.tabs._OnUpdatedChangeInfo,
  tab: browser.tabs.Tab) {
  await modifyTabs((tabs) => {
    tabs.updateTab(tab);
  })
  makeWindowsRender();
}

async function deleted(
  tabId: number,
  removeInfo: browser.tabs._OnRemovedRemoveInfo) {
  await modifyTabs((tabs) => {
    tabs.remove(tabId);
  })

  makeWindowsRender();
}

async function created(
  tab: browser.tabs.Tab) {
  await modifyTabs((tabs) => {
    tabs.Append(tab);
  })
  makeWindowsRender();
}

async function activated(
  activeInfo: browser.tabs._OnActivatedActiveInfo) {
  makeWindowsRender();
}

async function modifyTabs(func: (t: data.TabCollection) => void) {
  let tabs = await getTabs();
  func(tabs);
  await storeTabs(tabs);
}

/** Temporary logic which rebuild everything */
async function rebuild_everything() {
  let raw = await browser.tabs.query({});
  let tabs = data.TabCollection.createFromTabs(raw);
  await storeTabs(tabs);
}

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
  const rawValue = storage[STORAGE_KEY];

  if (rawValue == null)
    return undefined;

  return data.TabCollection.fromSerialized(rawValue);
}
