// Internationalization support for Registry Management UI

const translations = {
    'en-US': {
        'page.title': '🐳 Distribution Registry Management',
        'page.subtitle': 'Manage your Docker Registry repositories, tags, and manifests',
        'nav.overview': 'Overview',
        'nav.repositories': 'Repositories',
        'nav.tags': 'Tags',
        'nav.cleanup': 'Cleanup',
        'status.checking': 'Checking...',
        'status.online': 'Registry Online',
        'status.offline': 'Registry Error',
        'stats.repositories': 'Repositories',
        'stats.totalTags': 'Total Tags',
        'stats.storageUsed': 'Storage Used',
        'stats.lastPush': 'Last Push',
        'overview.registryStats': 'Registry Statistics',
        'overview.recentActivity': 'Recent Activity',
        'overview.noActivity': 'No recent activity',
        'overview.loadingActivity': 'Loading recent activity...',
        'overview.systemInfo': 'System Information',
        'system.version': 'Version',
        'system.goVersion': 'Go Version',
        'system.platform': 'Platform',
        'system.uptime': 'Uptime',
        'repositories.title': 'Repositories',
        'repositories.search': 'Search repositories...',
        'repositories.loading': 'Loading repositories...',
        'repositories.notFound': 'No repositories found',
        'repositories.tags': 'tags',
        'repositories.lastUpdated': 'Last updated',
        'repositories.recently': 'Recently',
        'repositories.moreTags': 'more',
        'repositories.copyUrl': 'Copy Repository URL',
        'repositories.viewTags': 'View Tags',
        'repositories.urlCopied': 'Repository URL copied to clipboard',
        'repositories.copyFailed': 'Failed to copy URL',
        'repositories.sortByName': 'Sort by Name',
        'repositories.sortBySize': 'Sort by Size', 
        'repositories.sortByTags': 'Sort by Tags',
        'repositories.sortByDate': 'Sort by Date',
        'repositories.total': 'Total',
        'repositories.totalSize': 'Total Size',
        'repositories.showing': 'Showing',
        'common.previous': 'Previous',
        'common.next': 'Next',
        'tags.title': 'Tags',
        'tags.selectRepo': 'Select a repository to view tags',
        'tags.selectRepoPlaceholder': 'Select a repository...',
        'tags.loading': 'Loading tags...',
        'tags.notFound': 'No tags found for this repository',
        'tags.viewManifest': 'View Manifest',
        'tags.delete': 'Delete',
        'tags.size': 'Size',
        'tags.created': 'Created',
        'tags.digest': 'Digest',
        'tags.confirmDelete': 'Are you sure you want to delete tag "{tag}" from repository "{repo}"?',
        'tags.deleteSuccess': 'Tag deleted successfully',
        'tags.deleteFailed': 'Failed to delete tag',
        'tags.manifestFailed': 'Failed to load manifest',
        'tags.copyPull': 'Copy Pull',
        'tags.copy': 'Copy',
        'tags.copyDockerCommand': 'Copy Docker Pull Command',
        'tags.copyReference': 'Copy Image Reference',
        'tags.dockerCommandCopied': 'Docker pull command copied to clipboard',
        'tags.referenceCopied': 'Image reference copied to clipboard',
        'tags.copyFailed': 'Failed to copy to clipboard',
        'cleanup.title': 'Cleanup Tools',
        'cleanup.subtitle': 'Remove unused images and free up storage space',
        'cleanup.stats.title': '📊 Storage Statistics',
        'cleanup.stats.totalSize': 'Total Storage',
        'cleanup.stats.untaggedSize': 'Untagged Size',
        'cleanup.stats.unusedLayers': 'Unused Layers',
        'cleanup.stats.lastCleanup': 'Last Cleanup',
        'cleanup.gc.title': '♻️ Garbage Collection',
        'cleanup.gc.description': 'Comprehensive cleanup using mark-and-sweep algorithm',
        'cleanup.gc.removeUntagged': 'Remove untagged manifests',
        'cleanup.gc.dryRun': 'Dry run (preview only)',
        'cleanup.gc.button': 'Run Garbage Collection',
        'cleanup.gc.confirm': 'This will run garbage collection. Continue?',
        'cleanup.untagged.title': '🗑️ Delete Untagged Manifests',
        'cleanup.untagged.description': 'Remove manifests that are not referenced by any tags',
        'cleanup.untagged.button': 'Start Cleanup',
        'cleanup.untagged.confirm': 'This will delete all untagged manifests. Continue?',
        'cleanup.old.title': '📅 Delete Old Images',
        'cleanup.old.description': 'Remove images older than specified days',
        'cleanup.old.days': 'days',
        'cleanup.old.button': 'Start Cleanup',
        'cleanup.old.invalidDays': 'Please enter a valid number of days',
        'cleanup.old.confirm': 'This will delete all images older than {days} days. Continue?',
        'cleanup.repo.title': '📦 Delete Repository',
        'cleanup.repo.description': 'Completely remove a specific repository and all its data',
        'cleanup.repo.selectRepo': 'Select repository...',
        'cleanup.repo.button': 'Delete Repository',
        'cleanup.repo.confirm': 'This will permanently delete the repository "{repo}" and all its data. Continue?',
        'cleanup.logs.title': '📝 Cleanup History',
        'cleanup.logs.description': 'View recent cleanup operations and their results',
        'cleanup.logs.button': 'View History',
        'cleanup.logs.loading': 'Loading cleanup history...',
        'cleanup.progress.title': 'Cleanup in Progress',
        'cleanup.results.title': 'Cleanup Results',
        'cleanup.completed': 'Cleanup completed. Deleted {count} items.',
        'cleanup.failed': 'Cleanup failed',
        'overview.buildInfo': '🏗️ Build Information',
        'build.time': 'Build Time',
        'build.user': 'Built By',
        'build.host': 'Build Host', 
        'build.revision': 'Revision',
        'build.environment': 'Environment',
        'build.dockerImage': 'Docker Image',
        'common.loading': 'Loading...',
        'common.error': 'Error',
        'common.success': 'Success',
        'common.confirm': 'Confirm',
        'common.cancel': 'Cancel',
        'common.na': 'N/A',
        'repositories.deleteConfirm': 'Are you sure you want to delete the repository "{repo}" and all its tags and manifests? This action cannot be undone.',
        'repositories.deleteSuccess': 'Repository "{repo}" deleted successfully. {tags} tags and {manifests} manifests removed.',
        'repositories.deleteFailed': 'Failed to delete repository'
    },
    'zh-CN': {
        'page.title': '🐳 Distribution Registry 管理',
        'page.subtitle': '管理您的 Docker Registry 仓库、标签和清单',
        'nav.overview': '概览',
        'nav.repositories': '仓库',
        'nav.tags': '标签',
        'nav.cleanup': '清理',
        'status.checking': '检查中...',
        'status.online': '服务在线',
        'status.offline': '服务离线',
        'stats.repositories': '仓库数',
        'stats.totalTags': '标签总数',
        'stats.storageUsed': '存储使用',
        'stats.lastPush': '最后推送',
        'overview.registryStats': 'Registry 统计',
        'overview.recentActivity': '最近活动',
        'overview.noActivity': '暂无活动记录',
        'overview.loadingActivity': '加载最近活动...',
        'overview.systemInfo': '系统信息',
        'system.version': '版本',
        'system.goVersion': 'Go版本',
        'system.platform': '平台',
        'system.uptime': '运行时间',
        'repositories.title': '仓库管理',
        'repositories.search': '搜索仓库...',
        'repositories.loading': '加载仓库中...',
        'repositories.notFound': '未找到仓库',
        'repositories.tags': '个标签',
        'repositories.lastUpdated': '最后更新',
        'repositories.recently': '最近',
        'repositories.moreTags': '更多',
        'repositories.copyUrl': '复制仓库URL',
        'repositories.viewTags': '查看标签',
        'repositories.urlCopied': '仓库URL已复制到剪贴板',
        'repositories.copyFailed': '复制URL失败',
        'repositories.sortByName': '按名称排序',
        'repositories.sortBySize': '按大小排序',
        'repositories.sortByTags': '按标签数排序', 
        'repositories.sortByDate': '按日期排序',
        'repositories.total': '总计',
        'repositories.totalSize': '总大小',
        'repositories.showing': '显示',
        'common.previous': '上一页',
        'common.next': '下一页',
        'tags.title': '标签管理',
        'tags.selectRepo': '选择一个仓库查看标签',
        'tags.selectRepoPlaceholder': '选择一个仓库...',
        'tags.loading': '加载标签中...',
        'tags.notFound': '此仓库未找到标签',
        'tags.viewManifest': '查看清单',
        'tags.delete': '删除',
        'tags.size': '大小',
        'tags.created': '创建时间',
        'tags.digest': '摘要',
        'tags.confirmDelete': '确定要删除仓库 "{repo}" 中的标签 "{tag}" 吗？',
        'tags.deleteSuccess': '标签删除成功',
        'tags.deleteFailed': '删除标签失败',
        'tags.manifestFailed': '加载清单失败',
        'tags.copyPull': '复制拉取',
        'tags.copy': '复制',
        'tags.copyDockerCommand': '复制Docker拉取命令',
        'tags.copyReference': '复制镜像引用',
        'tags.dockerCommandCopied': 'Docker拉取命令已复制到剪贴板',
        'tags.referenceCopied': '镜像引用已复制到剪贴板',
        'tags.copyFailed': '复制到剪贴板失败',
        'cleanup.title': '清理工具',
        'cleanup.subtitle': '移除未使用的镜像并释放存储空间',
        'cleanup.stats.title': '📊 存储统计',
        'cleanup.stats.totalSize': '总存储大小',
        'cleanup.stats.untaggedSize': '未标记大小',
        'cleanup.stats.unusedLayers': '未使用层数',
        'cleanup.stats.lastCleanup': '上次清理',
        'cleanup.gc.title': '♻️ 垃圾收集',
        'cleanup.gc.description': '使用标记清理算法的全面清理',
        'cleanup.gc.removeUntagged': '移除未标记清单',
        'cleanup.gc.dryRun': '试运行（仅预览）',
        'cleanup.gc.button': '运行垃圾收集',
        'cleanup.gc.confirm': '这将运行垃圾收集，继续吗？',
        'cleanup.untagged.title': '🗑️ 删除未标记清单',
        'cleanup.untagged.description': '移除没有被任何标签引用的清单',
        'cleanup.untagged.button': '开始清理',
        'cleanup.untagged.confirm': '这将删除所有未标记的清单，继续吗？',
        'cleanup.old.title': '📅 删除旧镜像',
        'cleanup.old.description': '移除超过指定天数的镜像',
        'cleanup.old.days': '天',
        'cleanup.old.button': '开始清理',
        'cleanup.old.invalidDays': '请输入有效的天数',
        'cleanup.old.confirm': '这将删除所有超过 {days} 天的镜像，继续吗？',
        'cleanup.repo.title': '📦 删除仓库',
        'cleanup.repo.description': '完全移除指定仓库及其所有数据',
        'cleanup.repo.selectRepo': '选择仓库...',
        'cleanup.repo.button': '删除仓库',
        'cleanup.repo.confirm': '这将永久删除仓库 "{repo}" 及其所有数据，继续吗？',
        'cleanup.logs.title': '📝 清理历史',
        'cleanup.logs.description': '查看最近的清理操作及其结果',
        'cleanup.logs.button': '查看历史',
        'cleanup.logs.loading': '正在加载清理历史...',
        'cleanup.progress.title': '清理进行中',
        'cleanup.results.title': '清理结果',
        'cleanup.completed': '清理完成，删除了 {count} 个项目。',
        'cleanup.failed': '清理失败',
        'overview.buildInfo': '🏗️ 构建信息',
        'build.time': '构建时间',
        'build.user': '构建用户',
        'build.host': '构建主机',
        'build.revision': '版本修订',
        'build.environment': '运行环境',
        'build.dockerImage': 'Docker镜像',
        'common.loading': '加载中...',
        'common.error': '错误',
        'common.success': '成功',
        'common.confirm': '确认',
        'common.cancel': '取消',
        'common.na': '不可用',
        'repositories.deleteConfirm': '确定要删除仓库 "{repo}" 及其所有标签和清单吗？此操作不可撤销。',
        'repositories.deleteSuccess': '仓库 "{repo}" 删除成功。已删除 {tags} 个标签和 {manifests} 个清单。',
        'repositories.deleteFailed': '删除仓库失败'
    }
};

// Current language
let currentLanguage = localStorage.getItem('registry-ui-language') || 'en-US';

// Get translation for a key
function t(key, params = {}) {
    let text = translations[currentLanguage]?.[key] || translations['en-US']?.[key] || key;
    
    // Replace parameters in the text
    for (const [param, value] of Object.entries(params)) {
        text = text.replace(`{${param}}`, value);
    }
    
    return text;
}

// Switch language
function switchLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('registry-ui-language', lang);
    updateUI();
}

// Update all UI text with current language
function updateUI() {
    // Update elements with data-i18n attribute
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        const text = t(key);
        
        if (element.tagName === 'INPUT' && element.type === 'text') {
            element.placeholder = text;
        } else {
            element.textContent = text;
        }
    });
    
    // Update language selector
    const languageSelector = document.getElementById('language-selector');
    if (languageSelector) {
        languageSelector.value = currentLanguage;
    }
    
    // Update dynamic content if needed
    updateDynamicContent();
}

// Update dynamic content that might have been loaded after initial page load
function updateDynamicContent() {
    // Update status text if it exists
    const statusText = document.getElementById('status-text');
    if (statusText) {
        if (statusText.textContent.includes('Online') || statusText.textContent.includes('在线')) {
            statusText.textContent = t('status.online');
        } else if (statusText.textContent.includes('Error') || statusText.textContent.includes('错误')) {
            statusText.textContent = t('status.offline');
        }
    }
    
    // Update loading states
    document.querySelectorAll('.loading').forEach(element => {
        if (element.textContent.includes('Loading') || element.textContent.includes('加载')) {
            element.textContent = t('common.loading');
        }
    });
    
    // Update placeholder states
    document.querySelectorAll('.placeholder').forEach(element => {
        const text = element.textContent;
        if (text.includes('No repositories') || text.includes('未找到仓库')) {
            element.textContent = t('repositories.notFound');
        } else if (text.includes('No recent activity') || text.includes('暂无活动')) {
            element.textContent = t('overview.noActivity');
        } else if (text.includes('Select a repository') || text.includes('选择一个仓库')) {
            element.textContent = t('tags.selectRepo');
        }
    });
}

// Initialize i18n when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Set initial language selector value
    const languageSelector = document.getElementById('language-selector');
    if (languageSelector) {
        languageSelector.value = currentLanguage;
    }
    
    // Update UI with current language
    updateUI();
});