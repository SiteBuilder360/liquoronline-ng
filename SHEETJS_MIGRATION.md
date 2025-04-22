# SheetJS Migration to CDN

## Overview

This document explains the changes made to address GitHub issue #14: "SheetJS (xlsx npm ext) moved to own CDN".

SheetJS is a popular library for working with Excel files that our application uses for:
- Reading Excel files for product data
- Exporting data to Excel format
- Converting between JSON and Excel formats

## The Issue

SheetJS has made two significant changes:
1. **Migration from npm to CDN**: SheetJS has moved away from npm to their own CDN, meaning they will no longer update the npm packages
2. **Security Vulnerabilities**: SheetJS versions on npm have known security issues:
   - Regular Expression Denial of Service (ReDoS)
   - Prototype Pollution

## Solution Implemented

### Client-Side (Browser)

For the client side, we've:
1. Added a direct CDN script in `index.html` that loads SheetJS version 0.19.3+
   ```html
   <script src="https://cdn.sheetjs.com/xlsx-0.19.3/package/dist/xlsx.full.min.js"></script>
   ```

2. Created a wrapper module (`client/src/utils/sheetjsWrapper.js`) that:
   - Provides the same API as the original npm package
   - Handles asynchronous loading
   - Includes fallback mechanisms
   - Uses JavaScript Proxy for transparent access

3. Updated all imports in client code to use our wrapper instead of the npm package:
   - `excelReader.js`
   - `exportToExcel.js`
   - `productLoader.js`

### Server-Side (Node.js)

For the server side, we've:
1. Created a server-side wrapper (`server/utils/sheetjsWrapper.js`) that:
   - Still uses the npm version of SheetJS
   - Provides a consistent API that can be updated in one place
   - Includes warnings about security issues

2. Updated server code to use our wrapper:
   - Updated `require('xlsx')` to `require('./utils/sheetjsWrapper')`

## Remaining Concerns

1. **Server-Side Security**: The npm version of SheetJS still has security vulnerabilities:
   - **ReDoS Vulnerability**: Could potentially cause server performance issues
   - **Prototype Pollution**: Could potentially allow attackers to modify application behavior

2. **Future-Proofing**: If SheetJS stops supporting npm entirely, we might need to:
   - Download a specific version from the CDN
   - Serve it locally
   - Use a custom loader for Node.js

## Recommendations

1. Monitor SheetJS releases for security updates
2. Consider downloading the latest version directly from the CDN and serving it locally for server-side code
3. If security is a major concern, consider other libraries for Excel manipulation on the server

## References

- [SheetJS CDN Website](https://cdn.sheetjs.com/)
- [BleepingComputer Article on SheetJS npm Migration](https://www.bleepingcomputer.com/news/software/npm-package-with-14m-weekly-downloads-ditches-npmjscom-for-own-cdn/)
- [SheetJS GitHub Repository](https://git.sheetjs.com/sheetjs/sheetjs) 