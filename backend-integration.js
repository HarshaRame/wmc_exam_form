/**
 * Google Apps Script Integration for Karnataka Sangita Samvardhana
 * This file handles communication with Google Services (Sheets, Drive, Gmail)
 */

// Use configuration from config.js
const BACKEND_CONFIG = {
    GOOGLE_APPS_SCRIPT_URL: CONFIG.GOOGLE_APPS_SCRIPT_URL
};

/**
 * Convert file to base64 for transmission
 */
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const base64 = reader.result.split(',')[1];
            const extension = file.name.split('.').pop().toLowerCase();
            resolve({
                data: base64,
                mimeType: file.type,
                extension: extension,
                fileName: file.name,
                size: file.size
            });
        };
        reader.onerror = error => reject(error);
    });
}

/**
 * Prepare files for upload to Google Drive
 */
async function prepareFilesForUpload(files) {
    const preparedFiles = {};
    
    // Only process files that are actually uploaded
    if (files.photo) {
        console.log('Preparing photo for upload...');
        preparedFiles.photo = await fileToBase64(files.photo);
    } else {
        console.log('No photo uploaded (optional)');
    }
    
    if (files.addressProof) {
        console.log('Preparing address proof for upload...');
        preparedFiles.addressProof = await fileToBase64(files.addressProof);
    } else {
        console.log('No address proof uploaded (optional)');
    }
    
    if (files.candidateSignature) {
        console.log('Preparing candidate signature for upload...');
        preparedFiles.candidateSignature = await fileToBase64(files.candidateSignature);
    } else {
        console.log('No candidate signature uploaded (optional)');
    }
    
    return preparedFiles;
}

/**
 * Submit data to Google Apps Script backend
 * Handles: Google Sheets, Google Drive, Gmail notifications
 */
async function submitToBackend(data) {
    try {
        console.log('🚀 Starting backend submission...');
        console.log('📤 Preparing files for upload...');
        
        // Prepare files for upload to Google Drive
        const preparedFiles = await prepareFilesForUpload(data.files);
        console.log('✅ Files prepared successfully');
        
        // Prepare complete submission data
        const submissionData = {
            ...data,
            files: preparedFiles
        };
        
        console.log('📡 Sending data to Google Apps Script:', BACKEND_CONFIG.GOOGLE_APPS_SCRIPT_URL);
        
        // Test the URL first with a simple GET request
        try {
            console.log('🧪 Testing Google Apps Script connectivity...');
            const testResponse = await fetch(BACKEND_CONFIG.GOOGLE_APPS_SCRIPT_URL, {
                method: 'GET',
                mode: 'cors',
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (testResponse.ok) {
                const testResult = await testResponse.json();
                console.log('✅ Google Apps Script connectivity test passed:', testResult);
            } else {
                console.warn('⚠️ Google Apps Script returned non-200 status:', testResponse.status);
            }
        } catch (testError) {
            console.error('❌ Google Apps Script connectivity test failed:', testError);
            throw new Error(`Google Apps Script connectivity failed: ${testError.message}. Please ensure: 1) Script is deployed as web app, 2) Access is set to "Anyone", 3) doGet function exists in your script`);
        }
        
        // Submit to Google Apps Script with simplified approach that works
        const response = await fetch(BACKEND_CONFIG.GOOGLE_APPS_SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify(submissionData)
        });
        
        console.log('📡 Response status:', response.status);
        
        if (!response.ok) {
            console.error('❌ HTTP Error:', response.status, response.statusText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        let result;
        try {
            result = await response.json();
            console.log('✅ Response received:', result);
        } catch (parseError) {
            console.error('❌ Failed to parse JSON response:', parseError);
            throw new Error('Invalid response format from server');
        }
        
        if (result.status === 'error') {
            console.error('❌ Server returned error:', result.message);
            throw new Error(result.message || 'Server error occurred');
        }
        
        console.log('🎉 Backend submission successful!');
        return result;
        
    } catch (error) {
        console.error('❌ Backend submission error:', error);
        
        // Enhanced error details
        if (error.name === 'AbortError') {
            throw new Error('Request timeout: Google Apps Script took too long to respond. Please try again or check the script logs.');
        } else if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
            throw new Error('Network connection failed. Please check: 1) Your internet connection, 2) Google Apps Script is deployed as web app, 3) Access permissions are set to "Anyone"');
        } else if (error.message.includes('CORS')) {
            throw new Error('CORS error: Please redeploy your Google Apps Script with "Anyone" access and ensure doGet and doPost functions are present.');
        } else if (error.message.includes('HTTP error! status: 403')) {
            throw new Error('Access denied: Please redeploy Google Apps Script with "Execute as: Me" and "Access: Anyone"');
        } else if (error.message.includes('HTTP error! status: 404')) {
            throw new Error('Google Apps Script not found: Please verify the web app URL in config.js and ensure the script is deployed');
        } else if (error.message.includes('HTTP error! status: 500')) {
            throw new Error('Google Apps Script server error: Check the script logs in Apps Script console and ensure all required functions (doGet, doPost) are present');
        }
        
        throw error;
    }
}

// Make submitToBackend available globally
window.submitToBackend = submitToBackend;

/**
 * Test Google Apps Script connectivity
 */
async function testGoogleAppsScript() {
    try {
        console.log('🧪 Testing Google Apps Script connectivity...');
        const response = await fetch(BACKEND_CONFIG.GOOGLE_APPS_SCRIPT_URL, {
            method: 'GET',
            mode: 'cors'
        });
        
        if (response.ok) {
            const result = await response.json();
            console.log('✅ Google Apps Script test successful:', result);
            return true;
        } else {
            console.error('❌ Google Apps Script test failed:', response.status, response.statusText);
            return false;
        }
    } catch (error) {
        console.error('❌ Google Apps Script test error:', error);
        return false;
    }
}

// Make test function available globally
window.testGoogleAppsScript = testGoogleAppsScript;

/**
 * Setup instructions and validation
 */
function showGoogleSetupInstructions() {
    console.log(`
🔧 GOOGLE SERVICES SETUP REQUIRED

CRITICAL DEPLOYMENT STEPS:

1. GOOGLE APPS SCRIPT SETUP:
   a. Go to script.google.com
   b. Create new project: "KSS Examination Registration"
   c. Copy ALL code from 'google-apps-script.js' (including new doGet function)
   d. Save the project
   e. Deploy → New Deployment → Type: Web app
   f. Execute as: Me
   g. Who has access: Anyone
   h. Deploy and copy the web app URL

2. UPDATE CONFIG.JS:
   Replace the current URL with your NEW web app URL

3. GOOGLE SHEETS:
   a. Create new sheet: "KSS Registration Data"
   b. Copy sheet ID from URL
   c. Update SPREADSHEET_ID in google-apps-script.js

4. GOOGLE DRIVE:
   a. Create folder: "KSS Registration Files"  
   b. Copy folder ID from URL
   c. Update DRIVE_FOLDER_ID in google-apps-script.js

5. TEST:
   a. Run testSetup() in Apps Script
   b. Test connectivity: testGoogleAppsScript() in browser console
   c. Submit test registration

TROUBLESHOOTING:
- If "Failed to fetch": Redeploy with "Anyone" access
- If CORS error: Ensure doGet function is present and redeployed
- If 403 error: Check deployment permissions

Current Status: ${BACKEND_CONFIG.GOOGLE_APPS_SCRIPT_URL.includes('YOUR_') ? '❌ Not configured' : '✅ Configured'}
    `);
}

// Validation function
function validateBackendConfig() {
    const isConfigured = !BACKEND_CONFIG.GOOGLE_APPS_SCRIPT_URL.includes('YOUR_');
    
    if (!isConfigured) {
        console.warn('⚠️ Google Apps Script URL not configured. Data will not be saved to Google services.');
        showGoogleSetupInstructions();
        return false;
    }
    
    console.log('✅ Google Apps Script configured for data storage.');
    return true;
}

// Show instructions on load
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        if (!validateBackendConfig()) {
            // Show setup reminder in UI
            const reminder = document.createElement('div');
            reminder.style.cssText = `
                position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
                background: #ff6b6b; color: white; padding: 10px; text-align: center;
                font-weight: bold; box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            `;
            reminder.innerHTML = `
                ⚠️ Setup Required: Configure Google Apps Script URL in config.js to save data to Google Sheets & Drive
                <button onclick="this.parentElement.remove()" style="margin-left: 15px; background: rgba(255,255,255,0.3); border: none; color: white; padding: 5px 10px; border-radius: 3px; cursor: pointer;">×</button>
            `;
            document.body.prepend(reminder);
        }
    }, 2000);
});

// Auto-remove setup notification after successful submission
// Removed the recursive wrapper that was causing stack overflow
