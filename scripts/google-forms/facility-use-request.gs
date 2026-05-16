/**
 * Silver Hill Memorial UMC — Facility Use Request Form Builder
 *
 * Run this Google Apps Script once to create the online Facility Use Request
 * form in the running user's Google Drive. The script mirrors the paper form
 * (docs/resources/files/facility-usage-request-form.docx) and adds:
 *   - Built-in email collection (for confirmations & follow-up)
 *   - Conditional sections (set-up details, supervising-adult DOB)
 *   - Required liability waiver acknowledgement
 *   - Required Safe Sanctuary policy acknowledgement (linked to the website)
 *   - Typed-signature field
 *
 * HOW TO RUN
 *   1. Go to https://script.google.com and click "New project".
 *   2. Replace the default Code.gs contents with the contents of this file.
 *   3. Click Save, then select the `createFacilityUseRequestForm` function
 *      from the function dropdown and click Run.
 *   4. Approve the OAuth prompt (Apps Script needs permission to create the
 *      form in your Drive). The script logs the form's edit URL and public
 *      URL when it finishes.
 *   5. Open the edit URL, click "Send" -> embed (<>) tab, copy the iframe
 *      snippet, and paste it into
 *      docs/resources/facility-use-request.md (replacing the placeholder
 *      block beneath the "ZAPIER/GOOGLE FORMS EMBED" comment).
 *
 * RE-RUNNING
 *   Each run creates a NEW form. If you want to update an existing form's
 *   structure, you generally edit the form in the UI rather than re-running
 *   this script (so you don't break the embed). Re-run only when you want a
 *   fresh form, then update the iframe in the MkDocs page.
 */

function createFacilityUseRequestForm() {
  var form = FormApp.create('Silver Hill Memorial UMC — Facility Use Request');

  form.setDescription(
    'Use this form to request use of the Silver Hill Memorial UMC facility. ' +
    'The church office will review your request and contact you to confirm ' +
    'availability, fees, and next steps. A $120.00 deposit is required for ' +
    'all facility use requests (excludes Silver Hill Ministries).\n\n' +
    'Questions? Call 1-864-587-2018 or email silverhillmumc@gmail.com.'
  );

  form.setCollectEmail(true);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage(
    'Thank you for your facility use request. The church office will be in ' +
    'touch within a few business days to confirm availability, fees, and ' +
    'next steps. If you need to reach us in the meantime, call ' +
    '1-864-587-2018 or email silverhillmumc@gmail.com.'
  );

  // -------------------------------------------------------------------------
  // Page 1 — Your information
  // -------------------------------------------------------------------------
  form.addSectionHeaderItem()
    .setTitle('Your information')
    .setHelpText('Tell us who is making this request.');

  form.addMultipleChoiceItem()
    .setTitle('Are you a member of Silver Hill Memorial UMC?')
    .setChoiceValues(['Member', 'Non-member'])
    .setRequired(true);

  form.addTextItem()
    .setTitle('Name of person using the facility')
    .setRequired(true);

  form.addTextItem()
    .setTitle('Primary phone number')
    .setRequired(true);

  form.addTextItem()
    .setTitle('Name of organization')
    .setHelpText('If applicable.')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('Mailing address')
    .setRequired(true);

  form.addTextItem()
    .setTitle('Additional contact name')
    .setHelpText('Optional. A secondary point of contact for this event.')
    .setRequired(false);

  form.addTextItem()
    .setTitle('Additional contact phone')
    .setRequired(false);

  form.addTextItem()
    .setTitle('Affiliated with (church or organization)')
    .setHelpText('If you are submitting on behalf of another church or organization, list it here.')
    .setRequired(false);

  // -------------------------------------------------------------------------
  // Page 2 — Event details
  // -------------------------------------------------------------------------
  form.addPageBreakItem()
    .setTitle('Event details')
    .setHelpText('Tell us about the event.');

  form.addDateItem()
    .setTitle('Date of event')
    .setRequired(true);

  form.addTimeItem()
    .setTitle('Start time')
    .setRequired(true);

  form.addTimeItem()
    .setTitle('End time')
    .setHelpText('Latest end time for any event is 12:00 midnight. ' +
                 'Saturday events in the Sanctuary must end by 2:00 PM.')
    .setRequired(true);

  form.addCheckboxItem()
    .setTitle('Which spaces do you need?')
    .setHelpText('Select all that apply. See the website for the current fee schedule.')
    .setChoiceValues([
      'Sanctuary',
      'Gymnasium',
      'Fellowship Hall',
      'Anderson Cooper',
      'Entire Facility',
      'Small Classroom',
      'Conference Room',
      'Kitchen',
      'Duffie Reception / Lounge',
      'Grounds'
    ])
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Briefly describe your event')
    .setRequired(true);

  // Conditional branch: church set-up needed?
  // We create the destination page first so we can route to it.
  var setupPage = form.addPageBreakItem()
    .setTitle('Set-up details')
    .setHelpText('A $90.00 set-up fee applies when church staff set up tables, chairs, kitchen, sound system, etc.');

  form.addParagraphTextItem()
    .setTitle('Please list everything you need set up')
    .setHelpText('Tables, chairs, sound system, kitchen equipment, etc.')
    .setRequired(true);

  // Page break used as the "skip set-up" destination for the No branch.
  var minorsPage = form.addPageBreakItem()
    .setTitle('Working with minors');

  // The set-up Yes/No question lives on Page 2; it routes to setupPage or
  // minorsPage based on the answer. We must insert it BEFORE setupPage in
  // the form's item ordering, which the API enforces via index manipulation.
  var setupChoice = form.addMultipleChoiceItem()
    .setTitle('Will church staff need to set up the room? ($90.00 set-up fee)')
    .setHelpText('Tables, chairs, sound system, kitchen, etc.')
    .setRequired(true);

  setupChoice.setChoices([
    setupChoice.createChoice('Yes — we need help setting up', setupPage),
    setupChoice.createChoice('No — we will handle set-up ourselves', minorsPage)
  ]);

  // Move the set-up question above the setup page (so it ends Page 2).
  form.moveItem(setupChoice.getIndex(), setupPage.getIndex());

  // -------------------------------------------------------------------------
  // Page 4 — Working with minors (Safe Sanctuary trigger)
  // -------------------------------------------------------------------------
  // (minorsPage already created above.) Add the routing question + the
  // conditional supervisor info page.

  var supervisorPage = form.addPageBreakItem()
    .setTitle('Supervising adult information')
    .setHelpText(
      'Because this event involves minors, our Safe Sanctuary Policy ' +
      'requires us to record information about the adult(s) responsible ' +
      'for supervision. Read the full policy at ' +
      'https://silverhillmumc.com/policies/safe-sanctuary/'
    );

  form.addDateItem()
    .setTitle('Date of birth of the primary supervising adult')
    .setHelpText('Required when minors are present. Used only to verify the supervisor is an adult.')
    .setRequired(true);

  form.addParagraphTextItem()
    .setTitle('Names of additional adult supervisors (if any)')
    .setHelpText('List any additional adults who will help supervise minors at this event.')
    .setRequired(false);

  // Destination page for the No branch / continuation after supervisor info.
  var acknowledgementsPage = form.addPageBreakItem()
    .setTitle('Acknowledgements & signature');

  // The minors Yes/No question — placed at the end of the minorsPage.
  var minorsChoice = form.addMultipleChoiceItem()
    .setTitle('Will minors (anyone under 18) be present at this event?')
    .setRequired(true);

  minorsChoice.setChoices([
    minorsChoice.createChoice('Yes — minors will be present', supervisorPage),
    minorsChoice.createChoice('No — adults only', acknowledgementsPage)
  ]);

  form.moveItem(minorsChoice.getIndex(), supervisorPage.getIndex());

  // -------------------------------------------------------------------------
  // Final page — Acknowledgements & signature
  // -------------------------------------------------------------------------
  // (acknowledgementsPage already created above.)

  form.addSectionHeaderItem()
    .setTitle('Liability waiver')
    .setHelpText(
      'The use of the facility and all equipment will be at the risk of ' +
      'the participant(s). Silver Hill Memorial UMC does not assume ' +
      'liability or responsibility for any injury to anyone in the ' +
      'facility. Silver Hill Memorial UMC does not make any express or ' +
      'implied warranty of the premises, the equipment, or fixtures.'
    );

  var waiverItem = form.addCheckboxItem()
    .setTitle('I acknowledge the liability waiver above')
    .setRequired(true);
  waiverItem.setChoices([
    waiverItem.createChoice('I have read and accept the liability waiver.')
  ]);

  form.addSectionHeaderItem()
    .setTitle('Safe Sanctuary Policy')
    .setHelpText(
      'Silver Hill Memorial UMC requires all individuals and groups using ' +
      'our facility to read and abide by our Safe Sanctuary Policy. The ' +
      'policy protects children, youth, and vulnerable adults during any ' +
      'activity on church property.\n\n' +
      'Read the full policy: https://silverhillmumc.com/policies/safe-sanctuary/'
    );

  var safeSanctuaryItem = form.addCheckboxItem()
    .setTitle('I acknowledge the Safe Sanctuary Policy')
    .setRequired(true);
  safeSanctuaryItem.setChoices([
    safeSanctuaryItem.createChoice(
      'I have read and will abide by the Silver Hill Memorial UMC Safe Sanctuary Policy.'
    )
  ]);

  form.addTextItem()
    .setTitle('Type your full name as your electronic signature')
    .setHelpText(
      'By typing your name, you affirm that the information you provided ' +
      'is accurate and that you accept the waiver and Safe Sanctuary ' +
      'acknowledgements above. Submission is timestamped and recorded.'
    )
    .setRequired(true);

  // -------------------------------------------------------------------------
  // Done — emit URLs for the operator.
  // -------------------------------------------------------------------------
  Logger.log('Form created.');
  Logger.log('Edit URL:    ' + form.getEditUrl());
  Logger.log('Public URL:  ' + form.getPublishedUrl());
  Logger.log('Shortened:   ' + form.shortenFormUrl(form.getPublishedUrl()));
  Logger.log(
    'Next steps:\n' +
    '  1. Open the Edit URL above.\n' +
    '  2. (Optional) In Settings -> Presentation, customize the theme to use ' +
    'crimson (#be1e2d) and the church logo.\n' +
    '  3. In Responses, click the Sheets icon to create a linked Google Sheet ' +
    'for office records.\n' +
    '  4. Click Send -> embed (<>) tab, copy the iframe, and paste it into ' +
    'docs/resources/facility-use-request.md in the website repo.\n' +
    '  5. (Optional) In Settings, enable "Email notifications for new responses" ' +
    'so silverhillmumc@gmail.com is alerted on every submission.'
  );
}
