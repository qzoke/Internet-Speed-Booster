/**
 * Internet Speed Booster - Content Script
 *
 * Responsibilities:
 * - Detect when libraries are loaded from local cache
 * - Report metrics to background service worker
 * - Monitor page load performance
 */

(function() {
    'use strict';

    // Track original fetch and XMLHttpRequest
    const originalFetch = window.fetch;
    const originalXHROpen = XMLHttpRequest.prototype.open;

    /**
     * Check if URL is a local library served by the extension
     */
    function isLocalLibraryURL(url) {
      // Check if URL is from chrome-extension protocol and contains our library paths
      return url.startsWith('chrome-extension://') &&
             (url.includes('/libs/jquery') ||
              url.includes('/libs/bootstrap') ||
              url.includes('/libs/'));
    }

    /**
     * Get library info from local URL
     */
    function getLibraryInfo(url) {
      if (url.includes('jquery-3.7.1')) {
        return { id: 'jquery-3.7.1', name: 'jQuery 3.7.1', size: 85000 };
      } else if (url.includes('jquery-migrate-3.4.1')) {
        return { id: 'jquery-migrate-3.4.1', name: 'jQuery Migrate 3.4.1', size: 12000 };
      } else if (url.includes('jquery-3.6.0')) {
        return { id: 'jquery-3.6.0', name: 'jQuery 3.6.0', size: 89000 };
      }
      return null;
    }

    /**
     * Report intercepted request to background
     */
    function reportInterception(url, libraryInfo) {
      chrome.runtime.sendMessage({
        type: 'REQUEST_INTERCEPTED',
        data: {
          url: url,
          libraryId: libraryInfo.id,
          libraryName: libraryInfo.name,
          size: libraryInfo.size,
          timestamp: Date.now()
        }
      }).catch(err => {
        // Extension context invalidated, ignore
      });
    }

    /**
     * Intercept fetch requests
     */
    window.fetch = function(...args) {
      const url = args[0];

      if (typeof url === 'string' && isLocalLibraryURL(url)) {
        const libraryInfo = getLibraryInfo(url);
        if (libraryInfo) {
          reportInterception(url, libraryInfo);
        }
      }

      return originalFetch.apply(this, args);
    };

    /**
     * Intercept XMLHttpRequest
     */
    XMLHttpRequest.prototype.open = function(method, url, ...rest) {
      if (typeof url === 'string' && isLocalLibraryURL(url)) {
        const libraryInfo = getLibraryInfo(url);
        if (libraryInfo) {
          reportInterception(url, libraryInfo);
        }
      }

      return originalXHROpen.apply(this, [method, url, ...rest]);
    };

    /**
     * Monitor script tags added to the page
     */
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.tagName === 'SCRIPT' && node.src && isLocalLibraryURL(node.src)) {
            const libraryInfo = getLibraryInfo(node.src);
            if (libraryInfo) {
              reportInterception(node.src, libraryInfo);
            }
          } else if (node.tagName === 'LINK' && node.href && isLocalLibraryURL(node.href)) {
            const libraryInfo = getLibraryInfo(node.href);
            if (libraryInfo) {
              reportInterception(node.href, libraryInfo);
            }
          }
        });
      });
    });

    // Start observing when DOM is ready
    if (document.body) {
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    } else {
      document.addEventListener('DOMContentLoaded', () => {
        observer.observe(document.body, {
          childList: true,
          subtree: true
        });
      });
    }

    /**
     * Check existing script tags on page load
     */
    function checkExistingScripts() {
      const scripts = document.querySelectorAll('script[src]');
      scripts.forEach(script => {
        if (isLocalLibraryURL(script.src)) {
          const libraryInfo = getLibraryInfo(script.src);
          if (libraryInfo) {
            reportInterception(script.src, libraryInfo);
          }
        }
      });

      const links = document.querySelectorAll('link[rel="stylesheet"][href]');
      links.forEach(link => {
        if (isLocalLibraryURL(link.href)) {
          const libraryInfo = getLibraryInfo(link.href);
          if (libraryInfo) {
            reportInterception(link.href, libraryInfo);
          }
        }
      });
    }

    // Check on load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', checkExistingScripts);
    } else {
      checkExistingScripts();
    }

    console.log('Internet Speed Booster: Content script loaded');
  })();
