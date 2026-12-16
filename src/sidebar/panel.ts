import { browser } from '@wxt-dev/browser';
import * as constants from '../constants.ts'
import * as data from '../tab-structure/data-structure.ts'
import * as logic from '../tab-structure/logic.ts'

const mainWindow = await getMainWindow();
const currentWindow = await getCurrentWindow();

logic.registerRender(renderTabs)

await renderTabs();

async function renderTabs() {
  const [tabs, activeTabs] = await Promise.all([
    getTabs(),
    getActive(),
  ]);

  let renderInfo: RenderInfo = {
    activeTabs: activeTabs,
    mainWindow: mainWindow,
    currentWindow: currentWindow ?? -1,
  };

  const content = generateHtml(tabs, renderInfo);
  setContentNode(content);
}

function generateHtml(tabs: data.TabCollection, renderInfo: RenderInfo) {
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

async function getActive(): Promise<number[]> {
  return browser.tabs.query({ active: true }).then(
    tabs => tabs
      .map(t => t.id)
      .filter(x => x != null)
  )
}

async function getTabs(): Promise<data.TabCollection> {
  return logic.getTabs()
    .then(
      x => x,
      e => {
        console.log(e);
        return data.TabCollection.createEmpty()
      }
    )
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

function setContentNode(node: Element) {
  const id = "content"
  node.id = id;

  const old = document.querySelector("#" + id);
  if (old == null)
    throw new Error('no content box???')

  old.replaceWith(node);
}

function createTabText(tab: data.Tab): string {
  const id = tab.id.toString();
  const title = tab.title;
  const window = tab.windowId;

  return `${id} (${window}) - "${title}"`
}

function getMainWindow(): Promise<number> {
  const response = browser.runtime
    .sendMessage(constants.mainMessage)
    .then((a) => a as number)
    .catch((_) => {
      throw Error("Failed to retrieve main window id")
    });

  return response;
}

async function getCurrentWindow(): Promise<number | undefined> {
  let window = await browser.windows.getCurrent()
  return window.id;
}

interface RenderInfo {
  activeTabs: number[],
  mainWindow: number,
  currentWindow: number,
};
