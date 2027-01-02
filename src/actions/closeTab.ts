import { browser, type TabInfo, type Action } from './actionDependencies.ts'

export const closeTab: Action = func;

async function func(tab: TabInfo) {
  browser.tabs.remove(tab.id);
}
