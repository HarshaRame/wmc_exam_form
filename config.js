/**
 * Configuration File for Karnataka Sangita Samvardhana Examination System
 * Update these values according to your setup
 */

// ========================================
// IMPORTANT: UPDATE THESE VALUES
// ========================================

const CONFIG = {
    // Google Apps Script Configuration - UPDATE THIS URL
    GOOGLE_APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbztD0ScNPMxhdQG2tcb4nDfoECHVPzhgA1YSu485TzqA_7UA8KSuwXbbDmlRyCx2GIFpg/exec',
    
    // File Upload Limits
    FILE_LIMITS: {
        maxSizeBytes: 5 * 1024 * 1024, // 5MB
        allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png'],
        allowedDocumentTypes: ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png']
    }
};

// ========================================
// GOOGLE APPS SCRIPT CONFIGURATION
// Update these in your Google Apps Script
// ========================================

const APPS_SCRIPT_CONFIG = {
    SPREADSHEET_ID: '1hyveayRsI0swtIP8bZ1ldkoipngDGNN0u-R6qJtqM5c',
    DRIVE_FOLDER_ID: '1zyYvwhXVcMzZXfrJPeidFIdO5q0PzbJL',
    FROM_EMAIL: 'kssinfo.wmc@gmail.com'
};

// ========================================
// FEE STRUCTURES
// ========================================

const FEE_STRUCTURES = {
    Indian: {
        Prathama: { amount: 2360, display: '₹2,360/-', currency: 'INR' },
        Dwithiya: { amount: 3540, display: '₹3,540/-', currency: 'INR' },
        Thrithiya: { amount: 5900, display: '₹5,900/-', currency: 'INR' },
        Unnatha: { amount: 7080, display: '₹7,080/-', currency: 'INR' }
    },
    International: {
        Prathama: { amount: 85, display: '$85', currency: 'USD' },
        Dwithiya: { amount: 125, display: '$125', currency: 'USD' },
        Thrithiya: { amount: 200, display: '$200', currency: 'USD' },
        Unnatha: { amount: 250, display: '$250', currency: 'USD' }
    }
};

// ========================================
// EXAMINATION LEVELS AND TYPES
// ========================================

const EXAMINATION_CONFIG = {
    levels: [
        { value: 'Prathama', label: 'Prathama' },
        { value: 'Dwithiya', label: 'Dwithiya' },
        { value: 'Thrithiya', label: 'Thrithiya' },
        { value: 'Unnatha', label: 'Unnatha' }
    ],
    
    types: [
        { value: 'Vocal', label: 'Vocal Music' },
        { value: 'Instrumental', label: 'Instrumental Music' }
    ],
    
    // Common instruments (for autocomplete/suggestions)
    commonInstruments: [
        'Violin', 'Tabla', 'Flute', 'Sitar', 'Harmonium', 
        'Mridangam', 'Veena', 'Keyboard', 'Guitar', 'Drum Set'
    ]
};

// ========================================
// VALIDATION RULES
// ========================================

const VALIDATION_RULES = {
    candidateName: {
        required: true,
        minLength: 2,
        maxLength: 100,
        pattern: /^[a-zA-Z\s.]+$/
    },
    
    phoneNumber: {
        required: true,
        pattern: /^[0-9]{10}$/,
        message: 'Please enter a valid 10-digit phone number'
    },
    
    email: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: 'Please enter a valid email address'
    },
    
    age: {
        min: 5,
        max: 100,
        message: 'Age must be between 5 and 100 years'
    }
};

// ========================================
// UI MESSAGES
// ========================================

const MESSAGES = {
    success: {
        registration: 'Registration completed successfully!',
        payment: 'Payment processed successfully!',
        fileUpload: 'File uploaded successfully!'
    },
    
    error: {
        payment: 'Payment failed. Please try again.',
        fileSize: 'File size exceeds 5MB limit. Please choose a smaller file.',
        fileType: 'Invalid file type. Please upload PDF, JPG, or PNG files only.',
        required: 'This field is required.',
        network: 'Network error. Please check your connection and try again.'
    },
    
    info: {
        processing: 'Processing your application...',
        uploading: 'Uploading files...',
        loading: 'Please wait...'
    }
};

// ========================================
// EXPORT CONFIGURATION (if using modules)
// ========================================

// Uncomment if using ES6 modules
// export { CONFIG, APPS_SCRIPT_CONFIG, FEE_STRUCTURES, EXAMINATION_CONFIG, VALIDATION_RULES, MESSAGES };

// ========================================
// SETUP VALIDATION
// ========================================

function validateConfiguration() {
    const requiredFields = [
        'CONFIG.GOOGLE_APPS_SCRIPT_URL'
    ];
    
    const missing = requiredFields.filter(field => {
        const value = eval(field);
        return !value || value.includes('YOUR_') || value.includes('_HERE');
    });
    
    if (missing.length > 0) {
        console.warn('⚠️ Configuration incomplete. Please update:');
        missing.forEach(field => console.warn(`- ${field}`));
        console.log('📋 See setup instructions in backend-integration.js console output');
        return false;
    }
    
    console.log('✅ Configuration validation passed!');
    console.log('� Data will be saved to Google Sheets and Google Drive');
    return true;
}

// Auto-validate on load
if (typeof window !== 'undefined') {
    setTimeout(validateConfiguration, 1000);
}
