import { type TabInfo } from '../tab-structure/TabInfo.ts'

/** All info which can be useful for an action */
export interface ActionInfo {
  activeTabs: number[],
  mainWindow: number,
  currentWindow: number,
};

export type Action = (tab: TabInfo, info: ActionInfo) => Promise<void>
export type DragAction = (from: string, to:string) => Promise<void>
