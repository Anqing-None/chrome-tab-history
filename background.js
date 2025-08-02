// 监听标签页更新事件
chrome.tabs.onUpdated.addListener(function(tabId, changeInfo, tab) {
  // 只有当页面完全加载完成时才记录
  if (changeInfo.status === 'complete' && tab.url && tab.url.startsWith('http')) {
    addTabToHistory(tab);
  }
});

// 监听标签页创建事件
chrome.tabs.onCreated.addListener(function(tab) {
  // 延迟一点时间确保标签页信息完整
  setTimeout(() => {
    if (tab.url && tab.url.startsWith('http')) {
      addTabToHistory(tab);
    }
  }, 1000);
});

// 添加标签页到历史记录
function addTabToHistory(tab) {
  // 获取当前历史记录
  chrome.storage.local.get(['tabHistory'], function(result) {
    let history = result.tabHistory || [];
    
    // 创建新的标签页记录
    const tabRecord = {
      id: tab.id,
      title: tab.title || '无标题',
      url: tab.url,
      favicon: tab.favIconUrl || null,
      timestamp: Date.now()
    };
    
    // 检查是否已存在相同的URL记录
    const existingIndex = history.findIndex(item => item.url === tab.url);
    
    if (existingIndex !== -1) {
      // 如果已存在，更新现有记录
      history[existingIndex] = tabRecord;
    } else {
      // 如果不存在，添加新记录
      history.push(tabRecord);
    }
    
    // 保存到存储
    chrome.storage.local.set({ tabHistory: history }, function() {
      console.log('标签页历史记录已更新');
      updateBadge(history.length);
    });
  });
}

// 更新badge显示
function updateBadge(count) {
  console.log('更新badge，数量:', count);
  
  let badgeText = '';
  if (count === 0) {
    badgeText = '';
  } else if (count < 1000) {
    badgeText = count.toString();
  } else if (count < 10000) {
    badgeText = Math.floor(count / 1000) + 'K';
  } else {
    badgeText = Math.floor(count / 10000) + 'W';
  }
  
  console.log('设置badge文本:', badgeText);
  
  chrome.action.setBadgeText({ text: badgeText }, function() {
    if (chrome.runtime.lastError) {
      console.error('设置badge文本失败:', chrome.runtime.lastError);
    } else {
      console.log('badge文本设置成功');
    }
  });
  
  // 设置badge颜色
  chrome.action.setBadgeBackgroundColor({ color: '#2563eb' }, function() {
    if (chrome.runtime.lastError) {
      console.error('设置badge颜色失败:', chrome.runtime.lastError);
    } else {
      console.log('badge颜色设置成功');
    }
  });
}

// 监听扩展安装事件，初始化存储和badge
chrome.runtime.onInstalled.addListener(function() {
  chrome.storage.local.get(['tabHistory'], function(result) {
    if (!result.tabHistory) {
      chrome.storage.local.set({ tabHistory: [] });
    }
    updateBadge(result.tabHistory ? result.tabHistory.length : 0);
  });
});

// 监听来自popup的消息
chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
  console.log('收到消息:', request);
  
  if (request.action === 'getTabHistory') {
    chrome.storage.local.get(['tabHistory'], function(result) {
      sendResponse({ history: result.tabHistory || [] });
    });
    return true; // 保持消息通道开放
  }
  
  // 监听数据变化，更新badge
  if (request.action === 'updateBadge') {
    console.log('更新badge，数量:', request.count);
    updateBadge(request.count);
    sendResponse({ success: true }); // 发送响应
    return true; // 保持消息通道开放
  }
  
  // 如果没有匹配的action，也发送响应
  sendResponse({ success: false, error: 'Unknown action' });
  return true;
});

// 监听存储变化，自动更新badge
chrome.storage.onChanged.addListener(function(changes, namespace) {
  if (namespace === 'local' && changes.tabHistory) {
    const newValue = changes.tabHistory.newValue || [];
    updateBadge(newValue.length);
  }
});
