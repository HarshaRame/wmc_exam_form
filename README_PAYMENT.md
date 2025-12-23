# Payment QR Code Setup

## Required File: payment.jpeg

You need to place a file named `payment.jpeg` in the same directory as your HTML files. This should be your UPI payment QR code image.

### QR Code Requirements:
- **File name**: Must be exactly `payment.jpeg` (case sensitive)
- **Format**: JPEG image
- **Size**: Recommended 500x500 pixels or larger for clear scanning
- **Content**: Your UPI QR code for receiving payments

### Current UPI ID Setting:
The system is currently configured to show UPI ID: `kssinfo.wmc@paytm`

### To Update UPI ID:
1. Open `examination-form.html`
2. Find the line with `kssinfo.wmc@paytm`
3. Replace with your UPI ID

### Payment Flow:
1. User fills the registration form
2. System shows payment modal with your QR code
3. User scans QR code and makes payment via their UPI app
4. User enters the transaction ID from their payment app
5. System processes the registration with the transaction ID

### File Structure:
```
HWA/
├── examination-form.html
├── app.js
├── backend-integration.js
├── config.js
├── google-apps-script.js
├── payment.jpeg          ← Your QR code image goes here
└── README.md
```

### Testing:
- Use a test QR code during development
- Test with small amounts first
- Verify transaction IDs are being captured correctly