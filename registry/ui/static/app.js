// Global state
let currentTab = 'overview';
let repositories = [];
let currentRepository = '';
let currentPage = 1;
let pageSize = 10;
let sortBy = 'name';
let sortDesc = false;
let currentView = 'grid';
let searchQuery = '';

// Hash navigation state
let hashParams = {};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeUI();
    initializeHashNavigation();
    checkRegistryStatus();
    
    // Load initial content based on hash
    const hash = parseHash();
    if (hash.tab) {
        switchTab(hash.tab, hash.params);
    } else {
        loadOverviewData();
    }
});

// Initialize UI components
function initializeUI() {
    // Tab switching
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchTab(tab);
        });
    });

    // Search functionality
    const searchInput = document.getElementById('repo-search');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(searchRepositories, 300));
    }
}

// Tab switching
function switchTab(tab, params = {}) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

    // Update content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tab}-tab`).classList.add('active');

    currentTab = tab;
    hashParams = params;

    // Update URL hash
    updateHash(tab, params);

    // Load tab-specific data
    switch(tab) {
        case 'overview':
            loadOverviewData();
            break;
        case 'repositories':
            initializeAdvancedControls();
            if (params.search) {
                searchQuery = params.search;
                document.getElementById('repo-search').value = searchQuery;
            }
            if (params.page) {
                currentPage = parseInt(params.page) || 1;
            }
            if (params.sort) {
                sortBy = params.sort;
                document.getElementById('sort-by').value = sortBy;
            }
            if (params.desc === 'true') {
                sortDesc = true;
                document.getElementById('sort-order').textContent = '⬇️';
            }
            loadRepositories();
            break;
        case 'tags':
            if (params.repo) {
                loadRepositoriesForSelector().then(() => {
                    document.getElementById('repo-selector').value = params.repo;
                    currentRepository = params.repo;
                    loadTags();
                });
            } else {
                loadRepositoriesForSelector();
            }
            break;
        case 'cleanup':
            loadCleanupStats();
            loadRepositoriesForCleanup();
            break;
    }
}

// Check registry status and load system info
async function checkRegistryStatus() {
    try {
        const response = await fetch('/api/v1/status');
        const data = await response.json();
        
        const statusElement = document.getElementById('registry-status');
        const statusText = document.getElementById('status-text');
        const statusDot = statusElement.querySelector('.status-dot');
        
        if (data.status === 'healthy') {
            statusText.textContent = t('status.online');
            statusDot.classList.remove('error');
        } else {
            statusText.textContent = t('status.offline');
            statusDot.classList.add('error');
        }

        // Update system information and start uptime counter
        console.log('Updating system info with data:', data);
        
        // Store start time for uptime calculation
        if (data.startTime) {
            window.registryStartTime = new Date(data.startTime);
            updateUptimeDisplay(); // Update immediately
            // Update uptime every second
            if (window.uptimeInterval) clearInterval(window.uptimeInterval);
            window.uptimeInterval = setInterval(updateUptimeDisplay, 1000);
        }
        const versionElement = document.getElementById('system-version');
        const goVersionElement = document.getElementById('go-version');
        const platformElement = document.getElementById('system-platform');
        const uptimeElement = document.getElementById('system-uptime');
        
        // Update basic system info
        if (versionElement) versionElement.textContent = data.version || 'N/A';
        if (goVersionElement) goVersionElement.textContent = data.goVersion || 'N/A';
        if (platformElement) platformElement.textContent = data.platform || 'N/A';
        
        // Update build information if available
        if (data.buildInfo) {
            updateBuildInfo(data.buildInfo);
        }
        
        // Display uptime from API response
        if (data.uptime !== undefined && uptimeElement) {
            const uptime = formatUptimeFromSeconds(data.uptime);
            uptimeElement.textContent = uptime;
        }
        
    } catch (error) {
        console.error('Failed to check registry status:', error);
        const statusText = document.getElementById('status-text');
        const statusDot = document.querySelector('.status-dot');
        statusText.textContent = t('status.offline');
        statusDot.classList.add('error');
    }
}

// Update build information display
function updateBuildInfo(buildInfo) {
    // Update build time
    const buildTimeElement = document.getElementById('build-time');
    if (buildTimeElement && buildInfo.buildTime) {
        const buildDate = new Date(buildInfo.buildTime);
        buildTimeElement.textContent = buildDate.toLocaleString();
    }
    
    // Update build user
    const buildUserElement = document.getElementById('build-user');
    if (buildUserElement && buildInfo.buildUser) {
        buildUserElement.textContent = buildInfo.buildUser;
    }
    
    // Update build host
    const buildHostElement = document.getElementById('build-host');
    if (buildHostElement && buildInfo.buildHost) {
        buildHostElement.textContent = buildInfo.buildHost;
    }
    
    // Update revision
    const revisionElement = document.getElementById('build-revision');
    if (revisionElement && buildInfo.revision) {
        revisionElement.textContent = buildInfo.revision.substring(0, 8) + '...';
        revisionElement.title = buildInfo.revision;
    }
    
    // Update environment
    const environmentElement = document.getElementById('build-environment');
    if (environmentElement && buildInfo.environment) {
        environmentElement.textContent = buildInfo.environment;
    }
    
    // Update Docker image info
    const dockerImageElement = document.getElementById('docker-image');
    const dockerInfoElement = document.getElementById('docker-info');
    if (dockerImageElement && dockerInfoElement && buildInfo.dockerImage) {
        dockerImageElement.textContent = buildInfo.dockerImage;
        dockerInfoElement.style.display = 'flex';
    } else if (dockerInfoElement) {
        dockerInfoElement.style.display = 'none';
    }
    
    // Show/hide build info section
    const buildInfoSection = document.getElementById('build-info-section');
    if (buildInfoSection) {
        const hasAnyBuildInfo = buildInfo.buildTime || buildInfo.buildUser || 
                                buildInfo.buildHost || buildInfo.revision || 
                                buildInfo.dockerImage;
        buildInfoSection.style.display = hasAnyBuildInfo ? 'block' : 'none';
    }
}

// Load overview data
async function loadOverviewData() {
    try {
        const [catalogResponse, statsResponse] = await Promise.all([
            fetch('/api/v1/catalog'),
            fetch('/api/v1/stats')
        ]);

        const catalog = await catalogResponse.json();
        const stats = await statsResponse.json();

        // Update stats cards
        document.getElementById('repo-count').textContent = catalog.repositories ? catalog.repositories.length : 0;
        document.getElementById('tag-count').textContent = stats.totalTags || 0;
        document.getElementById('storage-size').textContent = formatBytes(stats.storageSize || 0);
        document.getElementById('last-push').textContent = stats.lastPush ? formatDate(stats.lastPush) : t('common.na');

        // Load recent activity
        loadRecentActivity();
    } catch (error) {
        console.error('Failed to load overview data:', error);
    }
}

// Load recent activity
async function loadRecentActivity() {
    try {
        const response = await fetch('/api/v1/activity');
        const activities = await response.json();
        
        const activityList = document.getElementById('activity-list');
        
        if (activities.length === 0) {
            activityList.innerHTML = `<div class="placeholder">${t('overview.noActivity')}</div>`;
            return;
        }

        activityList.innerHTML = activities.map(activity => `
            <div class="activity-item">
                <strong>${activity.repository}:${activity.tag}</strong>
                <div class="activity-details">
                    ${activity.action} • ${formatDate(activity.timestamp)}
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Failed to load recent activity:', error);
        document.getElementById('activity-list').innerHTML = `<div class="placeholder">${t('common.error')}</div>`;
    }
}

// Load repositories using advanced search
async function loadRepositories() {
    const repositoriesList = document.getElementById('repositories-list');
    repositoriesList.innerHTML = '<div class="loading">Loading repositories...</div>';
    
    try {
        const searchRequest = {
            query: searchQuery,
            sortBy: sortBy,
            sortDesc: sortDesc,
            limit: pageSize,
            offset: (currentPage - 1) * pageSize
        };

        const response = await fetch('/api/v1/repositories/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(searchRequest)
        });

        const data = await response.json();
        repositories = data.repositories || [];

        if (repositories.length === 0) {
            repositoriesList.innerHTML = `<div class="placeholder">${t('repositories.notFound')}</div>`;
            updateStats(0, 0, 0);
            return;
        }

        renderRepositories(repositories);
        updateStats(data.total, data.repositories.length, calculateTotalSize(repositories));
        updatePagination(data.total, data.limit, data.offset);
        
    } catch (error) {
        console.error('Failed to load repositories:', error);
        
        // Fallback to simple catalog API
        try {
            const fallbackResponse = await fetch('/api/v1/catalog');
            const fallbackData = await fallbackResponse.json();
            const simpleRepos = (fallbackData.repositories || []).map(name => ({
                name: name,
                tags: [],
                tagCount: 0,
                totalSize: 0
            }));
            
            repositories = simpleRepos;
            renderRepositories(simpleRepos);
            updateStats(simpleRepos.length, simpleRepos.length, 0);
        } catch (fallbackError) {
            repositoriesList.innerHTML = `<div class="placeholder">${t('common.error')}</div>`;
        }
    }
}

// Render repositories
function renderRepositories(repos) {
    const repositoriesList = document.getElementById('repositories-list');
    
    repositoriesList.innerHTML = repos.map(repo => `
        <div class="repo-card" onclick="openRepositoryDetails('${repo.name}')">
            <div class="repo-header">
                <div class="repo-name">${repo.name}</div>
                <div class="repo-actions">
                    <button class="btn-icon" onclick="event.stopPropagation(); copyRepositoryUrl('${repo.name}')" title="${t('repositories.copyUrl')}">📋</button>
                    <button class="btn-icon" onclick="event.stopPropagation(); viewRepositoryTags('${repo.name}')" title="${t('repositories.viewTags')}">🏷️</button>
                    <button class="btn-icon delete-btn" onclick="event.stopPropagation(); deleteRepository('${repo.name}')" title="Delete Repository">🗑️</button>
                </div>
            </div>
            <div class="repo-info">
                <span class="repo-stat">
                    <span class="stat-icon">🏷️</span>
                    ${repo.tagCount} ${t('repositories.tags')}
                </span>
                <span class="repo-stat">
                    <span class="stat-icon">📊</span>
                    ${formatBytes(repo.totalSize || 0)}
                </span>
            </div>
            <div class="repo-tags">
                ${repo.tags && repo.tags.length > 0 ? repo.tags.slice(0, 5).map(tag => {
                    const tagName = typeof tag === 'string' ? tag : tag.name;
                    return `<span class="tag-badge" onclick="event.stopPropagation(); viewTag('${repo.name}', '${tagName}')">${tagName}</span>`;
                }).join('') : ''}
                ${repo.tags && repo.tags.length > 5 ? `<span class="tag-badge more">+${repo.tags.length - 5} ${t('repositories.moreTags')}</span>` : ''}
            </div>
        </div>
    `).join('');
}

// Search repositories
function searchRepositories() {
    const query = document.getElementById('repo-search').value.toLowerCase();
    if (!repositories.length) return;

    // Filter based on the current loaded repositories data, not just names
    const filteredRepos = repositories.filter(repo => {
        const repoName = typeof repo === 'string' ? repo : repo.name;
        return repoName.toLowerCase().includes(query);
    });

    renderRepositories(filteredRepos);
}

// Load repositories for selector
async function loadRepositoriesForSelector() {
    try {
        const response = await fetch('/api/v1/catalog');
        const data = await response.json();
        const repos = data.repositories || [];

        const selector = document.getElementById('repo-selector');
        selector.innerHTML = '<option value="">Select a repository...</option>' +
            repos.map(repo => `<option value="${repo}">${repo}</option>`).join('');
    } catch (error) {
        console.error('Failed to load repositories for selector:', error);
    }
}

// Load tags for selected repository
async function loadTags() {
    const repoSelector = document.getElementById('repo-selector');
    const selectedRepo = repoSelector.value;
    const tagsList = document.getElementById('tags-list');
    
    if (!selectedRepo) {
        tagsList.innerHTML = '<div class="placeholder">Select a repository to view tags</div>';
        return Promise.resolve();
    }

    tagsList.innerHTML = '<div class="loading">Loading tags...</div>';
    currentRepository = selectedRepo;

    try {
        const response = await fetch(`/api/v1/repository/${selectedRepo}/tags`);
        const data = await response.json();
        const tags = data.tags || [];

        if (tags.length === 0) {
            tagsList.innerHTML = `<div class="placeholder">${t('tags.notFound')}</div>`;
            return Promise.resolve();
        }

        // Get detailed info for each tag
        const tagDetails = await Promise.all(
            tags.map(async (tag) => {
                try {
                    const manifestResponse = await fetch(`/api/v1/repository/${selectedRepo}/manifests/${tag}`);
                    const manifest = await manifestResponse.json();
                    return {
                        name: tag,
                        digest: manifest.digest || 'N/A',
                        size: manifest.size || 0,
                        created: manifest.created || new Date().toISOString()
                    };
                } catch (error) {
                    return {
                        name: tag,
                        digest: 'N/A',
                        size: 0,
                        created: new Date().toISOString()
                    };
                }
            })
        );

        renderTags(tagDetails);
        return Promise.resolve();
    } catch (error) {
        console.error('Failed to load tags:', error);
        tagsList.innerHTML = `<div class="placeholder">${t('common.error')}</div>`;
        return Promise.resolve();
    }
}

// Render tags
function renderTags(tags) {
    const tagsList = document.getElementById('tags-list');
    
    tagsList.innerHTML = tags.map(tag => `
        <div class="tag-item">
            <div class="tag-info">
                <div class="tag-name">${tag.name}</div>
                <div class="tag-details">
                    ${t('tags.size')}: ${formatBytes(tag.size)} • 
                    ${t('tags.created')}: ${formatDate(tag.created)} • 
                    ${t('tags.digest')}: ${tag.digest.substring(0, 12)}...
                </div>
            </div>
            <div class="tag-actions">
                <button class="btn btn-sm btn-secondary" onclick="copyDockerCommand('${currentRepository}', '${tag.name}')" title="${t('tags.copyDockerCommand')}">
                    🐳 ${t('tags.copyPull')}
                </button>
                <button class="btn btn-sm btn-info" onclick="copyImageReference('${currentRepository}', '${tag.name}')" title="${t('tags.copyReference')}">
                    📋 ${t('tags.copy')}
                </button>
                <button class="btn btn-sm btn-primary" onclick="viewManifest('${currentRepository}', '${tag.name}')">
                    ${t('tags.viewManifest')}
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteTag('${currentRepository}', '${tag.name}')">
                    ${t('tags.delete')}
                </button>
            </div>
        </div>
    `).join('');
}

// View manifest
async function viewManifest(repository, tag) {
    try {
        const response = await fetch(`/api/v1/repository/${repository}/manifests/${tag}`);
        const manifest = await response.json();
        
        // Create modal for manifest display
        showManifestModal(repository, tag, manifest);
    } catch (error) {
        console.error('Failed to view manifest:', error);
        showNotification(t('tags.manifestFailed'), 'error');
    }
}

function showManifestModal(repository, tag, manifest) {
    // Create modal HTML
    const modalHtml = `
        <div id="manifest-modal" class="modal-overlay" onclick="closeManifestModal(event)">
            <div class="modal-content manifest-modal" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h3>📋 Manifest: ${repository}:${tag}</h3>
                    <button class="modal-close" onclick="closeManifestModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="manifest-info">
                        <div class="info-item">
                            <span class="info-label">Digest:</span>
                            <span class="info-value monospace">${manifest.digest}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Size:</span>
                            <span class="info-value">${formatBytes(manifest.size)}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Created:</span>
                            <span class="info-value">${formatDate(manifest.created)}</span>
                        </div>
                    </div>
                    <div class="manifest-actions">
                        <button class="btn btn-sm btn-secondary" onclick="copyToClipboard('${manifest.digest}')">
                            📋 Copy Digest
                        </button>
                        <button class="btn btn-sm btn-info" onclick="downloadManifest('${repository}', '${tag}', ${JSON.stringify(manifest).replace(/'/g, "\\'")})">
                            💾 Download JSON
                        </button>
                    </div>
                    <div class="manifest-json">
                        <h4>Manifest JSON:</h4>
                        <pre class="json-viewer"><code>${JSON.stringify(manifest, null, 2)}</code></pre>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Add to document
    document.body.insertAdjacentHTML('beforeend', modalHtml);
    
    // Add escape key handler
    document.addEventListener('keydown', handleManifestModalEscape);
}

function closeManifestModal(event) {
    if (event && event.target !== event.currentTarget) return;
    
    const modal = document.getElementById('manifest-modal');
    if (modal) {
        modal.remove();
        document.removeEventListener('keydown', handleManifestModalEscape);
    }
}

function handleManifestModalEscape(event) {
    if (event.key === 'Escape') {
        closeManifestModal();
    }
}

function downloadManifest(repository, tag, manifest) {
    const dataStr = JSON.stringify(manifest, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${repository}_${tag}_manifest.json`;
    link.click();
    URL.revokeObjectURL(url);
}

// Delete tag
async function deleteTag(repository, tag) {
    if (!confirm(t('tags.confirmDelete', { tag: tag, repo: repository }))) {
        return;
    }

    try {
        const response = await fetch(`/api/v1/repository/${repository}/tags/${tag}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert(t('tags.deleteSuccess'));
            loadTags(); // Reload tags list
        } else {
            throw new Error(`Failed to delete tag: ${response.status}`);
        }
    } catch (error) {
        console.error('Failed to delete tag:', error);
        alert(t('tags.deleteFailed'));
    }
}

// Cleanup functions
async function cleanupUntagged() {
    if (!confirm(t('cleanup.untagged.confirm'))) {
        return;
    }

    try {
        const response = await fetch('/api/v1/cleanup/untagged', {
            method: 'POST'
        });

        const result = await response.json();
        alert(t('cleanup.completed', { count: result.deleted }));
    } catch (error) {
        console.error('Failed to cleanup untagged manifests:', error);
        alert(t('cleanup.failed'));
    }
}

async function cleanupOldImages() {
    const days = document.getElementById('cleanup-days').value;
    if (!days || days < 1) {
        alert(t('cleanup.old.invalidDays'));
        return;
    }

    if (!confirm(t('cleanup.old.confirm', { days: days }))) {
        return;
    }

    try {
        const response = await fetch('/api/v1/cleanup/old', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ days: parseInt(days) })
        });

        const result = await response.json();
        alert(t('cleanup.completed', { count: result.deleted }));
    } catch (error) {
        console.error('Failed to cleanup old images:', error);
        alert(t('cleanup.failed'));
    }
}

// Utility functions
function formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString();
}

function formatUptime(ms) {
    if (ms < 0) return 'N/A';
    
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) {
        return `${days}d ${hours % 24}h`;
    } else if (hours > 0) {
        return `${hours}h ${minutes % 60}m`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds % 60}s`;
    } else {
        return `${seconds}s`;
    }
}

function formatUptimeFromSeconds(totalSeconds) {
    if (totalSeconds < 0) return 'N/A';
    
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m`;
    } else if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    } else {
        return `${seconds}s`;
    }
}

// Repository interaction functions
function openRepositoryDetails(repositoryName) {
    // Switch to tags tab and select the repository with URL hash
    switchTab('tags', { repo: repositoryName });
}

function copyRepositoryUrl(repositoryName) {
    const url = `${window.location.origin}/${repositoryName}`;
    navigator.clipboard.writeText(url).then(() => {
        showNotification(t('repositories.urlCopied'), 'success');
    }).catch(() => {
        showNotification(t('repositories.copyFailed'), 'error');
    });
}

function viewRepositoryTags(repositoryName) {
    switchTab('tags', { repo: repositoryName });
}

function viewTag(repositoryName, tagName) {
    // Switch to tags tab, select repository and highlight the tag
    switchTab('tags', { repo: repositoryName, tag: tagName });
    
    // The tag highlighting will be handled in the tab switch logic
    setTimeout(() => highlightTag(tagName), 500);
}

function highlightTag(tagName) {
    setTimeout(() => {
        const tagItems = document.querySelectorAll('.tag-item');
        tagItems.forEach(item => {
            const tagNameElement = item.querySelector('.tag-name');
            if (tagNameElement && tagNameElement.textContent === tagName) {
                item.scrollIntoView({ behavior: 'smooth', block: 'center' });
                item.classList.add('highlighted');
                setTimeout(() => item.classList.remove('highlighted'), 3000);
            }
        });
    }, 100);
}

function copyDockerCommand(repositoryName, tagName) {
    const command = `docker pull ${window.location.host}/${repositoryName}:${tagName}`;
    navigator.clipboard.writeText(command).then(() => {
        showNotification(t('tags.dockerCommandCopied'), 'success');
    }).catch(() => {
        showNotification(t('tags.copyFailed'), 'error');
    });
}

function copyImageReference(repositoryName, tagName) {
    const reference = `${window.location.host}/${repositoryName}:${tagName}`;
    navigator.clipboard.writeText(reference).then(() => {
        showNotification(t('tags.referenceCopied'), 'success');
    }).catch(() => {
        showNotification(t('tags.copyFailed'), 'error');
    });
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// Repository management helper functions
function updateStats(total, showing, totalSize) {
    document.getElementById('total-repos').textContent = total;
    document.getElementById('total-size').textContent = formatBytes(totalSize);
    document.getElementById('showing-count').textContent = showing;
}

function calculateTotalSize(repos) {
    return repos.reduce((total, repo) => total + (repo.totalSize || 0), 0);
}

function updatePagination(total, limit, offset) {
    const pagination = document.getElementById('repo-pagination');
    const pageInfo = document.getElementById('page-info');
    
    const totalPages = Math.ceil(total / limit);
    const currentPage = Math.floor(offset / limit) + 1;
    
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    
    if (totalPages > 1) {
        pagination.style.display = 'flex';
    } else {
        pagination.style.display = 'none';
    }
}

function toggleSortOrder() {
    sortDesc = !sortDesc;
    const button = document.getElementById('sort-order');
    button.textContent = sortDesc ? '⬇️' : '⬆️';
    updateHash('repositories');
    loadRepositories();
}

function toggleView(viewType) {
    currentView = viewType;
    const gridBtn = document.getElementById('grid-view');
    const listBtn = document.getElementById('list-view');
    const reposList = document.getElementById('repositories-list');
    
    // Update button states
    gridBtn.classList.toggle('active', viewType === 'grid');
    listBtn.classList.toggle('active', viewType === 'list');
    
    // Update list class
    reposList.className = `repositories-list ${viewType}-view`;
    
    // Re-render with current data
    renderRepositories(repositories);
}

function changePage(direction) {
    const newPage = currentPage + direction;
    if (newPage >= 1) {
        currentPage = newPage;
        updateHash('repositories');
        loadRepositories();
    }
}

// Enhanced search function
function searchRepositories() {
    searchQuery = document.getElementById('repo-search').value.trim();
    currentPage = 1; // Reset to first page
    updateHash('repositories');
    loadRepositories();
}

// Initialize advanced controls
function initializeAdvancedControls() {
    const sortBySelect = document.getElementById('sort-by');
    const searchInput = document.getElementById('repo-search');
    
    // Sort by change handler
    sortBySelect.addEventListener('change', function() {
        sortBy = this.value;
        updateHash('repositories');
        loadRepositories();
    });
    
    // Enhanced search with debounce
    if (searchInput) {
        searchInput.addEventListener('input', debounce(searchRepositories, 500));
    }
    
    // Initialize view
    toggleView('grid');
}

// Hash navigation functions
function initializeHashNavigation() {
    // Listen for hash changes
    window.addEventListener('hashchange', handleHashChange);
}

function parseHash() {
    const hash = window.location.hash.slice(1); // Remove #
    if (!hash) return { tab: null, params: {} };
    
    const parts = hash.split('?');
    const tab = parts[0];
    const params = {};
    
    if (parts[1]) {
        const urlParams = new URLSearchParams(parts[1]);
        for (let [key, value] of urlParams) {
            params[key] = value;
        }
    }
    
    return { tab, params };
}

function updateHash(tab, params = {}) {
    const urlParams = new URLSearchParams();
    
    // Add search parameters
    if (params.search || searchQuery) {
        urlParams.set('search', params.search || searchQuery);
    }
    if (params.page || currentPage > 1) {
        urlParams.set('page', params.page || currentPage);
    }
    if (params.sort || sortBy !== 'name') {
        urlParams.set('sort', params.sort || sortBy);
    }
    if (params.desc === 'true' || sortDesc) {
        urlParams.set('desc', 'true');
    }
    if (params.repo || currentRepository) {
        urlParams.set('repo', params.repo || currentRepository);
    }
    
    const queryString = urlParams.toString();
    const newHash = queryString ? `${tab}?${queryString}` : tab;
    
    // Only update if different to avoid infinite loops
    if (window.location.hash.slice(1) !== newHash) {
        window.location.hash = newHash;
    }
}

function handleHashChange() {
    const hash = parseHash();
    if (hash.tab && hash.tab !== currentTab) {
        switchTab(hash.tab, hash.params);
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Update uptime display in real time
function updateUptimeDisplay() {
    if (!window.registryStartTime) return;
    
    const now = new Date();
    const uptimeMs = now - window.registryStartTime;
    const uptimeSeconds = Math.floor(uptimeMs / 1000);
    
    const days = Math.floor(uptimeSeconds / 86400);
    const hours = Math.floor((uptimeSeconds % 86400) / 3600);
    const minutes = Math.floor((uptimeSeconds % 3600) / 60);
    const seconds = uptimeSeconds % 60;
    
    let uptimeString = '';
    if (days > 0) {
        uptimeString = `${days}d ${hours}h ${minutes}m ${seconds}s`;
    } else if (hours > 0) {
        uptimeString = `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
        uptimeString = `${minutes}m ${seconds}s`;
    } else {
        uptimeString = `${seconds}s`;
    }
    
    const uptimeElement = document.getElementById('system-uptime');
    if (uptimeElement) {
        uptimeElement.textContent = uptimeString;
    }
}

// Delete repository function
async function deleteRepository(repositoryName) {
    if (!confirm(t('repositories.deleteConfirm', { repo: repositoryName }))) {
        return;
    }

    try {
        const response = await fetch('/api/v1/cleanup/repository', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ repository: repositoryName })
        });

        if (response.ok) {
            const result = await response.json();
            showNotification(t('repositories.deleteSuccess', { 
                repo: repositoryName, 
                tags: result.deletedTags || 0, 
                manifests: result.deletedManifests || 0 
            }), 'success');
            loadRepositories(); // Reload repositories list
            loadOverviewData(); // Update overview stats
        } else {
            throw new Error(`Failed to delete repository: ${response.status}`);
        }
    } catch (error) {
        console.error('Failed to delete repository:', error);
        showNotification(t('repositories.deleteFailed'), 'error');
    }
}

// Enhanced cleanup functions
// Load cleanup statistics
async function loadCleanupStats() {
    try {
        const response = await fetch('/api/v1/cleanup/stats');
        const stats = await response.json();
        
        document.getElementById('total-storage-size').textContent = formatBytes(stats.totalSize);
        document.getElementById('untagged-size').textContent = formatBytes(stats.untaggedSize);
        document.getElementById('unused-layers').textContent = stats.unusedLayers;
        document.getElementById('last-cleanup').textContent = new Date(stats.lastCleanup).toLocaleString();
    } catch (error) {
        console.error('Failed to load cleanup stats:', error);
    }
}

// Load repositories for cleanup dropdown
async function loadRepositoriesForCleanup() {
    try {
        const response = await fetch('/api/v1/catalog');
        const data = await response.json();
        
        const repoSelect = document.getElementById('repo-to-delete');
        repoSelect.innerHTML = '<option value="" data-i18n="cleanup.repo.selectRepo">Select repository...</option>';
        
        data.repositories.forEach(repo => {
            const option = document.createElement('option');
            option.value = repo;
            option.textContent = repo;
            repoSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load repositories for cleanup:', error);
    }
}

// Run garbage collection
async function runGarbageCollection() {
    const dryRun = document.getElementById('gc-dry-run').checked;
    const removeUntagged = document.getElementById('gc-remove-untagged').checked;

    if (!confirm(t('cleanup.gc.confirm'))) {
        return;
    }

    showCleanupProgress();

    try {
        const response = await fetch('/api/v1/cleanup/gc', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                dryRun: dryRun,
                removeUntagged: removeUntagged
            })
        });

        const result = await response.json();
        
        hideCleanupProgress();
        showCleanupResults([
            {
                type: 'success',
                message: t('cleanup.completed', { count: result.deleted })
            }
        ]);
        
        loadCleanupStats(); // Refresh stats
        loadOverviewData(); // Update overview
    } catch (error) {
        console.error('Failed to run garbage collection:', error);
        hideCleanupProgress();
        showCleanupResults([
            {
                type: 'error',
                message: t('cleanup.failed')
            }
        ]);
    }
}

// Load cleanup statistics
async function loadCleanupStats() {
    try {
        const response = await fetch('/api/v1/cleanup/stats');
        if (response.ok) {
            const stats = await response.json();
            updateCleanupStatsDisplay(stats);
        }
    } catch (error) {
        console.error('Failed to load cleanup stats:', error);
    }
}

// Update cleanup stats display
function updateCleanupStatsDisplay(stats) {
    const totalSizeEl = document.getElementById('total-storage-size');
    const untaggedSizeEl = document.getElementById('untagged-size');
    const unusedLayersEl = document.getElementById('unused-layers');
    const lastCleanupEl = document.getElementById('last-cleanup');
    
    if (totalSizeEl) totalSizeEl.textContent = formatBytes(stats.totalSize || 0);
    if (untaggedSizeEl) untaggedSizeEl.textContent = formatBytes(stats.untaggedSize || 0);
    if (unusedLayersEl) unusedLayersEl.textContent = stats.unusedLayers || 0;
    if (lastCleanupEl) lastCleanupEl.textContent = stats.lastCleanup ? new Date(stats.lastCleanup).toLocaleString() : t('common.na');
}

// Delete repository function for cleanup tab
async function deleteRepositoryFromCleanup() {
    const repoSelect = document.getElementById('repo-to-delete');
    const repositoryName = repoSelect.value;
    
    if (!repositoryName) {
        alert(t('cleanup.repo.selectRepo'));
        return;
    }

    if (!confirm(t('cleanup.repo.confirm', { repo: repositoryName }))) {
        return;
    }

    try {
        const response = await fetch('/api/v1/cleanup/repository', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ repository: repositoryName })
        });

        if (response.ok) {
            const result = await response.json();
            showNotification(t('cleanup.completed', { count: result.deleted }), 'success');
            loadRepositories(); // Reload repositories list
            loadOverviewData(); // Update overview stats
            loadCleanupStats(); // Update cleanup stats
            loadRepositoriesForCleanup(); // Refresh dropdown
        } else {
            throw new Error(`Failed to delete repository: ${response.status}`);
        }
    } catch (error) {
        console.error('Failed to delete repository:', error);
        showNotification(t('cleanup.failed'), 'error');
    }
}

// Show cleanup logs/history
async function showCleanupLogs() {
    const modal = document.getElementById('cleanup-history-modal');
    const historyContent = document.getElementById('history-content');
    
    // Show modal
    modal.style.display = 'flex';
    
    // Show loading state
    historyContent.innerHTML = '<div class="loading" data-i18n="cleanup.logs.loading">Loading cleanup history...</div>';
    
    try {
        const response = await fetch('/api/v1/cleanup/history');
        const history = await response.json();
        
        // Clear loading and show history
        historyContent.innerHTML = '';
        
        if (history.length === 0) {
            historyContent.innerHTML = '<div class="placeholder">No cleanup history found</div>';
            return;
        }
        
        history.forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = `history-item ${item.status}`;
            
            historyItem.innerHTML = `
                <div class="history-item-content">
                    <div class="history-item-time">${new Date(item.timestamp).toLocaleString()}</div>
                    <div class="history-item-operation">${item.operation}</div>
                    <div class="history-item-result">Deleted ${item.deleted} items</div>
                </div>
                <div class="history-item-badge ${item.status}">${item.status}</div>
            `;
            
            historyContent.appendChild(historyItem);
        });
        
    } catch (error) {
        console.error('Failed to load cleanup history:', error);
        historyContent.innerHTML = `
            <div class="history-item error">
                <div class="history-item-content">
                    <div class="history-item-time">${new Date().toLocaleString()}</div>
                    <div class="history-item-operation">Error</div>
                    <div class="history-item-result">Failed to load cleanup history</div>
                </div>
                <div class="history-item-badge error">error</div>
            </div>
        `;
    }
}

// Close cleanup history modal
function closeCleanupHistoryModal() {
    const modal = document.getElementById('cleanup-history-modal');
    modal.style.display = 'none';
}

// Show cleanup progress
function showCleanupProgress() {
    const progressDiv = document.getElementById('cleanup-progress');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');
    const progressPercentage = document.getElementById('progress-percentage');
    
    progressDiv.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = 'Starting cleanup...';
    progressPercentage.textContent = '0%';
    
    // Simulate progress
    let progress = 0;
    const progressInterval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress > 95) progress = 95; // Don't complete until actual completion
        
        progressFill.style.width = progress + '%';
        progressPercentage.textContent = Math.round(progress) + '%';
        
        if (progress < 30) {
            progressText.textContent = 'Scanning repositories...';
        } else if (progress < 60) {
            progressText.textContent = 'Analyzing manifests...';
        } else {
            progressText.textContent = 'Cleaning up unused data...';
        }
    }, 500);
    
    // Store interval ID for cleanup
    progressDiv.dataset.intervalId = progressInterval;
}

// Hide cleanup progress
function hideCleanupProgress() {
    const progressDiv = document.getElementById('cleanup-progress');
    const progressFill = document.getElementById('progress-fill');
    const progressPercentage = document.getElementById('progress-percentage');
    
    // Complete progress
    progressFill.style.width = '100%';
    progressPercentage.textContent = '100%';
    
    // Clear interval
    if (progressDiv.dataset.intervalId) {
        clearInterval(progressDiv.dataset.intervalId);
        delete progressDiv.dataset.intervalId;
    }
    
    // Hide after brief delay
    setTimeout(() => {
        progressDiv.style.display = 'none';
    }, 1000);
}

// Show cleanup results
function showCleanupResults(results) {
    const resultsDiv = document.getElementById('cleanup-results');
    const resultsContent = document.getElementById('results-content');
    
    resultsContent.innerHTML = '';
    
    results.forEach(result => {
        const resultItem = document.createElement('div');
        resultItem.className = `result-item ${result.type}`;
        resultItem.textContent = result.message;
        resultsContent.appendChild(resultItem);
    });
    
    resultsDiv.style.display = 'block';
    
    // Auto-hide after 10 seconds
    setTimeout(() => {
        resultsDiv.style.display = 'none';
    }, 10000);
}

// Tab switching functionality
function initTabSwitching() {
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    
    navItems.forEach(navItem => {
        navItem.addEventListener('click', () => {
            const targetTab = navItem.getAttribute('data-tab');
            
            // Remove active class from all nav items and tab contents
            navItems.forEach(item => item.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked nav item
            navItem.classList.add('active');
            
            // Show target tab content
            const targetContent = document.getElementById(`${targetTab}-tab`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
            
            // Handle tab-specific initialization
            handleTabSwitch(targetTab);
        });
    });
}

// Handle tab-specific initialization
function handleTabSwitch(tabName) {
    switch(tabName) {
        case 'overview':
            loadOverviewData();
            break;
        case 'repositories':
            loadRepositories();
            break;
        case 'tags':
            // Tags tab handled by loadRepositoriesForTags()
            break;
        case 'cleanup':
            loadRepositoriesForCleanup();
            loadCleanupStats();
            break;
    }
}

// Initialize the application
function initApp() {
    // Initialize tab switching
    initTabSwitching();
    
    // Load initial data for the active tab (overview)
    loadOverviewData();
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}