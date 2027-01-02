import { browser, type TabInfo, type ActionInfo, type Action } from './actionDependencies.ts'


export const makeTabActive: Action = func;

/** Make tab active in the current window */
async function func(tab: TabInfo, info: ActionInfo) {
  if (tab.windowId != info.currentWindow) {
    browser.tabs.move(tab.id, { index: -1, windowId: info.currentWindow })
  }

  browser.tabs.update(tab.id, { active: true })
}
