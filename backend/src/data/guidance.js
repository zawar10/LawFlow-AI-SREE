// FYP-8: fixed action plan and evidence checklist for each legal domain (Version 1.0).

const GUIDANCE = {
  fraud: {
    plan: [
      'Write down what happened: dates, amounts paid, how you were contacted and who was involved.',
      'If money went through a bank or wallet, report the transaction to your bank or wallet helpline at once.',
      'Send a written demand or legal notice asking for your money or property back.',
      'Submit a written complaint at the police station of the area where the fraud happened and ask for an FIR.',
      'If the police refuse to register the FIR, apply to the Justice of Peace at the Sessions Court.',
      'Consult a lawyer about a civil suit to recover the money.',
    ],
    checklist: ['Copy of your CNIC', 'Receipts, bank statements or transfer slips', 'Any agreement, cheque or invoice', 'Messages, emails and call logs with the other person', 'Names and numbers of witnesses'],
  },
  harassment: {
    plan: [
      'Record each incident in writing: date, time, place, what was said or done and who saw it.',
      'Keep every message, email or voice note; do not delete anything.',
      'If it happens at work, file a written complaint with your organisation\'s inquiry committee.',
      'If there is no committee or it does not act, complain to the Ombudsperson for workplace harassment.',
      'For harassment outside work, submit a written complaint at the police station.',
      'If you feel unsafe, call 15 or a women\'s helpline and tell someone you trust.',
    ],
    checklist: ['Written log of incidents', 'Screenshots of messages and call records', 'Names of witnesses', 'Employment letter or ID (for workplace cases)', 'Any medical report if you were hurt'],
  },
  cybercrime: {
    plan: [
      'Do not reply to or pay a blackmailer; stop contact with the person.',
      'Take screenshots that show the profile link, username, date and time of every post or message.',
      'Report the account or content to the platform (Facebook, WhatsApp, Instagram, TikTok).',
      'File a complaint with the federal cybercrime authority through its online complaint portal or office.',
      'Change your passwords, turn on two-step verification and tell your bank if financial details were shared.',
    ],
    checklist: ['Screenshots with links, dates and times', 'Your CNIC and phone number used for the account', 'Bank or wallet transaction IDs (for online fraud)', 'Names of people who saw the posts', 'Device used, if it was hacked'],
  },
  property: {
    plan: [
      'Collect your ownership papers and get certified copies from the land record centre.',
      'Do not use force to take back possession; note the date you were dispossessed.',
      'Send a legal notice to the person occupying or claiming the property.',
      'Act quickly: a suit to recover possession under section 9 must be filed within six months.',
      'For illegal occupation, a lawyer can file a complaint under the Illegal Dispossession Act.',
    ],
    checklist: ['Registry or sale deed', 'Fard (record of rights) and mutation (intiqal)', 'Property tax and utility bills', 'Photographs of the property and any damage', 'Names of neighbours or witnesses'],
  },
  family: {
    plan: [
      'Write down the key facts: date of nikah, dower amount, children and when support stopped.',
      'Try family mediation or the Union Council first where it is safe to do so.',
      'For talaq, written notice must go to the Union Council chairman.',
      'For khula, maintenance, dower or custody, a lawyer can file a suit in the Family Court.',
      'If you face violence, contact the police or a women\'s protection centre.',
    ],
    checklist: ['Nikah nama', 'CNICs of both spouses', 'Children\'s B-forms or birth certificates', 'Proof of expenses and income', 'Messages or letters about the dispute'],
  },
  tenancy: {
    plan: [
      'Read your tenancy agreement and note the rent, deposit and notice period.',
      'Pay rent through a bank transfer or get a signed receipt every month.',
      'Raise the problem in writing with the landlord or tenant and keep a copy.',
      'Try to settle through a written agreement or a neutral mediator.',
      'If it is not settled, a lawyer can file a case before the Rent Tribunal.',
    ],
    checklist: ['Tenancy agreement', 'Rent receipts or bank transfers', 'Deposit receipt', 'Photographs of the premises at move-in and move-out', 'Written notices exchanged'],
  },
  employment: {
    plan: [
      'Write down your joining date, salary, unpaid months and what you were told.',
      'Send a written grievance to your employer and keep a copy.',
      'If unpaid wages are not cleared, file a claim with the authority under the Payment of Wages Act.',
      'If you were dismissed unfairly, ask a lawyer about a grievance petition in the Labour Court.',
      'Act quickly: labour claims have short time limits.',
    ],
    checklist: ['Appointment letter or contract', 'Salary slips or bank statements', 'Termination letter or messages', 'Attendance records', 'Names of colleagues who can confirm facts'],
  },
  consumer: {
    plan: [
      'Keep the product, its packaging, the receipt and any warranty card.',
      'Ask the seller or company in writing to repair, replace or refund.',
      'Send a written notice giving the business 15 days to fix the problem.',
      'If it is not fixed, file a claim in the District Consumer Court.',
    ],
    checklist: ['Purchase receipt or invoice', 'Warranty card', 'Photographs or video of the defect', 'Copies of complaints and replies', 'Courier or delivery records'],
  },
  theft: {
    plan: [
      'Go to the police station of the area where the theft happened as soon as possible.',
      'Give a written application describing the incident and ask for an FIR under section 154 CrPC.',
      'Get a copy of the FIR or note its number.',
      'If the police refuse, apply to the Justice of Peace under section 22-A CrPC.',
      'For a stolen phone, report its IMEI number to PTA to block it.',
    ],
    checklist: ['Your CNIC', 'Purchase receipts or boxes with serial/IMEI numbers', 'List of stolen items and their value', 'CCTV footage or photographs', 'Names of witnesses'],
  },
};

function guidanceFor(category) {
  const g = GUIDANCE[category];
  if (!g) return { plan: [], checklist: [], nextStep: '' };
  return { plan: g.plan, checklist: g.checklist, nextStep: g.plan[0] };
}

module.exports = { GUIDANCE, guidanceFor };
