const removeTraces = (tabId, url) => {
  chrome.history.deleteUrl({ url });
  // chrome.tabs.update(tabId, { url: 'about:blank' });
  chrome.tabs.remove(tabId);
}

const isPrivateTab = (privateTabs, url) => privateTabs.some(privateTab => url.startsWith(privateTab));

const openTabIncognito = async(tab, urlFromTab) => {
  await chrome.storage.sync.get(['savedValues'], async({ savedValues }) => {
    if (savedValues && savedValues.length > 0) {
      const parsedStoreUrls = savedValues.map(item => item.replace('www.', ''));
      if (urlFromTab && !tab.incognito && isPrivateTab(parsedStoreUrls, urlFromTab.replace('www.', ''))) {
        chrome.tabs.query({ url: "chrome://newtab/" }, (tabs) => {
            tabs.forEach((tab) => {
                setTimeout(() => {
                    chrome.tabs.remove(tab.id);
                }, 500);
            });
          });
        const windows = await chrome.windows.getAll({ populate: false });
        const incognitoWindow = windows.find((win) => win.incognito);
        if (incognitoWindow) {
          await chrome.tabs.create({
            windowId: incognitoWindow.id,
            url: urlFromTab
          });
          await chrome.windows.update(incognitoWindow.id, { focused: true });
        } else {
          await chrome.windows.create({
            url: urlFromTab,
            incognito: true
          });
        }
        removeTraces(tab.id, urlFromTab)
      }
    }
  });
}

chrome.tabs.onCreated.addListener(async(tab) => {
  await openTabIncognito(tab, tab.pendingUrl);
});
chrome.tabs.onUpdated.addListener(async(tabId) => {
  chrome.tabs.get(tabId, async(tab) => {
    if (tab && tab.active && tab.status === 'loading') {
      await openTabIncognito(tab, tab.url);
    }
  });
});