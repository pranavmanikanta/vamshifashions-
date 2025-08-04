# Vamshi Fashions Interactive Interface

A beautiful, touch-friendly interface for collecting customer preferences in a mall setting.

## Current Status
✅ Interface is fully functional
✅ Data collection is working
❌ Google Sheets integration needs manual setup

## Data Being Collected
The form collects the following data:
- **Timestamp**: When the form was submitted
- **Date of Birth**: Customer's birth date
- **Occasion**: Selected occasion (birthday, wedding, etc.)
- **Shopping For**: Gender/category selection

## To Connect to Google Sheets

### Step 1: Create Google Sheet
1. Go to [Google Sheets](https://sheets.google.com)
2. Create a new sheet named "Vamshi Fashions Customer Data"
3. Add these column headers in row 1:
   - A1: `Timestamp`
   - B1: `Date of Birth`
   - C1: `Occasion`
   - D1: `Shopping For`

### Step 2: Set up Google Apps Script
1. In your Google Sheet, go to `Extensions` → `Apps Script`
2. Delete the default code and paste this:

```javascript
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSheet();
    const data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp,
      data.dateOfBirth,
      data.occasion,
      data.shoppingFor
    ]);
    
    return ContentService
      .createTextOutput(JSON.stringify({success: true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({success: false, error: error.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

3. Save the script (Ctrl+S)
4. Click `Deploy` → `New Deployment`
5. Choose type: `Web app`
6. Execute as: `Me`
7. Who has access: `Anyone`
8. Click `Deploy`
9. **Copy the Web App URL** (it will look like: `https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec`)

### Step 3: Update the Code
1. Open `src/components/VamshiFashions.tsx`
2. Find the `handleSubmit` function
3. Replace the commented code with your actual Google Apps Script URL:

```javascript
const response = await fetch('YOUR_GOOGLE_APPS_SCRIPT_URL_HERE', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(submissionData)
});

if (response.ok) {
  alert('Thank you! Your preferences have been saved.');
} else {
  throw new Error('Failed to save data');
}
```

### Step 4: Test
1. Submit the form
2. Check your Google Sheet - you should see new data appear!

## Current Testing
- Open browser console (F12)
- Submit the form
- You'll see the data that would be sent to Google Sheets

## Features
- ✨ Smooth animations with Framer Motion
- 📱 Touch-friendly design
- 🎨 Beautiful gradient backgrounds
- 📊 Step-by-step progress indicator
- 🎂 Personalized birthday messages
- 📅 Custom date picker styling
- 🎯 Responsive design for all devices

## Tech Stack
- React + TypeScript
- Tailwind CSS
- Framer Motion
- React DatePicker
- Lucide React Icons