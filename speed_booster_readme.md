# Internet Speed Booster 🚀

A Chrome extension that speeds up web browsing by serving commonly used JavaScript libraries and CSS files from local cache, reducing bandwidth consumption and page load times.

## Features

- ⚡ **Automatic Library Interception** - Detects and blocks external library requests
- 💾 **Local Cache Serving** - Serves libraries from bundled local files
- 📊 **Real-time Metrics** - Track bandwidth and time saved
- 🎛️ **Easy Toggle** - Enable/disable with one click
- 🔧 **Extensible Architecture** - Easy to add new libraries

## Installation

### Development Mode

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top right)
4. Click "Load unpacked"
5. Select the extension directory

### File Structure

```
internet-speed-booster/
├── manifest.json           # Extension configuration
├── background.js           # Service worker (request interception & metrics)
├── content.js             # Content script (page-level tracking)
├── popup.html             # Extension popup UI
├── popup.js               # Popup logic
├── icons/                 # Extension icons
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── libs/                  # Local library cache
    ├── jquery-3.7.1.min.js
    ├── jquery-3.6.0.min.js
    └── jquery-migrate-3.4.1.min.js
```

## How It Works

### Architecture Overview

```
┌─────────────┐
│  Web Page   │
└──────┬──────┘
       │ Requests library (e.g., code.jquery.com/jquery.min.js)
       ↓
┌──────────────────────┐
│  declarativeNetRequest │ ← Intercepts request
└──────┬───────────────┘
       │ Matches pattern?
       ↓
┌──────────────────┐
│  background.js   │ ← Redirects to local file
└──────┬───────────┘
       │ Serves libs/jquery.min.js
       ↓
┌──────────────────┐
│   content.js     │ ← Reports metrics
└──────┬───────────┘
       │ Updates statistics
       ↓
┌──────────────────┐
│ chrome.storage   │ ← Stores metrics
└──────────────────┘
```


## Adding New Libraries

### Method 1: Edit Configuration (Recommended)

1. Open `background.js`
2. Add new entry to `LIBRARY_CONFIG` array:

```javascript
{
  id: 'bootstrap-5.3.0',
  urlPatterns: [
    '*://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css*',
    '*://stackpath.bootstrapcdn.com/bootstrap/5.3.0/css/bootstrap.min.css*'
  ],
  localPath: 'libs/bootstrap-5.3.0.min.css',
  size: 160000, // approximate size in bytes
  name: 'Bootstrap 5.3.0'
}
```


## Configuration

### Library Configuration Structure

```javascript
{
  id: string,              // Unique identifier
  urlPatterns: string[],   // URL patterns to match (supports wildcards)
  localPath: string,       // Path to local file (relative to extension root)
  size: number,           // Approximate file size in bytes
  name: string            // Display name
}
```

## Storage

Uses `chrome.storage.local` to persist:

```javascript
{
  enabled: boolean,              // Extension on/off state
  totalBandwidthSaved: number,   // Total bytes saved
  totalTimeSaved: number,        // Total seconds saved
  interceptCount: number,        // Total requests blocked
  libraryHits: {                // Per-library statistics
    'jquery-3.7.1': 42,
    'bootstrap-5.3.0': 15
  },
  installDate: number           // Installation timestamp
}
```

## Development


### Debugging

Enable verbose logging:

```javascript
// In background.js
console.log('Intercepted:', matchedLib.name);

// In content.js
console.log('Detected library URL:', url);
```

### Chrome DevTools

- **Network Tab**: Verify requests are redirected (Status 200, Type "extension")
- **Console**: Check for error messages
- **Application → Storage**: Inspect chrome.storage.local data

## Extending Functionality

### Future Enhancements

1. **Options Page** - GUI for managing libraries
2. **Import/Export** - Share library configurations
3. **Auto-update** - Fetch latest library versions
4. **Statistics Dashboard** - Detailed analytics and charts
5. **Whitelist/Blacklist** - Per-site controls
6. **CDN Fallback** - Fallback to original CDN if local file fails

## Limitations

- **Manifest V3**: Uses declarativeNetRequest (limited to dynamic rule updates)
- **Library Versions**: Only intercepts exact URL matches
- **Storage Quota**: chrome.storage.local has 5MB limit (sufficient for metrics)
- **Cache-Control**: Doesn't respect website's cache headers

## Security & Privacy

- **No External Requests**: All libraries served locally
- **No Data Collection**: Metrics stored locally only
- **No Permissions Abuse**: Only uses necessary permissions
- **Open Source**: All code is transparent and auditable

## License

MIT License - Feel free to modify and distribute


## Support

For issues or questions:
- Open GitHub issue
- Check Chrome Extension documentation
- Review console logs for errors

## Changelog

### Version 2.0.0 (Initial Release)
- Fix : Only current refresh when extension disabled
- Fix : Error updating rules: Error: Rule with id 1 does not have a unique ID.

---
