// 测试数据生成器
// 在Chrome扩展的开发者工具控制台中运行

const websites = [
    'google.com', 'youtube.com', 'github.com', 'stackoverflow.com', 
    'reddit.com', 'wikipedia.org', 'amazon.com', 'netflix.com',
    'twitter.com', 'linkedin.com', 'baidu.com', 'taobao.com'
];

const pageTypes = ['home', 'search', 'product', 'article', 'video', 'profile'];

function generateTestData(count = 10000) {
    console.log(`开始生成 ${count} 条测试数据...`);
    
    // 获取现有数据
    chrome.storage.local.get(['tabHistory'], function(result) {
        let existingData = result.tabHistory || [];
        const newData = [];
        
        const startTime = Date.now() - (365 * 24 * 60 * 60 * 1000); // 一年前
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
            
            // 每1000条显示一次进度
            if ((i + 1) % 1000 === 0) {
                console.log(`已生成 ${i + 1} 条数据...`);
            }
        }
        
        // 合并数据
        const allData = existingData.concat(newData);
        
        // 保存数据
        chrome.storage.local.set({ tabHistory: allData }, function() {
            console.log(`✅ 成功生成 ${count} 条测试数据！`);
            console.log(`📊 总数据量: ${allData.length} 条`);
            console.log(`⏱️ 数据时间范围: ${new Date(Math.min(...newData.map(d => d.timestamp))).toLocaleDateString()} - ${new Date(Math.max(...newData.map(d => d.timestamp))).toLocaleDateString()}`);
        });
    });
}

// 清空所有数据
function clearAllData() {
    chrome.storage.local.remove(['tabHistory'], function() {
        console.log('✅ 所有数据已清空');
    });
}

// 检查当前数据量
function checkDataCount() {
    chrome.storage.local.get(['tabHistory'], function(result) {
        const data = result.tabHistory || [];
        console.log(`📊 当前数据量: ${data.length} 条记录`);
        
        if (data.length > 0) {
            const oldest = new Date(Math.min(...data.map(d => d.timestamp)));
            const newest = new Date(Math.max(...data.map(d => d.timestamp)));
            console.log(`📅 数据时间范围: ${oldest.toLocaleDateString()} - ${newest.toLocaleDateString()}`);
        }
    });
}

// 使用示例:
// 生成1万条测试数据
// generateTestData(10000);

// 生成5万条测试数据
// generateTestData(50000);

// 检查当前数据量
// checkDataCount();

// 清空所有数据
// clearAllData();

console.log('🚀 测试数据生成器已加载！');
console.log('📝 使用方法:');
console.log('  generateTestData(10000) - 生成1万条测试数据');
console.log('  checkDataCount() - 检查当前数据量');
console.log('  clearAllData() - 清空所有数据'); 