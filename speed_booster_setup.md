# Setup Guide for Internet Speed Booster

## Quick Start

### Step 1: Create Directory Structure

```bash
mkdir internet-speed-booster
cd internet-speed-booster
mkdir icons libs
```

### Step 2: Copy Extension Files

Create the following files with the provided code:

1. `manifest.json` - Extension configuration
2. `background.js` - Service worker logic
3. `content.js` - Content script for page monitoring
4. `popup.html` - Extension popup interface
5. `popup.js` - Popup functionality

### Step 3: Create Icons

You need three icon sizes. You can:

**Option A: Use a simple colored square (for testing)**

Create basic icons using any image editor:
- 16x16px - `icons/icon16.png`
- 48x48px - `icons/icon48.png`
- 128x128px - `icons/icon128.png`

**Option B: Generate icons online**
1. Visit: https://www.favicon-generator.org/
2. Upload a logo or use text: "⚡"
3. Download icon pack
4. Rename and place in `icons/` folder

**Option C: Create programmatically**

Save this as `create_icons.html` and open in browser:

```html
<!DOCTYPE html>
<html>
<body>
<script>
const sizes = [16, 48, 128];
sizes.forEach(size => {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  // Background
  const gradient = ctx.createLinearGradient(0, 0, size, size);
  gradient.addColorStop(0, '#667eea');
  gradient.addColorStop(1, '#764ba2');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  
  // Lightning bolt emoji
  ctx.font = `${size * 0.6}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('⚡', size / 2, size / 2);
  
  // Download
  canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `icon${size}.png`;
    a.click();
  });
});
</script>
<p>Icons downloading...</p>
</body>
</html>
```

### Step 4: Download Library Files

Download the following libraries and place in `libs/` folder:

#### jQuery 3.7.1
```bash
# Download jQuery 3.7.1
curl -o libs/jquery-3.7.1.min.js https://code.jquery.com/jquery-3.7.1.min.js
```

#### jQuery 3.6.0
```bash
# Download jQuery 3.6.0
curl -o libs/jquery-3.6.0.min.js https://code.jquery.com/jquery-3.6.0.min.js
```

#### jQuery Migrate 3.4.1
```bash
# Download jQuery Migrate
curl -o libs/jquery-migrate-3.4.1.min.js https://code.jquery.com/jquery-migrate-3.4.1.min.js
```

**Manual Download:**
1. Visit library URLs in browser
2. Save page as `.js` file in `libs/` folder
3. Ensure filenames match exactly

### Step 5: Verify Directory Structure

Your folder should look like:

```
internet-speed-booster/
├── manifest.json
├── background.js
├── content.js
├── popup.html
├── popup.js
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── libs/
    ├── jquery-3.7.1.min.js
    ├── jquery-3.6.0.min.js
    └── jquery-migrate-3.4.1.min.js
```

### Step 6: Load Extension in Chrome

1. Open Chrome
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (top-right toggle)
4. Click **Load unpacked**
5. Select your `internet-speed-booster` folder
6. Extension should appear with your icon

### Step 7: Test the Extension

#### Test Website 1: jQuery Official Site
```
https://jquery.com/
```
- Uses jQuery from CDN
- Should see request count increase in popup

#### Test Website 2: W3Schools jQuery Tutorial
```
https://www.w3schools.com/jquery/
```
- Uses jQuery from Google CDN
- Check metrics after page load

#### Test Website 3: Create Your Own Test Page

Save as `test.html`:

```html
<!DOCTYPE html>
<html>
<head>
  <title>Speed Booster Test Page</title>
  <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
  <script src="https://code.jquery.com/jquery-migrate-3.4.1.min.js"></script>
</head>
<body>
  <h1>Test Page</h1>
  <p>Check extension popup - you should see 2 intercepted requests!</p>
  
  <script>
    $(document).ready(function() {
      console.log('jQuery version:', $.fn.jquery);
      $('h1').css('color', 'blue');
    });
  </script>
</body>
</html>
```

Open in Chrome and verify:
1. Page loads correctly (jQuery works)
2. Extension popup shows increased metrics
3. DevTools Network tab shows redirected requests

## Troubleshooting

### Extension Won't Load

**Error: "Manifest file is missing or unreadable"**
- Check `manifest.json` is valid JSON (use JSONLint.com)
- Ensure file is named exactly `manifest.json`

**Error: "Cannot load extension with file:// URL"**
- Ensure all file paths are relative (no absolute paths)

### Libraries Not Intercepting

**Check 1: Verify Files Exist**
```bash
ls -la libs/
```

**Check 2: Check Service Worker Console**
1. Go to `chrome://extensions/`
2. Find your extension
3. Click "service worker" link
4. Check for errors

**Check 3: Verify URL Patterns**
- Open DevTools Network tab
- Look at actual jQuery URL being requested
- Ensure it matches patterns in `LIBRARY_CONFIG`

### Metrics Not Updating

**Fix 1: Reload Extension**
1. Go to `chrome://extensions/`
2. Click reload icon on your extension

**Fix 2: Clear Storage**
```javascript
// Run in service worker console
chrome.storage.local.clear();
```

**Fix 3: Check Content Script**
- Open page console
- Look for "Content script loaded" message

### Toggle Not Working

- Ensure permissions are granted
- Check browser console for errors
- Try disabling other extensions (conflict check)

## Adding More Libraries

### Example: Add Bootstrap

1. **Download Bootstrap CSS**
```bash
curl -o libs/bootstrap-5.3.0.min.css \
  https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css
```

2. **Update `background.js`**

Add to `LIBRARY_CONFIG`:

```javascript
{
  id: 'bootstrap-5.3.0-css',
  urlPatterns: [
    '*://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css*',
    '*://stackpath.bootstrapcdn.com/bootstrap/5.3.0/css/bootstrap.min.css*'
  ],
  localPath: 'libs/bootstrap-5.3.0.min.css',
  size: 160000,
  name: 'Bootstrap 5.3.0 CSS'
}
```

3. **Reload Extension**

4. **Test on Bootstrap site**
```
https://getbootstrap.com/docs/5.3/examples/
```

### Example: Add Lodash

1. **Download Lodash**
```bash
curl -o libs/lodash-4.17.21.min.js \
  https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js
```

2. **Add Configuration**
```javascript
{
  id: 'lodash-4.17.21',
  urlPatterns: [
    '*://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js*',
    '*://cdnjs.cloudflare.com/ajax/libs/lodash.js/4.17.21/lodash.min.js*'
  ],
  localPath: 'libs/lodash-4.17.21.min.js',
  size: 71000,
  name: 'Lodash 4.17.21'
}
```

## Performance Verification

### Check Request Redirection

1. Open DevTools (F12)
2. Go to Network tab
3. Reload page
4. Find jQuery request
5. Verify: 
   - Status: `200`
   - Type: `(from disk cache)` or shows extension path
   - Size: much smaller than original

### Verify Local File Serving

In DevTools Console:
```javascript
// Check jQuery is loaded and working
console.log('jQuery version:', $.fn.jquery);

// Check where it was loaded from
performance.getEntriesByType('resource')
  .filter(r => r.name.includes('jquery'))
  .forEach(r => console.log(r.name));
```

## Security Checklist

- [ ] All library files downloaded from official sources
- [ ] Files match expected checksums (optional but recommended)
- [ ] No external API calls in extension code
- [ ] Permissions limited to necessary ones only
- [ ] Storage only used for metrics (no sensitive data)

## Next Steps

1. **Use the Extension**: Browse normally and watch metrics grow
2. **Add More Libraries**: Follow the guide above
3. **Customize UI**: Modify `popup.html` to your liking
4. **Share Configurations**: Export library configs to share with others
5. **Report Issues**: Document any bugs or improvements

## Getting Help

- **Extension doesn't load**: Check manifest.json syntax
- **Libraries not blocked**: Verify URL patterns and file paths
- **Metrics incorrect**: Check file size estimates in config
- **Performance issues**: Reduce number of monitored patterns

## Advanced Configuration

### Increase Rule Limit

In `background.js`, modify:

```javascript
// Change from 10 to 50 rules
addRules: rules.slice(0, 50)
```

### Add Logging

Enable detailed logs:

```javascript
const DEBUG = true;

if (DEBUG) {
  console.log('Detailed info here');
}
```

### Export Statistics

Add to `popup.js`:

```javascript
async function exportStats() {
  const metrics = await chrome.runtime.sendMessage({ type: 'GET_METRICS' });
  const json = JSON.stringify(metrics, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'speed-booster-stats.json';
  a.click();
}
```

---

**You're all set! Enjoy faster browsing with Internet Speed Booster! ⚡**