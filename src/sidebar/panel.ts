import { browser } from '@wxt-dev/browser';
import * as data from '../tab-structure/data-structure.ts'
import * as logic from '../tab-structure/logic.ts'
import * as pl from './panel-logic.ts'
import * as mw from '../mainWindow.ts'

const mainWindow = await mw.getMain();
const currentWindow = await getCurrentWindow();

logic.registerRender(renderTabs)

await renderTabs();

async function renderTabs() {
  const [tabs, activeTabs] = await Promise.all([
    getTabs(),
    getActive(),
  ]);

  let renderInfo: pl.RenderInfo = {
    activeTabs: activeTabs,
    mainWindow: mainWindow,
    currentWindow: currentWindow ?? -1,
    functionality: {
      clickTab: makeTabActive,
      middleClickTab: closeTab,
    }
  };

  const content = pl.generateHtml(tabs, renderInfo);
  setContentNode(content);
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

function setContentNode(node: Element) {
  const id = "content"
  node.id = id;

  const old = document.querySelector("#" + id);
  if (old == null)
    throw new Error('no content box???')

  old.replaceWith(node);
}

async function getCurrentWindow(): Promise<number | undefined> {
  let window = await browser.windows.getCurrent()
  return window.id;
}

/** Make tab active in the current window */
async function makeTabActive(tab: data.Tab, info: pl.RenderInfo) {
  if (tab.windowId == info.currentWindow) {
    browser.tabs.update(tab.id, { active: true })
    return
  }

//TODO see if I can move tabs to the main window another way not depending on this.
  const old = (await browser.tabs.query({ windowId: info.currentWindow, active: true }))[0].id!;
  browser.tabs.move(tab.id, { index: -1, windowId: info.currentWindow })
  browser.tabs.move(old, { index: -1, windowId: info.mainWindow })
}

async function closeTab(tab: data.Tab, info: pl.RenderInfo) {
  browser.tabs.remove(tab.id);
}
