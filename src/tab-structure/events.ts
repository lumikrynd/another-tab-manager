import { browser } from '@wxt-dev/browser';

/** Will ensure the given function is called when the tabs should be re-rendered */
export function addListenerTabsModified(func: () => Promise<void>) {
  browser.runtime.onMessage.addListener((message: any) => {
    if (message == TABS_MODIFIED_MESSAGE) {
      //TODO: find way to handle this promise other than just dropping it
      func();
    }
  })
}

export function triggerTabsModifiedEvent() {
  browser.runtime.sendMessage(TABS_MODIFIED_MESSAGE)
}

const TABS_MODIFIED_MESSAGE = "tabs modified"
