// 当弹出窗口加载时执行
document.addEventListener("DOMContentLoaded", function () {
  const tabList = document.getElementById("tabList");
  const refreshBtn = document.getElementById("refreshBtn");
  const clearBtn = document.getElementById("clearBtn");
  const tabCount = document.getElementById("tabCount");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const body = document.body;
  const searchInput = document.getElementById("searchInput");

  let allTabs = []; // 存储所有标签页数据
  let filteredTabs = []; // 存储筛选后的标签页数据
  let visibleTabs = []; // 当前可见的标签页
  let scrollTop = 0; // 当前滚动位置
  let itemHeight = 60; // 每个标签页项的高度
  let containerHeight = 400; // 容器高度
  let visibleCount = Math.ceil(containerHeight / itemHeight) + 2; // 可见项数量（多渲染2个）

  // 加载标签页历史记录
  function loadTabHistory() {
    chrome.storage.local.get(["tabHistory"], function (result) {
      allTabs = result.tabHistory || [];
      filterAndDisplayTabs();
      updateStats(allTabs.length, allTabs.length);
    });
  }

  // 筛选并显示标签页
  function filterAndDisplayTabs() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (searchTerm) {
      filteredTabs = allTabs.filter(
        (tab) =>
          tab.title.toLowerCase().includes(searchTerm) ||
          tab.url.toLowerCase().includes(searchTerm)
      );
    } else {
      filteredTabs = allTabs;
    }

    // 按时间倒序排列
    filteredTabs.sort((a, b) => b.timestamp - a.timestamp);

    updateVirtualList();
    updateStats(filteredTabs.length, allTabs.length);
  }

  // 更新虚拟列表
  function updateVirtualList() {
    if (filteredTabs.length === 0) {
      const searchTerm = searchInput.value.toLowerCase().trim();
      if (searchTerm) {
        tabList.innerHTML = `
          <div class="empty-state">
            <p>未找到匹配的标签页</p>
            <p>尝试使用其他关键词搜索</p>
          </div>
        `;
      } else {
        tabList.innerHTML = `
          <div class="empty-state">
            <p>暂无历史记录</p>
            <p>开始浏览网页后，这里会显示访问过的标签页</p>
          </div>
        `;
      }
      return;
    }

    // 计算可见范围
    const startIndex = Math.floor(scrollTop / itemHeight);
    const endIndex = Math.min(startIndex + visibleCount, filteredTabs.length);

    // 创建虚拟列表容器
    const totalHeight = filteredTabs.length * itemHeight;
    const offsetY = startIndex * itemHeight;

    tabList.innerHTML = `
      <div class="virtual-list-container" style="height: ${totalHeight}px; position: relative;">
        <div class="virtual-list-content" style="transform: translateY(${offsetY}px);">
          ${filteredTabs
            .slice(startIndex, endIndex)
            .map(
              (tab, index) => `
            <div class="tab-item" data-url="${tab.url}" data-index="${index}">
              <img class="tab-favicon" src="${
                tab.favicon ||
                "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2IiBmaWxsPSIjNmM3NTdkIi8+Cjwvc3ZnPgo="
              }" alt="favicon">
              <div class="tab-content">
                <div class="tab-title">${escapeHtml(tab.title)}</div>
                <div class="tab-url">${escapeHtml(tab.url)}</div>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    // 添加点击事件
    tabList.querySelectorAll(".tab-item").forEach((item) => {
      item.addEventListener("click", function () {
        const url = this.getAttribute("data-url");
        const index = parseInt(this.getAttribute("data-index"));

        // 从历史记录中移除该标签页
        const actualIndex = startIndex + index;
        if (actualIndex >= 0 && actualIndex < filteredTabs.length) {
          const removedTab = filteredTabs[actualIndex];

          // 从allTabs中找到并移除对应的标签页
          const allTabsIndex = allTabs.findIndex(
            (tab) => tab.url === removedTab.url
          );
          if (allTabsIndex !== -1) {
            allTabs.splice(allTabsIndex, 1);

            // 重新筛选和更新显示
            filterAndDisplayTabs();

            // 保存更新后的数据
            chrome.storage.local.set({ tabHistory: allTabs }, function () {
              console.log("标签页已从历史记录中移除");
              
              // 通知background.js更新badge
              chrome.runtime.sendMessage({
                action: 'updateBadge',
                count: allTabs.length
              });
            });
          }
        }

        // 打开新标签页
        chrome.tabs.create({ url: url });
        window.close(); // 关闭弹出窗口
      });
    });
  }

  // 滚动事件处理
  function handleScroll() {
    scrollTop = tabList.scrollTop;
    updateVirtualList();
  }

  // 添加滚动监听
  tabList.addEventListener("scroll", handleScroll);

  // 更新统计信息
  function updateStats(filteredCount, totalCount) {
    tabCount.textContent = `${filteredCount} / ${totalCount}`;
  }

  // HTML转义函数
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // 刷新按钮事件
  refreshBtn.addEventListener("click", function () {
    loadTabHistory();
  });

  // 清空历史按钮事件
  clearBtn.addEventListener("click", function () {
    if (confirm("确定要清空所有历史记录吗？")) {
      chrome.storage.local.remove(["tabHistory"], function () {
        loadTabHistory();
        
        // 通知background.js更新badge
        chrome.runtime.sendMessage({
          action: 'updateBadge',
          count: 0
        });
      });
    }
  });

  // 搜索输入框事件
  searchInput.addEventListener("input", filterAndDisplayTabs);

  // 主题切换
  function setTheme(theme) {
    if (theme === "dark") {
      body.classList.add("dark");
      body.classList.remove("light");
      themeToggleBtn.textContent = "🌙";
    } else {
      body.classList.add("light");
      body.classList.remove("dark");
      themeToggleBtn.textContent = "☀️";
    }
    chrome.storage.local.set({ tabHistoryTheme: theme });
  }

  themeToggleBtn.addEventListener("click", function () {
    const isDark = body.classList.contains("dark");
    setTheme(isDark ? "light" : "dark");
  });

  // 初始化主题
  chrome.storage.local.get(["tabHistoryTheme"], function (result) {
    setTheme(result.tabHistoryTheme === "light" ? "light" : "dark");
  });

  // 初始加载
  loadTabHistory();
});
