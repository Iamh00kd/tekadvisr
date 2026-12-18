importScripts('vin.js');

chrome.runtime.onInstalled.addListener(() => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({ id: 'send-vin', title: 'Send VIN to TekAdvisr', contexts: ['selection'] });
    chrome.contextMenus.create({ id: 'open', title: 'Open TekAdvisr', contexts: ['page'] });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  // Open the panel first: Chrome only allows it straight from the click.
  if (tab && tab.windowId !== undefined) chrome.sidePanel.open({ windowId: tab.windowId }).catch(() => {});
  if (info.menuItemId !== 'send-vin') return;
  const vins = extractVins(info.selectionText);
  chrome.storage.session.set({
    pending: vins.length
      ? { vin: vins[0], at: Date.now() }
      : { error: 'No 17-character VIN in the text you highlighted.', at: Date.now() }
  });
});
