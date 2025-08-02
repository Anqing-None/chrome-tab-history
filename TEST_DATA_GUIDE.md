# 测试数据生成指南

## 方法一：使用开发者工具控制台

1. **打开扩展弹窗**
   - 点击Chrome扩展图标打开弹窗

2. **打开开发者工具**
   - 右键点击弹窗 → 选择"检查"
   - 或者按 F12 打开开发者工具

3. **切换到Console标签页**

4. **运行测试数据生成脚本**
   ```javascript
   // 复制以下代码到控制台并运行
   
   const websites = [
       'google.com', 'youtube.com', 'github.com', 'stackoverflow.com', 
       'reddit.com', 'wikipedia.org', 'amazon.com', 'netflix.com',
       'twitter.com', 'linkedin.com', 'baidu.com', 'taobao.com'
   ];
   
   const pageTypes = ['home', 'search', 'product', 'article', 'video', 'profile'];
   
   function generateTestData(count = 10000) {
       console.log(`开始生成 ${count} 条测试数据...`);
       
       chrome.storage.local.get(['tabHistory'], function(result) {
           let existingData = result.tabHistory || [];
           const newData = [];
           
           const startTime = Date.now() - (365 * 24 * 60 * 60 * 1000);
           const endTime = Date.now();
           
           for (let i = 0; i < count; i++) {
               const website = websites[Math.floor(Math.random() * websites.length)];
               const pageType = pageTypes[Math.floor(Math.random() * pageTypes.length)];
               const randomId = Math.floor(Math.random() * 10000);
               
               const url = `https://www.${website}/${pageType}/${randomId}`;
               const title = `${website} - ${pageType} ${randomId}`;
               const timestamp = startTime + Math.random() * (endTime - startTime);
               
               newData.push({
                   id: Date.now() + Math.random(),
                   title: title,
                   url: url,
                   favicon: null,
                   timestamp: timestamp
               });
               
               if ((i + 1) % 1000 === 0) {
                   console.log(`已生成 ${i + 1} 条数据...`);
               }
           }
           
           const allData = existingData.concat(newData);
           
           chrome.storage.local.set({ tabHistory: allData }, function() {
               console.log(`✅ 成功生成 ${count} 条测试数据！`);
               console.log(`📊 总数据量: ${allData.length} 条`);
           });
       });
   }
   
   // 生成1万条测试数据
   generateTestData(10000);
   ```

## 方法二：使用test-data-generator.js文件

1. **打开扩展弹窗的开发者工具**

2. **在Sources标签页中找到test-data-generator.js**

3. **复制文件内容到控制台并运行**

## 常用命令

```javascript
// 生成1万条测试数据
generateTestData(10000);

// 生成5万条测试数据
generateTestData(50000);

// 检查当前数据量
checkDataCount();

// 清空所有数据
clearAllData();
```

## 测试建议

1. **从小数据量开始测试**
   - 先生成1000条数据测试基本功能
   - 确认虚拟列表正常工作

2. **逐步增加数据量**
   - 1万条：测试虚拟列表性能
   - 5万条：测试大量数据滚动
   - 10万条：测试极限性能

3. **测试不同场景**
   - 搜索功能：在大量数据中搜索
   - 滚动性能：快速滚动查看流畅度
   - 内存使用：观察浏览器内存占用

## 性能预期

- **1万条数据**：应该非常流畅
- **5万条数据**：滚动应该仍然流畅
- **10万条数据**：可能会有轻微延迟，但应该可用

## 注意事项

- 生成大量数据可能需要几秒钟时间
- 数据会保存在Chrome的本地存储中
- 如果浏览器存储空间不足，可能会失败
- 建议在测试完成后清空数据 