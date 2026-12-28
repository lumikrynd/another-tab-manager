import { Tab } from '../tab-structure/data-structure.ts'

/** All info which can be useful for an action */
export interface ActionInfo {
  activeTabs: number[],
  mainWindow: number,
  currentWindow: number,
};

export type Action = (tab: Tab, info: ActionInfo) => Promise<void>
export type DragAction = (from: string, to:string) => Promise<void>
