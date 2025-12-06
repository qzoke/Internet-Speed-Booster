/**
 * Internet Speed Booster - Background Service Worker
 *
 * Responsibilities:
 * - Initialize extension on install
 * - Manage declarativeNetRequest rules
 * - Track and aggregate metrics
 * - Handle messages from content scripts and popup
 */

// Library configuration - easily extendable
const LIBRARY_CONFIG = [
    {
      id: 'jquery-3.7.1',
      urlPatterns: [
        '*://code.jquery.com/jquery-3.7.1.min.js*',
        '*://code.jquery.com/jquery-3.7.1.js*',
        '*://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js*'
      ],
      localPath: 'libs/jquery-3.7.1.min.js',
      size: 85000, // approximate size in bytes
      name: 'jQuery 3.7.1'
    },
    {
      id: 'jquery-migrate-3.4.1',
      urlPatterns: [
        '*://code.jquery.com/jquery-migrate-3.4.1.min.js*',
        '*://code.jquery.com/jquery-migrate-3.4.1.js*'
      ],
      localPath: 'libs/jquery-migrate-3.4.1.min.js',
      size: 12000,
      name: 'jQuery Migrate 3.4.1'
    },
    {
      id: 'jquery-3.6.0',
      urlPatterns: [
        '*://code.jquery.com/jquery-3.6.0.min.js*',
        '*://ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js*'
      ],
      localPath: 'libs/jquery-3.6.0.min.js',
      size: 89000,
      name: 'jQuery 3.6.0'
    }
  ];

  /**
   * Initialize extension on install or update
   */
  chrome.runtime.onInstalled.addListener(async (details) => {
    console.log('Internet Speed Booster installed:', details.reason);

    // Initialize storage with default values
    const defaultStorage = {
      enabled: true,
      totalBandwidthSaved: 0,
      totalTimeSaved: 0,
      interceptCount: 0,
      libraryHits: {},
      installDate: Date.now()
    };

    // Get existing data or use defaults
    const existing = await chrome.storage.local.get(Object.keys(defaultStorage));
    const toSet = {};

    for (const key in defaultStorage) {
      if (existing[key] === undefined) {
        toSet[key] = defaultStorage[key];
      }
    }

    if (Object.keys(toSet).length > 0) {
      await chrome.storage.local.set(toSet);
    }

    // Set up request blocking rules
    await updateBlockingRules();
  });

  /**
   * Update declarativeNetRequest rules based on enabled state
   */
  async function updateBlockingRules() {
    const { enabled } = await chrome.storage.local.get('enabled');

    if (!enabled) {
      // Remove all rules if disabled
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: LIBRARY_CONFIG.map((_, idx) => idx + 1)
      });
      return;
    }

    // Create redirect rules for each library
    const rules = [];

    LIBRARY_CONFIG.forEach((lib, index) => {
      lib.urlPatterns.forEach(pattern => {
        rules.push({
          id: index + 1,
          priority: 1,
          action: {
            type: 'redirect',
            redirect: {
              extensionPath: '/' + lib.localPath
            }
          },
          condition: {
            urlFilter: pattern.replace('*://', '').replace('*', ''),
            resourceTypes: ['script', 'stylesheet']
          }
        });
      });
    });

    // Update rules
    try {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: rules.map(r => r.id),
        addRules: rules.slice(0, 10) // Limit to first 10 for demonstration
      });
      console.log('Blocking rules updated successfully');
    } catch (error) {
      console.error('Error updating rules:', error);
    }
  }

  /**
   * Listen for web requests to track metrics
   * Note: declarativeNetRequest doesn't provide detailed request info,
   * so we track via content script messages
   */
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'REQUEST_INTERCEPTED') {
      handleInterceptedRequest(message.data);
      sendResponse({ success: true });
    } else if (message.type === 'GET_METRICS') {
      getMetrics().then(sendResponse);
      return true; // async response
    } else if (message.type === 'TOGGLE_EXTENSION') {
      toggleExtension(message.enabled).then(sendResponse);
      return true;
    } else if (message.type === 'RESET_METRICS') {
      resetMetrics().then(sendResponse);
      return true;
    }
  });

  /**
   * Handle intercepted request and update metrics
   */
  async function handleInterceptedRequest(data) {
    const { url, timestamp } = data;

    // Find matching library
    const matchedLib = LIBRARY_CONFIG.find(lib =>
      lib.urlPatterns.some(pattern => {
        const regex = new RegExp(pattern.replace(/\*/g, '.*'));
        return regex.test(url);
      })
    );

    if (!matchedLib) return;

    // Calculate savings (assuming average latency of 100ms for network request)
    const timeSaved = 0.1; // 100ms in seconds
    const bandwidthSaved = matchedLib.size;

    // Update storage
    const current = await chrome.storage.local.get([
      'totalBandwidthSaved',
      'totalTimeSaved',
      'interceptCount',
      'libraryHits'
    ]);

    const libraryHits = current.libraryHits || {};
    libraryHits[matchedLib.id] = (libraryHits[matchedLib.id] || 0) + 1;

    await chrome.storage.local.set({
      totalBandwidthSaved: (current.totalBandwidthSaved || 0) + bandwidthSaved,
      totalTimeSaved: (current.totalTimeSaved || 0) + timeSaved,
      interceptCount: (current.interceptCount || 0) + 1,
      libraryHits
    });

    console.log(`Intercepted: ${matchedLib.name}, saved ${bandwidthSaved} bytes`);
  }

  /**
   * Get current metrics
   */
  async function getMetrics() {
    return await chrome.storage.local.get([
      'enabled',
      'totalBandwidthSaved',
      'totalTimeSaved',
      'interceptCount',
      'libraryHits',
      'installDate'
    ]);
  }

  /**
   * Toggle extension on/off
   */
  async function toggleExtension(enabled) {
    await chrome.storage.local.set({ enabled });
    await updateBlockingRules();

    if (!enabled) {
      // Reload all tabs when disabled
      const tabs = await chrome.tabs.query({});
      tabs.forEach(tab => {
        if (tab.url && !tab.url.startsWith('chrome://')) {
          chrome.tabs.reload(tab.id);
        }
      });
    }

    return { success: true, enabled };
  }

  /**
   * Reset all metrics
   */
  async function resetMetrics() {
    await chrome.storage.local.set({
      totalBandwidthSaved: 0,
      totalTimeSaved: 0,
      interceptCount: 0,
      libraryHits: {}
    });
    return { success: true };
  }

  /**
   * Export library configuration for use by other scripts
   */
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_LIBRARY_CONFIG') {
      sendResponse({ libraries: LIBRARY_CONFIG });
    }
  });

  console.log('Internet Speed Booster service worker initialized');
