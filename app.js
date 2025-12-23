// Global variables
let uploadedFiles = {
    photo: null,
    addressProof: null,
    candidateSignature: null
};

let currentDocumentType = '';

// Use fee structures from configuration
const feeStructures = FEE_STRUCTURES;

// Initialize the form
document.addEventListener('DOMContentLoaded', function() {
    // Age calculation
    document.getElementById('dateOfBirth').addEventListener('change', calculateAge);
    
    // Form submission
    document.getElementById('examinationForm').addEventListener('submit', handleFormSubmission);
    
    // Initialize default candidate type
    document.querySelector('input[name="candidateType"][value="Indian"]').checked = true;
});

// Calculate age from date of birth
function calculateAge() {
    const dobInput = document.getElementById('dateOfBirth');
    const ageInput = document.getElementById('age');
    
    if (dobInput.value) {
        const dob = new Date(dobInput.value);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
            age--;
        }
        
        ageInput.value = age;
    }
}

// Toggle instrument type visibility
function toggleInstrumentType() {
    const examType = document.querySelector('input[name="examType"]:checked');
    const instrumentDiv = document.getElementById('instrumentTypeDiv');
    const instrumentInput = document.getElementById('instrumentType');
    
    if (examType && examType.value === 'Instrumental') {
        instrumentDiv.classList.remove('hidden');
        instrumentInput.required = true;
    } else {
        instrumentDiv.classList.add('hidden');
        instrumentInput.required = false;
        instrumentInput.value = '';
    }
}

// Update fee structure display
function updateFeeStructure() {
    const candidateType = document.querySelector('input[name="candidateType"]:checked');
    const examLevel = document.getElementById('examLevel').value;
    const feeDisplay = document.getElementById('selectedFee');
    const feeAmount = document.getElementById('feeAmount');
    
    if (candidateType && examLevel && feeStructures[candidateType.value][examLevel]) {
        const fee = feeStructures[candidateType.value][examLevel];
        feeAmount.textContent = fee.display;
        feeDisplay.classList.remove('hidden');
    } else {
        feeDisplay.classList.add('hidden');
    }
}

// Photo upload modal functions
function openPhotoModal() {
    document.getElementById('photoModal').classList.remove('hidden');
}

function closePhotoModal() {
    document.getElementById('photoModal').classList.add('hidden');
    document.getElementById('photoFile').value = '';
}

function uploadPhoto() {
    const fileInput = document.getElementById('photoFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a photo to upload.');
        return;
    }
    
    if (!validateFile(file, CONFIG.FILE_LIMITS.allowedImageTypes)) {
        return;
    }
    
    uploadedFiles.photo = file;
    
    // Show preview
    const reader = new FileReader();
    reader.onload = function(e) {
        const preview = document.getElementById('photoPreview');
        const image = document.getElementById('photoImage');
        const uploadPrompt = document.getElementById('photoUploadPrompt');
        
        image.src = e.target.result;
        preview.classList.remove('hidden');
        uploadPrompt.style.display = 'none';
    };
    reader.readAsDataURL(file);
    
    closePhotoModal();
}

// Document upload modal functions
function openDocumentModal(documentType) {
    currentDocumentType = documentType;
    const modal = document.getElementById('documentModal');
    const title = document.getElementById('documentModalTitle');
    
    const titles = {
        addressProof: 'Upload Address Proof',
        candidateSignature: 'Upload Candidate Signature'
    };
    
    title.textContent = titles[documentType];
    modal.classList.remove('hidden');
}

function closeDocumentModal() {
    document.getElementById('documentModal').classList.add('hidden');
    document.getElementById('documentFile').value = '';
    currentDocumentType = '';
}

function uploadDocument() {
    const fileInput = document.getElementById('documentFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('Please select a document to upload.');
        return;
    }
    
    if (!validateFile(file, CONFIG.FILE_LIMITS.allowedDocumentTypes)) {
        return;
    }
    
    uploadedFiles[currentDocumentType] = file;
    
    // Update status
    const statusElement = document.getElementById(currentDocumentType + 'Status');
    statusElement.textContent = `${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
    statusElement.classList.remove('text-gray-500');
    statusElement.classList.add('text-green-600');
    
    closeDocumentModal();
}

// File validation
function validateFile(file, allowedTypes) {
    // Check file type
    if (!allowedTypes.includes(file.type)) {
        alert(MESSAGES.error.fileType);
        return false;
    }
    
    // Check file size using configuration
    if (file.size > CONFIG.FILE_LIMITS.maxSizeBytes) {
        alert(MESSAGES.error.fileSize);
        return false;
    }
    
    return true;
}

// Form validation
function validateForm() {
    const requiredFields = [
        'candidateName', 'dateOfBirth', 'address', 'phoneNumber', 
        'emailId', 'examLevel', 'guruInstitution'
    ];
    
    for (let field of requiredFields) {
        const element = document.getElementById(field);
        if (!element.value.trim()) {
            alert(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}.`);
            element.focus();
            return false;
        }
    }
    
    // Check if candidate type is selected
    const candidateType = document.querySelector('input[name="candidateType"]:checked');
    if (!candidateType) {
        alert('Please select candidate type (Indian or International).');
        return false;
    }
    
    // File uploads are now OPTIONAL - no validation required
    // Users can submit the form without uploading any files
    console.log('File upload status:');
    console.log('- Photo:', uploadedFiles.photo ? 'Uploaded' : 'Not uploaded (optional)');
    console.log('- Address Proof:', uploadedFiles.addressProof ? 'Uploaded' : 'Not uploaded (optional)');
    console.log('- Candidate Signature:', uploadedFiles.candidateSignature ? 'Uploaded' : 'Not uploaded (optional)');
    
    // Check if declaration is accepted
    const declaration = document.getElementById('declaration');
    if (!declaration.checked) {
        alert('Please accept the declaration to proceed.');
        declaration.focus();
        return false;
    }
    
    // Check if exam type (performance category) is selected
    const examType = document.querySelector('input[name="examType"]:checked');
    if (!examType) {
        alert('Please select a performance category (Vocal or Instrumental).');
        return false;
    }
    
    // Check if instrument type is filled for instrumental exam
    if (examType.value === 'Instrumental') {
        const instrumentType = document.getElementById('instrumentType').value;
        if (!instrumentType.trim()) {
            alert('Please specify the instrument type.');
            document.getElementById('instrumentType').focus();
            return false;
        }
    }
    
    return true;
}

// Handle form submission
function handleFormSubmission(e) {
    e.preventDefault();
    
    if (!validateForm()) {
        return;
    }
    
    // Get form data
    const formData = collectFormData();
    
    // Calculate fee
    const candidateType = document.querySelector('input[name="candidateType"]:checked').value;
    const examLevel = document.getElementById('examLevel').value;
    const fee = feeStructures[candidateType][examLevel];
    
    // Initiate payment
    initiatePayment(formData, fee);
}

// Collect form data
function collectFormData() {
    const examType = document.querySelector('input[name="examType"]:checked');
    const instrumentType = examType && examType.value === 'Instrumental' ? document.getElementById('instrumentType').value : '';
    
    return {
        candidateName: document.getElementById('candidateName').value.trim(),
        dateOfBirth: document.getElementById('dateOfBirth').value,
        age: document.getElementById('age').value,
        address: document.getElementById('address').value.trim(),
        phoneNumber: document.getElementById('phoneNumber').value.trim(),
        emailId: document.getElementById('emailId').value.trim(),
        examLevel: document.getElementById('examLevel').value,
        examType: examType ? examType.value : '',
        instrumentType: instrumentType,
        guruInstitution: document.getElementById('guruInstitution').value.trim(),
        candidateType: document.querySelector('input[name="candidateType"]:checked').value,
        declaration: document.getElementById('declaration').checked,
        files: uploadedFiles
    };
}

// Initiate Payment with QR Code
function initiatePayment(formData, fee) {
    // Generate a unique registration ID
    const registrationId = 'KSS' + Date.now();
    
    // Store form data and registration ID globally for later use
    window.currentFormData = formData;
    window.currentRegistrationId = registrationId;
    window.currentFee = fee;
    
    // Show payment modal with QR code
    showPaymentModal(fee);
}

// Show payment modal
function showPaymentModal(fee) {
    const modal = document.getElementById('paymentModal');
    const amountElement = document.getElementById('paymentAmount');
    
    amountElement.textContent = `Amount: ${fee.display}`;
    modal.classList.remove('hidden');
}

// Close payment modal
function closePaymentModal() {
    const modal = document.getElementById('paymentModal');
    const transactionIdInput = document.getElementById('transactionId');
    
    modal.classList.add('hidden');
    transactionIdInput.value = '';
}

// Confirm payment with transaction ID
function confirmPayment() {
    const transactionId = document.getElementById('transactionId').value.trim();
    
    if (!transactionId) {
        alert('Please enter the transaction ID');
        return;
    }
    
    if (transactionId.length < 6) {
        alert('Please enter a valid transaction ID');
        return;
    }
    
    // Close payment modal
    closePaymentModal();
    
    // Process the payment
    const paymentResponse = {
        razorpay_payment_id: transactionId,
        transaction_id: transactionId
    };
    
    handlePaymentSuccess(window.currentFormData, window.currentFee, paymentResponse, window.currentRegistrationId);
}

// Handle payment success
async function handlePaymentSuccess(formData, fee, paymentResponse, registrationId) {
    // Show loading
    showLoadingMessage();
    
    // Prepare data for submission
    const submissionData = {
        ...formData,
        registrationId: registrationId,
        paymentId: paymentResponse.razorpay_payment_id,
        transactionId: paymentResponse.transaction_id,
        paymentStatus: 'Success',
        feeAmount: fee.amount,
        feeCurrency: formData.candidateType === 'Indian' ? 'INR' : 'USD',
        timestamp: new Date().toISOString()
    };
    
    // Submit to backend (Google Sheets + Drive + Email)
    try {
        // Use the submitToBackend function from backend-integration.js
        const result = await window.submitToBackend(submissionData);
        showSuccessMessage(registrationId);
    } catch (error) {
        console.error('Error processing application:', error);
        hideLoadingMessage();
        
        // Show a better error modal instead of alert
        showErrorModal(error, paymentResponse.transaction_id);
    }
}

// Show loading message
function showLoadingMessage() {
    // Create loading overlay
    const loadingOverlay = document.createElement('div');
    loadingOverlay.id = 'loadingOverlay';
    loadingOverlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    loadingOverlay.innerHTML = `
        <div class="bg-white rounded-lg p-8 text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <h3 class="text-lg font-semibold mb-2">Processing Your Application</h3>
            <p class="text-gray-600">Please wait while we process your registration...</p>
        </div>
    `;
    document.body.appendChild(loadingOverlay);
}

// Backend integration is now handled in backend-integration.js
// The submitToBackend function handles all backend operations

// Show error message in a proper modal
function showErrorModal(error, transactionId) {
    hideLoadingMessage();
    
    // Determine specific error message
    let errorTitle = 'Error Processing Application';
    let errorMessage = '';
    
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        errorTitle = 'Network Connection Issue';
        errorMessage = 'Please check your internet connection and try again.';
    } else if (error.message.includes('HTTP error! status: 403')) {
        errorTitle = 'Permission Denied';
        errorMessage = 'Please check if the Google Apps Script is properly deployed and accessible.';
    } else if (error.message.includes('HTTP error! status: 404')) {
        errorTitle = 'Service Not Found';
        errorMessage = 'Google Apps Script URL not found. Please verify the URL in config.js is correct.';
    } else if (error.message.includes('HTTP error! status: 500')) {
        errorTitle = 'Server Error';
        errorMessage = 'Server error in Google Apps Script. Please check the script logs.';
    } else if (error.message.includes('CORS')) {
        errorTitle = 'Cross-Origin Request Blocked';
        errorMessage = 'Make sure the Google Apps Script is deployed correctly.';
    } else {
        errorMessage = error.message;
    }
    
    // Create error overlay
    const errorOverlay = document.createElement('div');
    errorOverlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    errorOverlay.innerHTML = `
        <div class="bg-white rounded-lg p-8 text-center max-w-md">
            <div class="text-red-500 text-6xl mb-4">⚠</div>
            <h3 class="text-2xl font-bold text-gray-800 mb-2">${errorTitle}</h3>
            <p class="text-gray-600 mb-4">${errorMessage}</p>
            <div class="bg-gray-100 p-4 rounded-md mb-4">
                <p class="text-sm text-gray-700">
                    <strong>Transaction ID:</strong> ${transactionId}
                </p>
                <p class="text-xs text-gray-500 mt-2">
                    Please save this Transaction ID and contact support if the issue persists.
                </p>
            </div>
            <div class="flex gap-3">
                <button onclick="this.closest('.fixed').remove()" 
                        class="flex-1 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600">
                    Close
                </button>
                <button onclick="location.reload()" 
                        class="flex-1 px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">
                    Try Again
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(errorOverlay);
}

function hideLoadingMessage() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.remove();
    }
}

function showSuccessMessage(registrationId) {
    hideLoadingMessage();
    
    // Create success overlay
    const successOverlay = document.createElement('div');
    successOverlay.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    successOverlay.innerHTML = `
        <div class="bg-white rounded-lg p-8 text-center max-w-md">
            <div class="text-green-500 text-6xl mb-4">✓</div>
            <h3 class="text-2xl font-bold text-gray-800 mb-2">Registration Successful!</h3>
            <p class="text-gray-600 mb-4">Your registration ID is: <strong>${registrationId}</strong></p>
            <p class="text-sm text-gray-500 mb-6">
                Your registration has been saved to Google Sheets and files uploaded to Google Drive. 
                A confirmation email will be sent shortly.
            </p>
            <button onclick="location.reload()" 
                    class="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 w-full">
                Submit Another Application
            </button>
        </div>
    `;
    document.body.appendChild(successOverlay);
}

// Utility function to format currency
function formatCurrency(amount, currency) {
    if (currency === 'INR') {
        return `₹${amount.toLocaleString('en-IN')}/-`;
    } else {
        return `$${amount}`;
    }
}
