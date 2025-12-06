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

### Component Responsibilities

#### 1. **background.js** (Service Worker)
- Manages declarativeNetRequest rules for URL interception
- Stores and updates metrics (bandwidth saved, time saved, request count)
- Handles messages from popup and content scripts
- Configuration for supported libraries

#### 2. **content.js** (Content Script)
- Monitors network requests on web pages
- Detects when libraries are loaded
- Reports interceptions to background worker
- Tracks fetch(), XMLHttpRequest, and script tag additions

#### 3. **popup.html/popup.js** (User Interface)
- Displays real-time metrics
- Toggle switch to enable/disable extension
- Reset statistics button
- Auto-refreshes every 2 seconds when open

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

3. Download the library file and save to `libs/` directory
4. Reload the extension in `chrome://extensions/`

### Method 2: Update Content Script Patterns

For broader pattern matching, edit `content.js`:

```javascript
const patterns = [
  /code\.jquery\.com/,
  /ajax\.googleapis\.com.*jquery/,
  /cdnjs\.cloudflare\.com/,
  /your-cdn-pattern-here/  // Add new pattern
];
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

### URL Pattern Syntax

- `*://domain.com/path/*` - Matches any protocol, all paths
- `*://code.jquery.com/jquery-3.7.1.min.js*` - Matches exact file with query params
- Patterns are converted to regex for matching

## Metrics Tracked

### Bandwidth Saved
- Calculated by summing file sizes of intercepted requests
- Displayed in B, KB, MB, or GB automatically

### Time Saved
- Estimated at 100ms per intercepted request (average network latency)
- Displayed in seconds, minutes, or hours

### Request Count
- Total number of library requests blocked
- Per-library breakdown stored in `libraryHits`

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

### Testing

1. Visit websites that use supported libraries (e.g., sites using jQuery)
2. Open extension popup to view metrics
3. Check Chrome DevTools Console for logs:
   - Service worker: `chrome://extensions/` → Click "service worker" link
   - Content script: Regular page console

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

### Adding Options Page

Create `options.html`:

```html
<!DOCTYPE html>
<html>
<head>
  <title>Speed Booster Options</title>
</head>
<body>
  <h1>Manage Libraries</h1>
  <div id="libraryList"></div>
  <button id="addLibrary">Add New Library</button>
  <script src="options.js"></script>
</body>
</html>
```

Update `manifest.json`:

```json
{
  "options_page": "options.html"
}
```

## Limitations

- **Manifest V3**: Uses declarativeNetRequest (limited to dynamic rule updates)
- **Library Versions**: Only intercepts exact URL matches
- **Storage Quota**: chrome.storage.local has 5MB limit (sufficient for metrics)
- **Cache-Control**: Doesn't respect website's cache headers

## Browser Compatibility

- ✅ Chrome 88+
- ✅ Edge 88+
- ✅ Opera 74+
- ✅ Brave (Chromium-based)

## Security & Privacy

- **No External Requests**: All libraries served locally
- **No Data Collection**: Metrics stored locally only
- **No Permissions Abuse**: Only uses necessary permissions
- **Open Source**: All code is transparent and auditable

## Performance Impact

- **Memory**: ~5-10MB (loaded libraries)
- **CPU**: Negligible (passive interception)
- **Storage**: <1MB (extension + metrics)

## License

MIT License - Feel free to modify and distribute

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/NewLibrary`)
3. Commit changes (`git commit -m 'Add Bootstrap support'`)
4. Push to branch (`git push origin feature/NewLibrary`)
5. Open Pull Request

## Support

For issues or questions:
- Open GitHub issue
- Check Chrome Extension documentation
- Review console logs for errors

## Changelog

### Version 1.0.0 (Initial Release)
- jQuery 3.7.1, 3.6.0 support
- jQuery Migrate 3.4.1 support
- Real-time metrics tracking
- Toggle on/off functionality
- Statistics reset feature

---

**Made with ⚡ by the Speed Booster Team**