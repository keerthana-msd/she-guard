# Images Folder

## 📁 Logo Setup Instructions

### Step 1: Save Your Logo
Please save your Safe-Guard logo image in this folder with the following name:
- **File name:** `logo.png`
- **Location:** `frontend/public/images/logo.png`

### Step 2: Recommended Image Specs
For best quality across all devices:
- **Format:** PNG (with transparent background) or JPG
- **Dimensions:** 
  - Minimum: 200x200 pixels
  - Recommended: 500x500 pixels (for retina displays)
  - Maximum: 1000x1000 pixels
- **File size:** Keep under 200KB for fast loading

### Step 3: Supported Formats
The logo component will work with:
- ✅ `logo.png` (recommended - supports transparency)
- ✅ `logo.jpg` or `logo.jpeg`
- ✅ `logo.svg` (vector - scales perfectly)
- ✅ `logo.webp` (modern, smaller file size)

### Alternative Names
If you want to use a different name, update the path in:
`frontend/src/components/Logo/SheGuardLogo.js`

Change this line:
```javascript
src="/images/logo.png"
```

### Current Usage
The logo is used in:
- ✅ Navigation bar (Navbar.js)
- ✅ Login page (Login.js)
- ✅ Register page (Register.js)
- ✅ Admin dashboard (Admin.js)

### After Adding the Image
1. Save your logo as `logo.png` in this folder
2. Refresh your browser (Ctrl+F5 or Cmd+Shift+R)
3. The logo will automatically appear everywhere!

---

**Note:** Images in the `public` folder are directly accessible at `/images/filename.ext` in your React app.
