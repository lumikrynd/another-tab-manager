import * as constants from '../constants.ts'

const mainWindow = await getMainWindow();
const contentBox = getContentBox()

updateContent();

browser.tabs.onUpdated.addListener(updateContent);
browser.tabs.onRemoved.addListener(updateContent);
browser.tabs.onCreated.addListener(updateContent);
browser.tabs.onMoved.addListener(updateContent);
browser.tabs.onActivated.addListener(updateContent);


async function updateContent() {
  const [tabs, window] = await Promise.all([
    browser.tabs.query({}),
    browser.windows.getCurrent(),
  ]);

  contentBox.innerHTML = '';

  const test = basicTabElement(`Base page: ${mainWindow}, this: ${window.id ?? -1}`);
  contentBox.appendChild(test)

  for (const tab of tabs) {
    const node = createTabElement(tab, window);
    contentBox.appendChild(node)
  }
}

function basicTabElement(text: string) {
  const node = document.createElement("div");
  node.innerHTML = text;
  node.setAttribute("title", text)
  return node;
}

function createTabElement(
  tab: browser.tabs.Tab,
  window: browser.windows.Window) {
  const node = document.createElement("div");

  const tabState = getTabState(tab, window);
  if (tabState) {
    node.setAttribute("state", tabState);
  }

  const text = createTabText(tab);
  node.innerHTML = text;
  node.setAttribute("title", text)

  node.addEventListener("click", _ => {
    if (tab.id !== undefined) {
      tabSetActive(tab.id)
    }
  })
  return node;
}

function tabSetActive(changeTo: number) {
  browser.tabs.update(changeTo, { active: true })
}

function getTabState(tab: browser.tabs.Tab, window: browser.windows.Window) {
  if (tab.active) {
    return (tab.windowId == window.id) ? "current" : "other";
  }
  return tab.discarded ?? false ? null : "loaded";
}

function getContentBox(): Element {
  const x = document.querySelector("#content");
  if (x == null)
    throw new Error('no content box???')
  return x
}

function createTabText(tab: browser.tabs.Tab): string {
  const id = tab.id?.toString() ?? "undefined";
  const title = tab.title ?? "";
  const window = tab.windowId ?? "?";

  return `${id} (${window}) - "${title}"`
}

function getMainWindow(): Promise<number | string> {
  const response = browser.runtime
    .sendMessage(constants.mainMessage)
    .then((a) => a as number)
    .catch((_) => {
      console.error("Failed to retrieve main window id");
      return Promise.resolve("ERROR")
    });

  return response;
}
