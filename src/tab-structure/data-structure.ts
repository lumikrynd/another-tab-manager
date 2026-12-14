import { assert } from "../Utility";

export class TabCollection implements Iterable<Tab> {
  private inner: Tab[];

  private constructor() {
    this.inner = [];
  }

  static createEmpty(): TabCollection {
    return new TabCollection();
  }

  static createFromTabs(tabs: BrowserTabLike[]): TabCollection {
    let c = new TabCollection();
    for (const tab of tabs) {
      c.Append(tab)
    }
    return c;
  }

  static fromSerialized(serialized: string): TabCollection {
    let temp = JSON.parse(serialized);
    let rawTabs = temp.inner as BrowserTabLike[]
    return this.createFromTabs(rawTabs);
  }

  serialize(): string {
    return JSON.stringify(this);
  }

  Append(tab: BrowserTabLike): void {
    let t = new Tab(tab);
    this.inner.push(t);
  }

  remove(tabId: number) {
    let index = this.inner.findIndex((tab) => tab.id == tabId);
    assert(index >= 0);
    this.inner.splice(index, 1);
  }

  *[Symbol.iterator](): Generator<Tab> {
    for (const tab of this.inner) {
      yield tab;
    }
  }
}

export class Tab {
  id: number;
  title: string;
  windowId: number;
  discarded: boolean;

  constructor(tab: BrowserTabLike) {
    assert(tab.id != null)
    assert(tab.title != null)
    assert(tab.windowId != null)

    this.id = tab.id;
    this.title = tab.title;
    this.windowId = tab.windowId;
    this.discarded = tab.discarded ?? true;
  }
}


/** Interface to avoid dependency to the actual browser tab */
export interface BrowserTabLike {
  id?: number | undefined;
  title?: string | undefined;
  windowId?: number | undefined;
  discarded?: boolean | undefined;
}
