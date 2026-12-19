import { browser, Tab } from './actionDependencies.ts'

export async function closeTab(tab: Tab) {
  browser.tabs.remove(tab.id);
}
