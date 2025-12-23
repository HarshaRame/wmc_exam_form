# Karnataka Sangita Samvardhana Examination Registration System
## Google Services Integration

A complete examination registration system with Google Sheets database, Google Drive file storage, and automated email notifications.

## 🚀 Quick Start

1. **Add your QR code** - Place your UPI payment QR code as `payment.jpeg` in the project folder
2. **Setup Google Apps Script** - Follow the setup instructions below
3. **Open `examination-form.html`** in any modern web browser
4. **Start registering candidates!**

## ✨ Features

### Core Functionality
- ✅ **7-Section Registration Form** (Personal Details, Contact Info, Examination Details, Document Upload, Fee Structure, Guidelines, Declaration)
- ✅ **Professional Glass-morphism Design** with elegant styling
- ✅ **File Upload System** (Photo, Address Proof, Signature) with 5MB limit
- ✅ **QR Code Payment Integration** with transaction ID validation
- ✅ **Form Validation** with comprehensive error checking
- ✅ **Responsive Design** works on desktop and mobile

### Google Services Integration
- ✅ **Google Sheets Database** - Automatic data storage with organized columns
- ✅ **Google Drive Storage** - Secure file storage in organized folders
- ✅ **Gmail Notifications** - Automated confirmation emails with PDF receipts
- ✅ **Real-time Sync** - Instant data backup to cloud services
- ✅ **Centralized Management** - Access all data from Google Workspace

## 🔧 Setup Instructions

### Step 1: Prepare QR Code
1. Generate a UPI QR code for your payment account
2. Save it as `payment.jpeg` in the project folder

### Step 2: Google Apps Script Setup

**2.1 Create Apps Script Project**
1. Go to [script.google.com](https://script.google.com)
2. Click "New Project"
3. Name it: "KSS Examination Registration"
4. Copy the entire content from `google-apps-script.js`
5. Paste into the script editor and save

**2.2 Deploy as Web App**
1. Click "Deploy" → "New deployment"
2. Type: "Web app"
3. Execute as: "Me"
4. Who has access: "Anyone"
5. Click "Deploy"
6. **📋 Copy the Web App URL**

### Step 3: Google Sheets Setup
1. Create new Google Sheet: "KSS Registration Data"
2. Copy the Sheet ID from URL (between `/d/` and `/edit`)
3. In Apps Script, update `CONFIG.SPREADSHEET_ID` with your Sheet ID

### Step 4: Google Drive Setup  
1. Create folder in Google Drive: "KSS Registration Files"
2. Right-click folder → "Get link" → Copy folder ID
3. In Apps Script, update `CONFIG.DRIVE_FOLDER_ID` with your folder ID

### Step 5: Update Frontend Configuration
1. Open `config.js`
2. Replace `YOUR_DEPLOYED_WEB_APP_URL_HERE` with your Web App URL from Step 2.2

### Step 6: Grant Permissions
1. In Apps Script, run the `testSetup()` function
2. Grant all requested permissions:
   - Gmail API access
   - Google Drive access  
   - Google Sheets access

### Step 7: Test the System
1. Open `examination-form.html` in browser
2. Fill out test registration
3. Verify:
   - ✅ Data appears in Google Sheets
   - ✅ Files uploaded to Google Drive
   - ✅ Email sent with confirmations

## 🚀 Features

- **Responsive Form Design**: Beautiful card-based layout with Tailwind CSS
- **File Upload System**: Secure document and photo uploads with validation
- **Payment Integration**: Razorpay payment gateway integration
- **Google Sheets Integration**: Automatic data storage in Google Sheets
- **Google Drive Storage**: Secure file storage in organized folders
- **Email Notifications**: Automated confirmation emails with PDF receipts and certificates
- **Form Validation**: Comprehensive client-side and server-side validation
- **Multi-level Examination Support**: Support for Prathama, Dwithiya, Thrithiya, and Unnatha levels
- **International Fee Structure**: Separate pricing for Indian and International candidates

## 📁 File Structure

```
HWA/
├── examination-form.html      # Main registration form
├── app.js                    # Client-side JavaScript functionality
├── backend-integration.js    # Backend communication layer
├── google-apps-script.js     # Google Apps Script backend code
└── README.md                 # This file
```

## 🛠 Setup Instructions

### 1. Prerequisites

- Google Account (for Google Sheets, Drive, and Apps Script)
- Razorpay Account (for payment processing)
- Basic understanding of Google Apps Script

### 2. Google Apps Script Setup

1. **Create New Project**:
   - Go to [script.google.com](https://script.google.com)
   - Click "New Project"
   - Name it "KSS Examination Registration"

2. **Add the Script Code**:
   - Copy the entire content from `google-apps-script.js`
   - Paste it into the script editor
   - Save the project (Ctrl+S)

3. **Deploy as Web App**:
   - Click "Deploy" → "New deployment"
   - Choose type: "Web app"
   - Execute as: "Me"
   - Who has access: "Anyone"
   - Click "Deploy"
   - **Copy the Web App URL** - you'll need this later

### 3. Google Sheets Setup

1. **Create New Sheet**:
   - Create a new Google Sheet
   - Name it "KSS Examination Registrations"
   - Copy the Sheet ID from the URL (the long string between `/d/` and `/edit`)

2. **Update Configuration**:
   - In your Apps Script, update `CONFIG.SPREADSHEET_ID` with your Sheet ID

### 4. Google Drive Setup

1. **Create Storage Folder**:
   - Create a new folder in Google Drive named "KSS Examination Files"
   - Right-click the folder → "Get link" → Copy the folder ID from the URL
   
2. **Update Configuration**:
   - In your Apps Script, update `CONFIG.DRIVE_FOLDER_ID` with your folder ID

### 5. Razorpay Setup

1. **Create Account**:
   - Sign up at [razorpay.com](https://razorpay.com)
   - Complete the verification process

2. **Get API Keys**:
   - Go to Dashboard → Account & Settings → API Keys
   - Generate new API key pair
   - **Copy the Key ID** (starts with `rzp_test_` or `rzp_live_`)

3. **Update Configuration**:
   - In `backend-integration.js`, update `BACKEND_CONFIG.RAZORPAY_KEY_ID`
   - In `examination-form.html`, update the Razorpay key in the `initiatePayment` function

### 6. Final Configuration

1. **Update Backend URL**:
   - In `backend-integration.js`, update `BACKEND_CONFIG.GOOGLE_APPS_SCRIPT_URL` with your deployed Web App URL

2. **Update Email Configuration**:
   - In your Apps Script, update `CONFIG.FROM_EMAIL` with your Gmail address

### 7. Test the Setup

1. **Run Test Function**:
   - In Apps Script, run the `testSetup()` function
   - Check the logs to ensure all connections work

2. **Test Payment Flow**:
   - Use Razorpay test mode initially
   - Test with small amounts

## 💰 Fee Structure Configuration

The system supports different fee structures for Indian and International candidates:

### Indian Candidates (INR)
- Prathama: ₹2,360/-
- Dwithiya: ₹3,540/-
- Thrithiya: ₹5,900/-
- Unnatha: ₹7,080/-

### International Candidates (USD)
- Prathama: $85
- Dwithiya: $125
- Thrithiya: $200
- Unnatha: $250

To modify fees, update the `feeStructures` object in `app.js`.

## 📋 Form Sections

1. **Personal Details**: Name, DOB, Photo upload
2. **Contact Information**: Address, Phone, Email
3. **Examination Details**: Level, Type (Vocal/Instrumental), Guru/Institution
4. **Documents Upload**: Address proof, Signature (max 5MB, PDF/JPG/PNG)
5. **Fee Structure**: Dynamic fee calculation based on candidate type
6. **Important Guidelines**: Examination rules and regulations
7. **Declaration**: Terms acceptance

## 🔄 Workflow

1. **Form Submission**: User fills form and uploads documents
2. **Validation**: Client-side and server-side validation
3. **Payment**: Razorpay integration for fee collection
4. **Data Storage**: Information saved to Google Sheets
5. **File Upload**: Documents uploaded to Google Drive
6. **Email Notification**: Confirmation email with receipt and certificate sent
7. **Registration Complete**: User receives registration ID and confirmation

## 📊 Google Sheets Columns

The system automatically creates the following columns in your Google Sheet:

- Registration ID
- Timestamp
- Candidate Name
- Date of Birth
- Age
- Address
- Phone Number
- Email ID
- Exam Level
- Type (Instrumental/Vocal)
- Instrument Type
- Guru/Institution
- Photo URL
- Address Proof URL
- Candidate Signature URL
- Parent Signature URL
- Payment Status
- Razorpay Payment ID
- Declaration Accepted

## 🔒 Security Features

- File type validation (PDF, JPG, PNG only)
- File size limits (5MB maximum)
- Form validation on both client and server
- Secure payment processing through Razorpay
- Private file storage in Google Drive
- Email notifications for successful registrations

## 🎨 Customization

### Styling
- Uses Tailwind CSS for responsive design
- Modify colors in the `tailwind.config` section
- Custom gradient backgrounds and hover effects

### Form Fields
- Add/remove fields by updating HTML and validation functions
- Modify examination levels in dropdown options
- Update fee structures in the `feeStructures` object

### Email Templates
- Customize email content in the `sendConfirmationEmail` function
- Modify PDF receipt and certificate templates

## 🚀 Deployment

### Development
1. Open `examination-form.html` in a web browser
2. Test all functionality with Razorpay test mode

### Production
1. Switch Razorpay to live mode
2. Update all API keys and URLs
3. Deploy to your web hosting service
4. Test thoroughly with small amounts

## 🆘 Troubleshooting

### Common Issues

1. **Payment Not Working**:
   - Check Razorpay key ID
   - Verify test/live mode settings
   - Check browser console for errors

2. **Files Not Uploading**:
   - Verify Google Drive folder permissions
   - Check file size (must be < 5MB)
   - Ensure correct file types (PDF/JPG/PNG)

3. **Email Not Sending**:
   - Verify Gmail API is enabled
   - Check Apps Script execution permissions
   - Verify email address in configuration

4. **Data Not Saving to Sheets**:
   - Check Google Sheets permissions
   - Verify spreadsheet ID
   - Check Apps Script logs for errors

### Getting Help

1. Check the browser console for JavaScript errors
2. Review Apps Script logs for backend errors
3. Verify all configuration settings
4. Test individual components separately

## 📝 License

This project is provided as-is for educational and commercial use. Please ensure compliance with all applicable regulations regarding payment processing and data storage.

## 🤝 Contributing

Feel free to submit issues and pull requests for improvements and bug fixes.

---

For support, please contact: [your-email@gmail.com]
