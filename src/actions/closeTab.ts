import { browser } from '@wxt-dev/browser';
import { Tab } from '../tab-structure/data-structure.ts'

export async function closeTab(tab: Tab) {
  browser.tabs.remove(tab.id);
}
