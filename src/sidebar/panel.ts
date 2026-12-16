import { browser } from '@wxt-dev/browser';
import * as constants from '../constants.ts'
import * as data from '../tab-structure/data-structure.ts'
import * as logic from '../tab-structure/logic.ts'
import * as pl from './panel-logic.ts'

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
