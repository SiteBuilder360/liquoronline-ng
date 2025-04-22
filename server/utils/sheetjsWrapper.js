/**
 * SheetJS Wrapper for Node.js server
 * 
 * This wrapper uses the standard npm package but provides a consistent API
 * that can be easily updated if we move to another version or distribution.
 * 
 * Note regarding security alerts in GitHub issue #14:
 * 1. Regular Expression Denial of Service (ReDoS) - SheetJS versions on npm have this vulnerability
 * 2. Prototype Pollution - SheetJS versions on npm have this vulnerability
 * 
 * The CDN version (0.19.3+) used in the client has fixed these issues.
 * For the server side, we should consider downloading the latest version from 
 * https://cdn.sheetjs.com/ and serving it locally if security is a major concern.
 */

let XLSX;

try {
  // Try to load from npm
  XLSX = require('xlsx');
  console.log('SheetJS loaded successfully from npm');
  
  // Log warning about known security issues
  console.warn('WARNING: The npm version of SheetJS has known security vulnerabilities.');
  console.warn('Consider downloading the latest version from https://cdn.sheetjs.com/ for security patches.');
} catch (error) {
  console.error('Error loading SheetJS:', error);
  throw new Error('Failed to load SheetJS. Make sure it is installed: npm install xlsx');
}

// Export the XLSX object for standard uses
module.exports = XLSX;

// Also export common functions for convenience
module.exports.readFile = XLSX.readFile;
module.exports.utils = XLSX.utils;
module.exports.writeFile = XLSX.writeFile; 