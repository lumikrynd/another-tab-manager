import type { Browser } from '@wxt-dev/browser';
import * as data from '../tab-structure/data-structure';
import * as pl from './panel-logic';

export class TabSplicer implements Iterable<pl.TabInfo> {
  private structure: data.TabCollection;
  private tabs: Browser.tabs.Tab[];

  constructor(structure: data.TabCollection, tabs: Browser.tabs.Tab[]) {
    this.structure = structure;
    this.tabs = tabs;
  }

  *[Symbol.iterator](): Generator<pl.TabInfo, any, any> {
    for (const t of this.structure) {
      yield new STab(t)
    }
  }
}

class STab implements pl.TabInfo {
  private _structure: data.Tab;

  constructor(structure: data.Tab) {
    this._structure = structure;
  }

  get id(): number {
    return this._structure.id
  }

  get windowId(): number {
    return this._structure.windowId
  }

  get title(): string {
    return this._structure.title
  }

  get discarded(): boolean {
    return this._structure.discarded
  }

  get tab(): data.Tab {
    return this._structure
  }
}
