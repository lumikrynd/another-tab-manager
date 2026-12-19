import { browser, Tab, type ActionInfo } from './actionDependencies.ts'

/** Make tab active in the current window */
export async function makeTabActive(tab: Tab, info: ActionInfo) {
  if (tab.windowId != info.currentWindow) {
    browser.tabs.move(tab.id, { index: -1, windowId: info.currentWindow })
  }

  browser.tabs.update(tab.id, { active: true })
}
