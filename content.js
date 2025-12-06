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
     * Check if URL matches any library pattern
     */
    function isLibraryURL(url) {
      const patterns = [
        /code\.jquery\.com/,
        /ajax\.googleapis\.com.*jquery/,
        /cdnjs\.cloudflare\.com/,
        /maxcdn\.bootstrapcdn\.com/,
        /stackpath\.bootstrapcdn\.com/
      ];

      return patterns.some(pattern => pattern.test(url));
    }

    /**
     * Report intercepted request to background
     */
    function reportInterception(url) {
      chrome.runtime.sendMessage({
        type: 'REQUEST_INTERCEPTED',
        data: {
          url: url,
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

      if (typeof url === 'string' && isLibraryURL(url)) {
        reportInterception(url);
      }

      return originalFetch.apply(this, args);
    };

    /**
     * Intercept XMLHttpRequest
     */
    XMLHttpRequest.prototype.open = function(method, url, ...rest) {
      if (typeof url === 'string' && isLibraryURL(url)) {
        reportInterception(url);
      }

      return originalXHROpen.apply(this, [method, url, ...rest]);
    };

    /**
     * Monitor script tags added to the page
     */
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.tagName === 'SCRIPT' && node.src && isLibraryURL(node.src)) {
            reportInterception(node.src);
          } else if (node.tagName === 'LINK' && node.href && isLibraryURL(node.href)) {
            reportInterception(node.href);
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
        if (isLibraryURL(script.src)) {
          reportInterception(script.src);
        }
      });

      const links = document.querySelectorAll('link[rel="stylesheet"][href]');
      links.forEach(link => {
        if (isLibraryURL(link.href)) {
          reportInterception(link.href);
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
