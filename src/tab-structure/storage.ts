import { browser } from '@wxt-dev/browser';
import { assert } from '../Utility';
import * as data from './data-structure';
import { triggerTabsModifiedEvent } from './events';
import { TabSplicer } from './TabSplicer.ts';
import type { TabInfo } from './TabInfo.ts';

export async function initialize() {
    await browser.storage.local.clear();
    await initializeStorage();
}

export async function getTabs() : Promise<Iterable<TabInfo>> {
  const [tabStructure, browserTabs] = await Promise.all([
    getTabCollection(),
    browser.tabs.query({}),
  ]);

  return new TabSplicer(tabStructure, browserTabs);
}

async function getTabCollection(): Promise<data.TabCollection> {
    let tabs = await retrieveTabs();
    assert(tabs != null, "Couldn't retrieve tabs");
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
const STORAGE_KEY = "tab_structure";

export async function modifyTabs(func: (t: data.TabCollection) => void) {
    let tabs = await getTabCollection();
    func(tabs);
    await storeTabs(tabs);

    triggerTabsModifiedEvent();
}
function storeTabs(tabs: data.TabCollection): Promise<void> {
    let serialized = tabs.serialize();
    return browser.storage.local.set({ [STORAGE_KEY]: serialized });
}

async function retrieveTabs(): Promise<data.TabCollection | undefined> {
    const storage = await browser.storage.local.get(STORAGE_KEY);
    const rawValue = storage[STORAGE_KEY] as string;

    if (rawValue == null)
        return undefined;

    return data.TabCollection.fromSerialized(rawValue);
}

