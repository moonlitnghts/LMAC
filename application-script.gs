// Job applications for lmaccustoms.com.
// Put the Turnstile SECRET key in Project Settings > Script properties as TURNSTILE_SECRET.
const SEND_TO = "office@lmaccustoms.com";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const check = JSON.parse(UrlFetchApp.fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "post",
        payload: {
          secret: PropertiesService.getScriptProperties().getProperty("TURNSTILE_SECRET"),
          response: data.token
        }
      }).getContentText());
    const hosts = ["lmaccustoms.com", "www.lmaccustoms.com"];
    if (!check.success || hosts.indexOf(check.hostname) === -1) return reply(false);

    const mail = {
      to: SEND_TO,
      subject: String(data.subject).slice(0, 200),
      body: data.fields.map(function (f) { return f[0] + ": " + f[1]; }).join("\n\n")
    };
    if (data.email) mail.replyTo = data.email;
    if (data.file) {
      mail.attachments = [Utilities.newBlob(
        Utilities.base64Decode(data.file.data),
        data.file.type || "application/octet-stream",
        data.file.name)];
    }
    MailApp.sendEmail(mail);
    return reply(true);
  } catch (err) {
    console.error(err);
    return reply(false);
  }
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
