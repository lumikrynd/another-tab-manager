import { TabCollection, modifyTabs, type DragAction } from './actionDependencies.ts'

export const moveTab: DragAction = func;

const type = 'Tab';
async function func(rawFrom: string, rawTo: string) {
  let from_parts = rawFrom.split('_');
  let to_parts = rawTo.split('_')
  if (from_parts[0] != type || to_parts[0] != type) return;

  let from = Number.parseInt(from_parts[1])
  let to = Number.parseInt(to_parts[1])

  let valid = Number.isInteger(from) && Number.isInteger(to);
  if (!valid) return;

  await modifyTabs(moveTabFunctionality(from, to))
}

function moveTabFunctionality(fromId: number, toId: number)
  : (tabs: TabCollection) => void {
  return (tabs: TabCollection) => {
    let from = tabs.getIndex(fromId)
    let to = tabs.getIndex(toId)
    tabs.move(from, to)
  }
}
