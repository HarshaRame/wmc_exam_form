/**
 * Google Apps Script for Karnataka Sangita Samvardhana Examination Registration
 * This script handles form submissions, file uploads, and email notifications
 */

// Configuration
const CONFIG = {
  SPREADSHEET_ID: '1hyveayRsI0swtIP8bZ1ldkoipngDGNN0u-R6qJtqM5c', // Replace with your Google Sheets ID
  DRIVE_FOLDER_ID: '1zyYvwhXVcMzZXfrJPeidFIdO5q0PzbJL', // Replace with your Google Drive folder ID
  EMAIL_TEMPLATE_DOC_ID: 'YOUR_EMAIL_TEMPLATE_DOC_ID', // Replace with your email template Google Doc ID
  FROM_EMAIL: 'kssinfo.wmc@gmail.com' // Replace with your email
};

/**
 * Handle GET requests for connectivity testing
 */
function doGet(e) {
  try {
    // Add CORS headers
    const output = ContentService
      .createTextOutput(JSON.stringify({
        status: 'success',
        message: 'Google Apps Script is accessible and working',
        timestamp: new Date().toISOString(),
        testMode: true
      }))
      .setMimeType(ContentService.MimeType.JSON);
    
    return output;
  } catch (error) {
    Logger.log('Error in doGet: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: 'doGet function error: ' + error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Main function to handle form submission
 */
function doPost(e) {
  try {
    Logger.log('Received POST request');
    Logger.log('Request contents: ' + e.postData.contents);
    
    const data = JSON.parse(e.postData.contents);
    Logger.log('Parsed data: ' + JSON.stringify(data));
    
    // Check if this is a test request
    if (data.registrationId === 'TEST123') {
      Logger.log('Processing test request');
      return ContentService
        .createTextOutput(JSON.stringify({
          status: 'success',
          message: 'Test POST request successful',
          registrationId: data.registrationId,
          timestamp: new Date().toISOString()
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    // Regular form submission processing
    if (!data.files || !data.registrationId || data.registrationId === 'TEST123') {
      throw new Error('Invalid submission data: missing required fields');
    }
    
    // Upload files to Drive
    const fileUrls = uploadFilesToDrive(data.files, data.registrationId);
    Logger.log('Files uploaded successfully');
    
    // Add data to Google Sheets
    const sheetResponse = addToGoogleSheets(data, fileUrls);
    Logger.log('Data added to sheets successfully');
    
    // Send confirmation email
    sendConfirmationEmail(data, fileUrls);
    Logger.log('Confirmation email sent successfully');
    
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'success',
        registrationId: data.registrationId,
        message: 'Registration completed successfully'
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('Error in doPost: ' + error.toString());
    Logger.log('Error stack: ' + error.stack);
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: 'Server error: ' + error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Upload files to Google Drive
 */
function uploadFilesToDrive(files, registrationId) {
  if (!files || Object.keys(files).length === 0) {
    Logger.log('No files provided for upload - all uploads are optional');
    return {};
  }
  
  // Only create folder if there are files to upload
  const hasFiles = files.photo || files.addressProof || files.candidateSignature;
  if (!hasFiles) {
    Logger.log('No files to upload - proceeding without file storage');
    return {};
  }
  
  const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  const candidateFolder = folder.createFolder(`${registrationId}_Files`);
  
  const fileUrls = {};
  
  // Upload photo (optional)
  if (files.photo) {
    Logger.log('Uploading candidate photo...');
    const photoBlob = Utilities.newBlob(
      Utilities.base64Decode(files.photo.data), 
      files.photo.mimeType, 
      `${registrationId}_photo.${files.photo.extension}`
    );
    const photoFile = candidateFolder.createFile(photoBlob);
    photoFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    fileUrls.photo = photoFile.getUrl();
    Logger.log('Photo uploaded successfully');
  } else {
    Logger.log('No photo uploaded (optional)');
  }
  
  // Upload address proof (optional)
  if (files.addressProof) {
    Logger.log('Uploading address proof...');
    const addressProofBlob = Utilities.newBlob(
      Utilities.base64Decode(files.addressProof.data), 
      files.addressProof.mimeType, 
      `${registrationId}_address_proof.${files.addressProof.extension}`
    );
    const addressProofFile = candidateFolder.createFile(addressProofBlob);
    addressProofFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    fileUrls.addressProof = addressProofFile.getUrl();
    Logger.log('Address proof uploaded successfully');
  } else {
    Logger.log('No address proof uploaded (optional)');
  }
  
  // Upload candidate signature (optional)
  if (files.candidateSignature) {
    Logger.log('Uploading candidate signature...');
    const signatureBlob = Utilities.newBlob(
      Utilities.base64Decode(files.candidateSignature.data), 
      files.candidateSignature.mimeType, 
      `${registrationId}_signature.${files.candidateSignature.extension}`
    );
    const signatureFile = candidateFolder.createFile(signatureBlob);
    signatureFile.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    fileUrls.candidateSignature = signatureFile.getUrl();
    Logger.log('Candidate signature uploaded successfully');
  } else {
    Logger.log('No candidate signature uploaded (optional)');
  }
  
  return fileUrls;
}

/**
 * Add data to Google Sheets
 */
function addToGoogleSheets(data, fileUrls) {
  const spreadsheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = spreadsheet.getActiveSheet();
  
  // Check if headers exist, if not add them
  if (sheet.getLastRow() === 0) {
    const headers = [
      'Registration ID', 'Timestamp', 'Candidate Name', 'Date of Birth', 'Age',
      'Address', 'Phone Number', 'Email ID', 'Exam Level', 'Type (Instrumental/Vocal)',
      'Instrument Type', 'Guru/Institution', 'Photo URL', 'Address Proof URL',
      'Candidate Signature URL', 'Parent Signature URL', 'Payment Status',
      'Transaction ID', 'Declaration Accepted'
    ];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    
    // Format header row
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground('#8B5CF6');
    headerRange.setFontColor('white');
    headerRange.setFontWeight('bold');
  }
  
  // Add new row
  const newRow = [
    data.registrationId,
    new Date(data.timestamp),
    data.candidateName,
    data.dateOfBirth,
    data.age,
    data.address,
    data.phoneNumber,
    data.emailId,
    data.examLevel,
    data.examType,
    data.instrumentType || '',
    data.guruInstitution,
    fileUrls.photo || '',
    fileUrls.addressProof || '',
    fileUrls.candidateSignature || '',
    '', // Parent signature URL (not implemented in form)
    data.paymentStatus,
    data.transactionId || data.paymentId, // Use transaction ID for QR code payments
    data.declaration ? 'Yes' : 'No'
  ];
  
  const lastRow = sheet.getLastRow();
  sheet.getRange(lastRow + 1, 1, 1, newRow.length).setValues([newRow]);
  
  // Auto-resize columns
  sheet.autoResizeColumns(1, newRow.length);
  
  return { success: true, row: lastRow + 1 };
}

/**
 * Send confirmation email with receipt and certificate
 */
function sendConfirmationEmail(data, fileUrls) {
  // Generate PDF receipt
  const receiptPdf = generateReceiptPDF(data);
  
  // Generate registration certificate
  const certificatePdf = generateCertificatePDF(data);
  
  // Email content
  const subject = `Registration Confirmation - ${data.registrationId}`;
  const htmlBody = `
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #8B5CF6;">Karnataka Sangita Samvardhana</h1>
            <h2 style="color: #666;">Examination Registration Confirmation</h2>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #8B5CF6; margin-top: 0;">Registration Details</h3>
            <p><strong>Registration ID:</strong> ${data.registrationId}</p>
            <p><strong>Candidate Name:</strong> ${data.candidateName}</p>
            <p><strong>Examination Level:</strong> ${data.examLevel}</p>
            <p><strong>Examination Type:</strong> ${data.examType}</p>
            ${data.instrumentType ? `<p><strong>Instrument:</strong> ${data.instrumentType}</p>` : ''}
            <p><strong>Transaction ID:</strong> ${data.transactionId || data.paymentId}</p>
            <p><strong>Fee Paid:</strong> ${formatCurrency(data.feeAmount, data.feeCurrency)}</p>
          </div>
          
          <div style="background: #e7f3ff; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #0066cc; margin-top: 0;">Important Information</h3>
            <ul>
              <li>Please save this email and the attached documents for your records</li>
              <li>Bring the registration certificate on the day of examination</li>
              <li>Arrive at the examination center 30 minutes before your scheduled time</li>
              <li>Follow the dress code and examination guidelines</li>
            </ul>
          </div>
          
          <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #856404; margin-top: 0;">Contact Information</h3>
            <p>For any queries, please contact us at:</p>
            <p>Email: ${CONFIG.FROM_EMAIL}</p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
            <p style="color: #666; font-size: 14px;">
              This is an automated email. Please do not reply to this email.
            </p>
          </div>
        </div>
      </body>
    </html>
  `;
  
  // Send email with attachments
  MailApp.sendEmail({
    to: data.emailId,
    subject: subject,
    htmlBody: htmlBody,
    attachments: [receiptPdf, certificatePdf]
  });
  
  // Log the email sent
  Logger.log(`Confirmation email sent to ${data.emailId} for registration ${data.registrationId}`);
}

/**
 * Generate PDF receipt
 */
function generateReceiptPDF(data) {
  // Create HTML content for the receipt
  const receiptHtml = `
    <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; margin: 40px; }
          .header { text-align: center; margin-bottom: 30px; }
          .title { color: #8B5CF6; font-size: 24px; font-weight: bold; }
          .subtitle { color: #666; font-size: 18px; }
          .receipt-info { background: #f8f9fa; padding: 20px; margin: 20px 0; }
          .row { display: flex; justify-content: space-between; margin: 10px 0; }
          .label { font-weight: bold; }
          .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">Karnataka Sangita Samvardhana</div>
          <div class="subtitle">Payment Receipt</div>
        </div>
        
        <div class="receipt-info">
          <div class="row">
            <span class="label">Registration ID:</span>
            <span>${data.registrationId}</span>
          </div>
          <div class="row">
            <span class="label">Date:</span>
            <span>${new Date(data.timestamp).toLocaleDateString()}</span>
          </div>
          <div class="row">
            <span class="label">Candidate Name:</span>
            <span>${data.candidateName}</span>
          </div>
          <div class="row">
            <span class="label">Examination Level:</span>
            <span>${data.examLevel}</span>
          </div>
          <div class="row">
            <span class="label">Examination Type:</span>
            <span>${data.examType}</span>
          </div>
          <div class="row">
            <span class="label">Transaction ID:</span>
            <span>${data.transactionId || data.paymentId}</span>
          </div>
          <div class="row">
            <span class="label">Amount Paid:</span>
            <span>${formatCurrency(data.feeAmount, data.feeCurrency)}</span>
          </div>
          <div class="row">
            <span class="label">Payment Status:</span>
            <span style="color: green; font-weight: bold;">SUCCESS</span>
          </div>
        </div>
        
        <div class="footer">
          <p>This is a computer generated receipt and does not require signature.</p>
          <p>For queries, contact: ${CONFIG.FROM_EMAIL}</p>
        </div>
      </body>
    </html>
  `;
  
  // Convert HTML to PDF
  const blob = Utilities.newBlob(receiptHtml, 'text/html', 'receipt.html');
  const pdf = blob.getAs('application/pdf');
  pdf.setName(`Receipt_${data.registrationId}.pdf`);
  
  return pdf;
}

/**
 * Generate registration certificate PDF
 */
function generateCertificatePDF(data) {
  const certificateHtml = `
    <html>
      <head>
        <style>
          body { 
            font-family: 'Times New Roman', serif; 
            margin: 40px; 
            text-align: center; 
          }
          .certificate {
            border: 5px solid #8B5CF6;
            padding: 40px;
            margin: 20px;
            background: linear-gradient(45deg, #f8f9ff, #ffffff);
          }
          .title { 
            color: #8B5CF6; 
            font-size: 28px; 
            font-weight: bold; 
            margin-bottom: 10px;
          }
          .subtitle { 
            color: #666; 
            font-size: 20px; 
            margin-bottom: 30px;
          }
          .certificate-text {
            font-size: 16px;
            line-height: 1.8;
            margin: 20px 0;
          }
          .candidate-name {
            font-size: 24px;
            font-weight: bold;
            color: #8B5CF6;
            text-decoration: underline;
          }
          .details {
            text-align: left;
            margin: 30px 0;
            font-size: 14px;
          }
          .signature-section {
            margin-top: 50px;
            display: flex;
            justify-content: space-between;
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="title">Karnataka Sangita Samvardhana</div>
          <div class="subtitle">Examination Registration Certificate</div>
          
          <div class="certificate-text">
            This is to certify that<br><br>
            <span class="candidate-name">${data.candidateName}</span><br><br>
            has successfully registered for the <strong>${data.examLevel}</strong> level 
            <strong>${data.examType}</strong> examination.
          </div>
          
          <div class="details">
            <p><strong>Registration ID:</strong> ${data.registrationId}</p>
            <p><strong>Date of Registration:</strong> ${new Date(data.timestamp).toLocaleDateString()}</p>
            <p><strong>Examination Level:</strong> ${data.examLevel}</p>
            <p><strong>Type:</strong> ${data.examType}</p>
            ${data.instrumentType ? `<p><strong>Instrument:</strong> ${data.instrumentType}</p>` : ''}
            <p><strong>Guru/Institution:</strong> ${data.guruInstitution}</p>
            <p><strong>Transaction ID:</strong> ${data.transactionId || data.paymentId}</p>
          </div>
          
          <div class="certificate-text" style="margin-top: 40px; font-size: 14px; color: #666;">
            This certificate is valid for the examination session and must be presented 
            at the examination center along with a valid photo ID.
          </div>
          
          <div class="signature-section">
            <div>
              <div style="border-top: 1px solid #666; width: 200px; margin: 20px 0 5px 0;"></div>
              <div>Registrar</div>
            </div>
            <div>
              <div style="border-top: 1px solid #666; width: 200px; margin: 20px 0 5px 0;"></div>
              <div>Date: ${new Date().toLocaleDateString()}</div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
  
  // Convert HTML to PDF
  const blob = Utilities.newBlob(certificateHtml, 'text/html', 'certificate.html');
  const pdf = blob.getAs('application/pdf');
  pdf.setName(`Certificate_${data.registrationId}.pdf`);
  
  return pdf;
}

/**
 * Utility function to format currency
 */
function formatCurrency(amount, currency) {
  if (currency === 'INR') {
    return `₹${amount.toLocaleString('en-IN')}/-`;
  } else {
    return `$${amount}`;
  }
}

/**
 * Test function to verify setup
 */
function testSetup() {
  try {
    // Test spreadsheet access
    const spreadsheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    Logger.log('Spreadsheet access: OK');
    
    // Test drive folder access
    const folder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
    Logger.log('Drive folder access: OK');
    
    Logger.log('Setup test completed successfully!');
    
  } catch (error) {
    Logger.log('Setup test failed: ' + error.toString());
  }
}
