/**
 * SheetJS Wrapper
 * This wrapper loads SheetJS from their CDN instead of npm
 * Provides the same API as the original npm package
 * 
 * Using version 0.19.3+ to address security issues mentioned in GitHub issue #14:
 * - Regular Expression Denial of Service (ReDoS)
 * - Prototype Pollution
 */

// Create a proxy object that will be filled with actual XLSX methods once loaded
const XLSX = new Proxy({}, {
  get: function(target, prop) {
    // If XLSX is loaded, pass through to the actual XLSX object
    if (window.XLSX) {
      return window.XLSX[prop];
    }
    
    // If XLSX isn't loaded yet, return a function that waits for XLSX to load
    return function(...args) {
      console.warn(`SheetJS not loaded yet. Waiting for load before calling ${prop}...`);
      return loadSheetJSAndRetry(prop, args);
    };
  }
});

// Function to load SheetJS and retry the original function call
async function loadSheetJSAndRetry(prop, args) {
  await loadSheetJS();
  return window.XLSX[prop](...args);
}

// Load SheetJS from CDN
const loadSheetJS = async () => {
  if (window.XLSX) {
    return window.XLSX;
  }

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    // Using specific version 0.19.3 which addresses security issues
    script.src = 'https://cdn.sheetjs.com/xlsx-0.19.3/package/dist/xlsx.full.min.js';
    script.async = true;
    script.onload = () => {
      if (window.XLSX) {
        console.log('SheetJS loaded from CDN successfully');
        resolve(window.XLSX);
      } else {
        reject(new Error('Failed to load SheetJS from CDN'));
      }
    };
    script.onerror = () => {
      reject(new Error('Failed to load SheetJS from CDN'));
    };
    document.head.appendChild(script);
  });
};

// Initialize SheetJS on import
loadSheetJS().catch(error => {
  console.error('Error loading SheetJS:', error);
  // Optional fallback to a locally hosted version if needed
});

// Export the proxy object which will route to the actual XLSX once loaded
export default XLSX;

// Also export common functions for convenience with the same proxy mechanism
export const read = (...args) => XLSX.read(...args);
export const utils = XLSX.utils;
export const writeFile = (...args) => XLSX.writeFile(...args);
export const write = (...args) => XLSX.write(...args); 