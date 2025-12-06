/**
 * Internet Speed Booster - Popup UI Logic
 *
 * Responsibilities:
 * - Display real-time metrics
 * - Handle toggle switch
 * - Reset statistics
 */

// DOM elements
const toggleExtension = document.getElementById('toggleExtension');
const bandwidthSaved = document.getElementById('bandwidthSaved');
const timeSaved = document.getElementById('timeSaved');
const requestCount = document.getElementById('requestCount');
const resetBtn = document.getElementById('resetBtn');
const statusDiv = document.getElementById('status');

/**
 * Format bytes to human-readable format
 */
function formatBytes(bytes) {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format seconds to human-readable format
 */
function formatTime(seconds) {
  if (seconds < 60) {
    return seconds.toFixed(1) + 's';
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${minutes}m ${secs}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.round((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  }
}

/**
 * Load and display metrics
 */
async function loadMetrics() {
  try {
    const response = await chrome.runtime.sendMessage({ type: 'GET_METRICS' });

    // Update UI
    bandwidthSaved.textContent = formatBytes(response.totalBandwidthSaved || 0);
    timeSaved.textContent = formatTime(response.totalTimeSaved || 0);
    requestCount.textContent = response.interceptCount || 0;

    // Update toggle state
    toggleExtension.checked = response.enabled !== false;
    updateStatus(response.enabled !== false);
  } catch (error) {
    console.error('Error loading metrics:', error);
  }
}

/**
 * Update status display
 */
function updateStatus(enabled) {
  if (enabled) {
    statusDiv.textContent = '✓ Extension is active';
    statusDiv.className = 'status enabled';
  } else {
    statusDiv.textContent = '✗ Extension is disabled';
    statusDiv.className = 'status disabled';
  }
}

/**
 * Handle toggle switch change
 */
toggleExtension.addEventListener('change', async (e) => {
  const enabled = e.target.checked;

  try {
    const response = await chrome.runtime.sendMessage({
      type: 'TOGGLE_EXTENSION',
      enabled: enabled
    });

    if (response.success) {
      updateStatus(enabled);

      if (!enabled) {
        // Show message that page will reload
        statusDiv.textContent = '⟳ Extension disabled - pages will reload';
        statusDiv.className = 'status disabled';
      }
    }
  } catch (error) {
    console.error('Error toggling extension:', error);
    // Revert toggle
    e.target.checked = !enabled;
  }
});

/**
 * Handle reset button click
 */
resetBtn.addEventListener('click', async () => {
  if (!confirm('Are you sure you want to reset all statistics?')) {
    return;
  }

  try {
    const response = await chrome.runtime.sendMessage({ type: 'RESET_METRICS' });

    if (response.success) {
      // Reload metrics
      await loadMetrics();

      // Show success message briefly
      const originalText = resetBtn.textContent;
      resetBtn.textContent = '✓ Reset!';
      setTimeout(() => {
        resetBtn.textContent = originalText;
      }, 2000);
    }
  } catch (error) {
    console.error('Error resetting metrics:', error);
  }
});

/**
 * Auto-refresh metrics every 2 seconds when popup is open
 */
let refreshInterval;

function startAutoRefresh() {
  refreshInterval = setInterval(loadMetrics, 2000);
}

function stopAutoRefresh() {
  if (refreshInterval) {
    clearInterval(refreshInterval);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadMetrics();
  startAutoRefresh();
});

// Stop refresh when popup closes
window.addEventListener('unload', stopAutoRefresh);
