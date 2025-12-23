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
  const subject = `✅ Registration Confirmation - ${data.registrationId} | Karnataka Sangita Samvardhana`;
  const htmlBody = `
    <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f9f9f9; margin: 0; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
          
          <!-- Header -->
          <div style="background: linear-gradient(135deg, #8B5CF6, #6366F1); color: white; text-align: center; padding: 30px 20px;">
            <h1 style="margin: 0; font-size: 28px; font-weight: bold;">Karnataka Sangita Samvardhana</h1>
            <p style="margin: 5px 0 0 0; font-size: 16px; opacity: 0.9;">World Music Centre (WMC)</p>
            <div style="background: rgba(255,255,255,0.2); padding: 10px 20px; border-radius: 20px; margin-top: 15px; display: inline-block;">
              <strong style="font-size: 18px;">📝 Registration Confirmed!</strong>
            </div>
          </div>
          
          <!-- Main Content -->
          <div style="padding: 30px;">
            
            <!-- Greeting -->
            <div style="margin-bottom: 25px;">
              <h2 style="color: #8B5CF6; margin: 0 0 10px 0;">Dear ${data.candidateName},</h2>
              <p style="margin: 0; color: #666; font-size: 16px;">
                Congratulations! Your registration for the Karnataka Sangita Samvardhana examination has been successfully completed.
              </p>
            </div>
            
            <!-- Registration Details -->
            <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid #8B5CF6;">
              <h3 style="color: #8B5CF6; margin: 0 0 20px 0; font-size: 18px;">📋 Registration Details</h3>
              <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; border-bottom: 1px dotted #ddd; font-weight: bold; width: 50%;">Registration ID:</td><td style="padding: 8px 0; border-bottom: 1px dotted #ddd;">${data.registrationId}</td></tr>
                <tr><td style="padding: 8px 0; border-bottom: 1px dotted #ddd; font-weight: bold;">Candidate Name:</td><td style="padding: 8px 0; border-bottom: 1px dotted #ddd;">${data.candidateName}</td></tr>
                <tr><td style="padding: 8px 0; border-bottom: 1px dotted #ddd; font-weight: bold;">Examination Level:</td><td style="padding: 8px 0; border-bottom: 1px dotted #ddd;">${data.examLevel}</td></tr>
                <tr><td style="padding: 8px 0; border-bottom: 1px dotted #ddd; font-weight: bold;">Examination Type:</td><td style="padding: 8px 0; border-bottom: 1px dotted #ddd;">${data.examType}</td></tr>
                ${data.instrumentType ? `<tr><td style="padding: 8px 0; border-bottom: 1px dotted #ddd; font-weight: bold;">Instrument:</td><td style="padding: 8px 0; border-bottom: 1px dotted #ddd;">${data.instrumentType}</td></tr>` : ''}
                <tr><td style="padding: 8px 0; border-bottom: 1px dotted #ddd; font-weight: bold;">Transaction ID:</td><td style="padding: 8px 0; border-bottom: 1px dotted #ddd;">${data.transactionId || data.paymentId}</td></tr>
                <tr><td style="padding: 8px 0; font-weight: bold;">Fee Paid:</td><td style="padding: 8px 0; color: #059669; font-weight: bold; font-size: 16px;">${formatCurrency(data.feeAmount, data.feeCurrency)} ✓</td></tr>
              </table>
            </div>
            
            <!-- Important Information -->
            <div style="background: #e7f3ff; padding: 25px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid #0066cc;">
              <h3 style="color: #0066cc; margin: 0 0 15px 0; font-size: 18px;">📌 Important Information</h3>
              <ul style="margin: 0; padding-left: 20px; color: #333;">
                <li style="margin-bottom: 8px;"><strong>Save this email</strong> and the attached PDF documents for your records</li>
                <li style="margin-bottom: 8px;"><strong>Print and bring</strong> the registration certificate on the day of examination</li>
                <li style="margin-bottom: 8px;"><strong>Arrive 30 minutes early</strong> at the examination center</li>
                <li style="margin-bottom: 8px;"><strong>Carry a valid photo ID</strong> along with your registration certificate</li>
                <li style="margin-bottom: 8px;"><strong>Follow the dress code</strong> and examination guidelines strictly</li>
                <li style="margin-bottom: 8px;"><strong>No electronic devices</strong> or written material allowed in the examination hall</li>
              </ul>
            </div>
            
            <!-- Attachments Info -->
            <div style="background: #fff3cd; padding: 20px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid #856404;">
              <h4 style="color: #856404; margin: 0 0 10px 0;">📎 Attached Documents</h4>
              <p style="margin: 0; color: #856404; font-size: 14px;">
                • <strong>Payment Receipt</strong> - Proof of payment for your records<br>
                • <strong>Registration Certificate</strong> - Must be presented on examination day
              </p>
            </div>
            
          </div>
          
          <!-- Contact Section -->
          <div style="background: #f1f5f9; padding: 25px; border-top: 3px solid #8B5CF6;">
            <h3 style="color: #8B5CF6; margin: 0 0 15px 0; text-align: center; font-size: 18px;">📞 Contact Information</h3>
            <div style="background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); text-align: center;">
              <p style="margin: 0 0 10px 0; color: #333;">For any queries, please contact us at:</p>
              <p style="margin: 0; color: #8B5CF6; font-weight: bold;">${CONFIG.FROM_EMAIL}</p>
            </div>
          </div>
          
          <!-- Footer -->
          <div style="background: #333; color: white; text-align: center; padding: 20px;">
            <p style="margin: 0 0 10px 0; font-size: 14px; font-weight: 500;">Karnataka Sangita Samvardhana - World Music Centre</p>
            <p style="margin: 0; font-size: 12px; opacity: 0.8;">
              This is an automated email. Please do not reply to this email. For queries, use the contact information provided above.
            </p>
            <div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #555;">
              <p style="margin: 0; font-size: 11px; opacity: 0.7;">Email sent on ${new Date().toLocaleString()}</p>
            </div>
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
  Logger.log(`Enhanced confirmation email sent to ${data.emailId} for registration ${data.registrationId}`);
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
          body { font-family: Arial, sans-serif; margin: 40px; line-height: 1.4; }
          .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #8B5CF6; padding-bottom: 20px; }
          .title { color: #8B5CF6; font-size: 26px; font-weight: bold; margin-bottom: 5px; }
          .subtitle { color: #666; font-size: 20px; margin-bottom: 10px; }
          .org-subtitle { color: #333; font-size: 14px; font-weight: 500; }
          .receipt-info { background: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px; }
          .row { display: flex; justify-content: space-between; margin: 10px 0; border-bottom: 1px dotted #ddd; padding-bottom: 8px; }
          .label { font-weight: bold; width: 45%; }
          .value { width: 50%; text-align: right; }
          .footer { margin-top: 40px; text-align: center; color: #666; font-size: 12px; border-top: 1px solid #ddd; padding-top: 20px; }
          .payment-status { color: green; font-weight: bold; font-size: 16px; }
          .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); 
                      opacity: 0.1; font-size: 72px; font-weight: bold; color: #8B5CF6; z-index: -1; }
        </style>
      </head>
      <body>
        <div class="watermark">KSS RECEIPT</div>
        
        <div class="header">
          <div class="title">Karnataka Sangita Samvardhana</div>
          <div class="org-subtitle">World Music Centre (WMC)</div>
          <div class="subtitle">Payment Receipt</div>
        </div>
        
        <div class="receipt-info">
          <div class="row">
            <span class="label">Registration ID:</span>
            <span class="value">${data.registrationId}</span>
          </div>
          <div class="row">
            <span class="label">Receipt Date:</span>
            <span class="value">${new Date(data.timestamp).toLocaleDateString()}</span>
          </div>
          <div class="row">
            <span class="label">Candidate Name:</span>
            <span class="value">${data.candidateName}</span>
          </div>
          <div class="row">
            <span class="label">Phone Number:</span>
            <span class="value">${data.phoneNumber}</span>
          </div>
          <div class="row">
            <span class="label">Email Address:</span>
            <span class="value">${data.emailId}</span>
          </div>
          <div class="row">
            <span class="label">Examination Level:</span>
            <span class="value">${data.examLevel}</span>
          </div>
          <div class="row">
            <span class="label">Examination Type:</span>
            <span class="value">${data.examType}</span>
          </div>
          ${data.instrumentType ? `<div class="row"><span class="label">Instrument:</span><span class="value">${data.instrumentType}</span></div>` : ''}
          <div class="row">
            <span class="label">Transaction ID:</span>
            <span class="value">${data.transactionId || data.paymentId}</span>
          </div>
          <div class="row">
            <span class="label">Amount Paid:</span>
            <span class="value" style="font-weight: bold; font-size: 16px;">${formatCurrency(data.feeAmount, data.feeCurrency)}</span>
          </div>
          <div class="row">
            <span class="label">Payment Status:</span>
            <span class="value payment-status">SUCCESS ✓</span>
          </div>
        </div>
        
        <div class="footer">
          <p><strong>Important Notice:</strong> This is a computer generated receipt and does not require signature.</p>
          <p>Keep this receipt for your records and present it on examination day if required.</p>
          <p>For any queries regarding your registration, please contact us at: ${CONFIG.FROM_EMAIL}</p>
          <p style="margin-top: 15px; font-size: 11px;">Generated on: ${new Date().toLocaleString()}</p>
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
            margin: 30px; 
            text-align: center; 
            background: #fafafa;
          }
          .certificate {
            border: 5px double #8B5CF6;
            padding: 40px;
            margin: 20px;
            background: linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%);
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
            position: relative;
          }
          .watermark {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            opacity: 0.05;
            font-size: 120px;
            font-weight: bold;
            color: #8B5CF6;
            z-index: 0;
          }
          .content {
            position: relative;
            z-index: 1;
          }
          .org-header {
            border-bottom: 3px solid #8B5CF6;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .title { 
            color: #8B5CF6; 
            font-size: 32px; 
            font-weight: bold; 
            margin-bottom: 5px;
          }
          .org-subtitle {
            color: #333;
            font-size: 18px;
            margin-bottom: 10px;
            font-weight: 500;
          }
          .subtitle { 
            color: #666; 
            font-size: 24px; 
            margin-bottom: 20px;
            text-decoration: underline;
          }
          .certificate-text {
            font-size: 16px;
            line-height: 1.8;
            margin: 30px 0;
            text-align: justify;
          }
          .candidate-name {
            font-size: 28px;
            font-weight: bold;
            color: #8B5CF6;
            text-decoration: underline;
            margin: 20px 0;
          }
          .details {
            text-align: left;
            margin: 30px auto;
            font-size: 14px;
            max-width: 500px;
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            border: 1px solid #e9ecef;
          }
          .details-row {
            display: flex;
            justify-content: space-between;
            margin: 8px 0;
            border-bottom: 1px dotted #ccc;
            padding-bottom: 5px;
          }
          .signature-section {
            margin-top: 50px;
            display: flex;
            justify-content: space-between;
            padding: 0 50px;
          }
          .signature-box {
            text-align: center;
            width: 200px;
          }
          .signature-line {
            border-top: 2px solid #333;
            margin: 30px 0 10px 0;
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="watermark">CERTIFICATE</div>
          <div class="content">
            <div class="org-header">
              <div class="title">Karnataka Sangita Samvardhana</div>
              <div class="org-subtitle">World Music Centre (WMC)</div>
              <div class="subtitle">Examination Registration Certificate</div>
            </div>
            
            <div class="certificate-text">
              This is to certify that<br><br>
              <div class="candidate-name">${data.candidateName}</div>
              has successfully registered for the <strong>${data.examLevel}</strong> level 
              <strong>${data.examType}</strong> examination conducted by Karnataka Sangita Samvardhana, 
              World Music Centre (WMC).
            </div>
            
            <div class="details">
              <div class="details-row">
                <strong>Registration ID:</strong> <span>${data.registrationId}</span>
              </div>
              <div class="details-row">
                <strong>Date of Registration:</strong> <span>${new Date(data.timestamp).toLocaleDateString()}</span>
              </div>
              <div class="details-row">
                <strong>Phone Number:</strong> <span>${data.phoneNumber}</span>
              </div>
              <div class="details-row">
                <strong>Email Address:</strong> <span>${data.emailId}</span>
              </div>
              <div class="details-row">
                <strong>Examination Level:</strong> <span>${data.examLevel}</span>
              </div>
              <div class="details-row">
                <strong>Performance Type:</strong> <span>${data.examType}</span>
              </div>
              ${data.instrumentType ? `<div class="details-row"><strong>Instrument:</strong> <span>${data.instrumentType}</span></div>` : ''}
              <div class="details-row">
                <strong>Guru/Institution:</strong> <span>${data.guruInstitution}</span>
              </div>
              <div class="details-row">
                <strong>Transaction ID:</strong> <span>${data.transactionId || data.paymentId}</span>
              </div>
            </div>
            
            <div class="certificate-text" style="margin-top: 30px; font-size: 13px; color: #666; background: #fff3cd; padding: 15px; border-radius: 8px; border: 1px solid #ffeaa7;">
              <strong>Important:</strong> This certificate is valid for the examination session and must be presented 
              at the examination center along with a valid photo ID. Candidates must adhere to the dress code 
              and examination guidelines as specified by Karnataka Sangita Samvardhana.
            </div>
            
            <div class="signature-section">
              <div class="signature-box">
                <div class="signature-line"></div>
                <div><strong>Registrar</strong></div>
                <div style="font-size: 11px; color: #666;">Karnataka Sangita Samvardhana</div>
              </div>
              <div class="signature-box">
                <div class="signature-line"></div>
                <div><strong>Date: ${new Date().toLocaleDateString()}</strong></div>
                <div style="font-size: 11px; color: #666;">Issue Date</div>
              </div>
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
