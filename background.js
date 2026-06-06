// background.js
chrome.action.onClicked.addListener(() => {
    // 点击插件图标时，打开一个新的全屏标签页展示我们的阅读器
    chrome.tabs.create({ url: chrome.runtime.getURL("index.html") });
});