import { browser } from '@wxt-dev/browser';
import * as data from '../tab-structure/data-structure.ts'

export function generateHtml(tabs: data.TabCollection, renderInfo: RenderInfo) {
  const content = document.createElement("div");
  const infoText = `Base page: ${renderInfo.mainWindow}, this: ${renderInfo.currentWindow}`;
  const infoBox = basicDivElement(infoText);
  content.appendChild(infoBox);

  for (const tab of tabs) {
    const node = createTabElement(tab, renderInfo);
    content.appendChild(node);
  }
  return content;
}

function basicDivElement(text: string) {
  const node = document.createElement("div");
  node.innerHTML = text;
  node.setAttribute("title", text)
  return node;
}

function createTabElement(
  tab: data.Tab,
  info: RenderInfo) {
  const isActive = info.activeTabs.some(id => id == tab.id);
  const text = createTabText(tab);
  const node = basicDivElement(text);

  const tabState = getTabState(tab, isActive, info.currentWindow);
  if (tabState) {
    node.setAttribute("state", tabState);
  }

  if (!isActive) {
    node.addEventListener("click", async _ => {
      await makeTabActive(tab, info)
    })
  }
  return node;
}

/** Make tab active in the current window */
async function makeTabActive(tab: data.Tab, info: RenderInfo) {
  if (tab.windowId == info.currentWindow) {
    browser.tabs.update(tab.id, { active: true })
    return
  }

  // probably better to use the method I added in background.ts
  // (for keeping inactive tabs in the main window)
  const old = (await browser.tabs.query({ windowId: info.currentWindow, active: true }))[0].id!;
  browser.tabs.move(tab.id, { index: -1, windowId: info.currentWindow })
  browser.tabs.move(old, { index: -1, windowId: info.mainWindow })
}

function getTabState(
  tab: data.Tab,
  isActive: boolean,
  currentWindow: number) {
  if (isActive) {
    return (tab.windowId == currentWindow) ? "current" : "other";
  }
  return tab.discarded ? null : "loaded";
}

function createTabText(tab: data.Tab): string {
  const id = tab.id.toString();
  const title = tab.title;
  const window = tab.windowId;

  return `${id} (${window}) - "${title}"`
}

export interface RenderInfo {
  activeTabs: number[],
  mainWindow: number,
  currentWindow: number,
};
