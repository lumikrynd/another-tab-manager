import { browser, Tab, type Action } from './actionDependencies.ts'

export const closeTab: Action = func;

async function func(tab: Tab) {
  browser.tabs.remove(tab.id);
}
