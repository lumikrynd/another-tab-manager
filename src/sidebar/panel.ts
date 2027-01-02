import { browser } from '@wxt-dev/browser';
import * as data from '../tab-structure/data-structure.ts'
import * as tabEvents from '../tab-structure/events.ts'
import * as tabStorage from '../tab-structure/storage.ts';
import * as pl from './panel-logic.ts'
import * as mw from '../mainWindow.ts'
import * as act from '../actions/index.ts'
import { TabSplicer } from './TabSplicer.ts';

const [mainWindow, currentWindow] = await Promise.all([
  await mw.getMain(),
  await getCurrentWindow(),
])

tabEvents.addListenerTabsModified(renderTabs)
browser.tabs.onActivated.addListener(renderTabs);

document.ondragstart = (e: DragEvent) => {
  // prevent drag ghost of entire sidebar panel. (see commit msg)
  e.preventDefault()
}

await renderTabs();

if (mainWindow != currentWindow)
  browser.tabs.onActivated.addListener(mw.sendInactiveTabsToMain)

async function renderTabs() {
  const [tabStructure, activeTabs, browserTabs] = await Promise.all([
    getTabs(),
    getActive(),
    browser.tabs.query({}),
  ]);

  let renderInfo: pl.RenderInfo = {
    activeTabs: activeTabs,
    mainWindow: mainWindow,
    currentWindow: currentWindow ?? -1,
    functionality: {
      clickTab: act.makeTabActive,
      middleClickTab: act.closeTab,
      drag: act.moveTab,
    }
  };

  let tabs = new TabSplicer(tabStructure, browserTabs);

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
  return tabStorage.getTabs()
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

