/**
 * Google Apps Script behind the contact form.
 *
 * It saves each message to the Google Sheet and emails it to RECEIVER_EMAIL.
 * It never emails the address typed into the form: anyone can type any address
 * there, so a "thank you" copy would let strangers send spam from this account.
 *
 * To update the live script:
 * 1. Open the Google Sheet, then Extensions > Apps Script.
 * 2. Note the receiver address in the old code, then replace the code with this
 *    file and set RECEIVER_EMAIL below to the address that should get messages.
 * 3. Save, then Deploy > Manage deployments > Edit (pencil) > Version: New
 *    version > Deploy. This keeps the same web address, so the site needs no
 *    change. "New deployment" would create a different address.
 *
 * First-time setup: Deploy > New deployment > Web app, Execute as "Me", Who has
 * access "Anyone". Put the web app URL in VITE_GOOGLE_SCRIPT_URL or Contact.jsx.
 */

var RECEIVER_EMAIL = "vatsalpandya2007@gmail.com";
var MAX_PER_HOUR = 20;
var LIMITS = { name: 100, email: 254, subject: 200, message: 5000 };

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    // People never see this field, so only bots fill it in.
    if (data.leave_blank) return reply("success", "Message received.");

    var name = clean(data.name, LIMITS.name).replace(/\s+/g, " ");
    var email = clean(data.email, LIMITS.email);
    var subject = clean(data.subject, LIMITS.subject).replace(/\s+/g, " ") || "Contact form enquiry";
    var message = clean(data.message, LIMITS.message);

    if (!name || !message || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
      return reply("error", "Please check your name, email and message.");
    }

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      if (isOverLimit()) return reply("error", "Too many messages right now.");
      saveToSheet([name, email, subject, message]);
    } finally {
      lock.releaseLock();
    }

    MailApp.sendEmail({
      to: RECEIVER_EMAIL,
      replyTo: email,
      subject: "New Contact Submission: " + subject,
      body:
        "You have a new inquiry from your portfolio contact form:\n\n" +
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        "Subject: " + subject + "\n\n" +
        "Message:\n" + message
    });

    return reply("success", "Message received.");
  } catch (error) {
    // Details go to the private log, not to whoever sent the request.
    console.error(error);
    return reply("error", "The message could not be sent.");
  }
}

function doGet() {
  return reply("success", "Contact form is active.");
}

function clean(value, maxLength) {
  return String(value == null ? "" : value).trim().slice(0, maxLength);
}

function isOverLimit() {
  var cache = CacheService.getScriptCache();
  var key = "sent-" + Math.floor(Date.now() / 3600000);
  var count = Number(cache.get(key)) || 0;
  if (count >= MAX_PER_HOUR) return true;
  cache.put(key, String(count + 1), 3600);
  return false;
}

function saveToSheet(values) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Timestamp", "Name", "Email", "Subject", "Message"]);
    sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#ffe5b4");
    sheet.setFrozenRows(1);
  }
  // The leading apostrophe makes Sheets store text, so "=..." can't run as a formula.
  sheet.appendRow([new Date()].concat(values.map(function (value) { return "'" + value; })));
}

function reply(result, message) {
  return ContentService
    .createTextOutput(JSON.stringify({ result: result, message: message }))
    .setMimeType(ContentService.MimeType.JSON);
}
