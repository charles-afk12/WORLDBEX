// Salespersons take turns. Area agents are matched by location.
const SALES = ['Jessica', 'Anally'];
const AREA_AGENT = {'North Luzon':'Michael','South Luzon':'Romell','NCR':'Romell','Visayas':'Mike','Mindanao':'Mike'};
// Add emails to send an alert for each new lead. Leave blank for no email.
const EMAILS = {Jessica:'', Anally:'', Michael:'', Romell:'', Mike:''};
const TO_AREA_AGENT = ['Become a dealer', 'Wholesale / bulk orders'];
const TO_SALES = ['Buy to resell', 'Buy for own use or projects'];
const HEADERS = ['Ref No','Registered','Name','Mobile','Email','Company','Area','City / Province','Occupation',
  'Looking for','Brands','Products','Timeline','Lead type','Priority','Assigned to','Follow-up status','Date contacted','Remarks'];
const STATUSES = ['New','Contacted','Quotation sent','Closed','Not interested','No follow-up needed'];

function route(d, salesCount) {
  if (TO_AREA_AGENT.indexOf(d.purpose) > -1)
    return {type:'Dealer / Wholesale', priority:'Hot', agent:AREA_AGENT[d.area] || 'UNASSIGNED'};
  if (TO_SALES.indexOf(d.purpose) > -1)
    return {type:'Retail / Resell', priority:d.timeline === 'This month' ? 'Hot' : 'Warm', agent:SALES[salesCount % SALES.length]};
  return {type:'General', priority:'Low', agent:''};
}

// Run this once from the editor before the expo.
function setup() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheetByName('Leads') || ss.insertSheet('Leads');
  sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold').setBackground('#111111').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  sh.getRange('Q2:Q').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
  sh.getRange('R2:R').setDataValidation(SpreadsheetApp.newDataValidation().requireDate().build()).setNumberFormat('mmm d, yyyy');

  const sum = ss.getSheetByName('Summary') || ss.insertSheet('Summary');
  sum.clear();
  const rows = [['Agent','Total leads','Still New','Closed']];
  SALES.concat(['Michael','Romell','Mike']).forEach(function (a, i) {
    const r = i + 2;
    rows.push([a, '=COUNTIF(Leads!P:P,A'+r+')', '=COUNTIFS(Leads!P:P,A'+r+',Leads!Q:Q,"New")', '=COUNTIFS(Leads!P:P,A'+r+',Leads!Q:Q,"Closed")']);
  });
  rows.push(['','','','']);
  rows.push(['All registrations','=COUNTA(Leads!A2:A)','','']);
  rows.push(['General (no follow-up)','=COUNTIF(Leads!N:N,"General")','','']);
  sum.getRange(1, 1, rows.length, 4).setValues(rows);
  sum.getRange('A1:D1').setFontWeight('bold');
  sum.autoResizeColumns(1, 4);
}

// Stops typed text from being read as a formula and keeps leading zeros.
function safe(v) {
  v = String(v || '').slice(0, 200);
  return /^[=+\-@0]/.test(v) ? "'" + v : v;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let d, r;
  try {
    d = JSON.parse(e.postData.contents);
    const sh = SpreadsheetApp.getActive().getSheetByName('Leads');
    const last = sh.getLastRow();
    const rows = last > 1 ? sh.getRange(2, 1, last - 1, HEADERS.length).getValues() : [];
    if (rows.some(function (x) { return x[0] === d.id; })) return reply({ok:true});
    r = route(d, rows.filter(function (x) { return x[13] === 'Retail / Resell'; }).length);
    sh.appendRow([safe(d.id), new Date(d.time), safe(d.name), safe(d.mobile), safe(d.email), safe(d.company), safe(d.area),
      safe(d.city), safe(d.occupation), safe(d.purpose), safe(d.brands), safe(d.products), safe(d.timeline),
      r.type, r.priority, r.agent, r.agent ? 'New' : 'No follow-up needed', '', '']);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  // The lead is already saved, so a failed email must not cause an error.
  try {
    if (EMAILS[r.agent]) MailApp.sendEmail(EMAILS[r.agent], 'New ' + r.priority + ' lead: ' + d.name,
      [d.id, d.name, d.mobile, d.city + ', ' + d.area, d.purpose, d.products, d.timeline].join('\n'));
  } catch (err) { console.error(err); }
  return reply({ok:true});
}
