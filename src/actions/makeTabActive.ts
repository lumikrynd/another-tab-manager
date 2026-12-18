import { browser } from '@wxt-dev/browser';
import { Tab } from '../tab-structure/data-structure.ts'
import { type RenderInfo } from '../sidebar/panel-logic.ts'

/** Make tab active in the current window */
export async function makeTabActive(tab: Tab, info: RenderInfo) {
  if (tab.windowId != info.currentWindow) {
    browser.tabs.move(tab.id, { index: -1, windowId: info.currentWindow })
  }

  browser.tabs.update(tab.id, { active: true })
}
