const express = require('express');
const PDFDocument = require('pdfkit');
const { HttpError, requireAuth, requireRole } = require('../middleware');
const { DISCLAIMER } = require('../data/laws');

const router = express.Router();

// FYP-9: the three ready-to-fill templates and their fields.
const TEMPLATES = {
  complaint: {
    title: 'Police complaint (application)',
    fields: [
      { name: 'policeStation', label: 'Police station', required: true },
      { name: 'applicantName', label: 'Your full name', required: true },
      { name: 'cnic', label: 'CNIC number', required: true },
      { name: 'address', label: 'Your address', required: true },
      { name: 'phone', label: 'Phone number', required: true },
      { name: 'incidentDate', label: 'Date of incident', type: 'date', required: true },
      { name: 'incidentPlace', label: 'Place of incident', required: true },
      { name: 'details', label: 'What happened', type: 'textarea', required: true },
      { name: 'accused', label: 'Accused person (if known)', required: false },
    ],
  },
  fir: {
    title: 'Application for registration of FIR (section 154 CrPC)',
    fields: [
      { name: 'policeStation', label: 'Police station', required: true },
      { name: 'complainantName', label: 'Complainant name', required: true },
      { name: 'fatherName', label: 'Father\'s / husband\'s name', required: true },
      { name: 'cnic', label: 'CNIC number', required: true },
      { name: 'address', label: 'Address', required: true },
      { name: 'phone', label: 'Phone number', required: true },
      { name: 'offenceDate', label: 'Date and time of offence', required: true },
      { name: 'offencePlace', label: 'Place of offence', required: true },
      { name: 'details', label: 'Details of the offence', type: 'textarea', required: true },
      { name: 'accused', label: 'Accused person(s), if known', required: false },
      { name: 'witnesses', label: 'Witnesses, if any', required: false },
    ],
  },
  notice: {
    title: 'Legal notice',
    fields: [
      { name: 'senderName', label: 'Your name', required: true },
      { name: 'senderAddress', label: 'Your address', required: true },
      { name: 'recipientName', label: 'Recipient name', required: true },
      { name: 'recipientAddress', label: 'Recipient address', required: true },
      { name: 'subject', label: 'Subject', required: true },
      { name: 'facts', label: 'Facts of the matter', type: 'textarea', required: true },
      { name: 'demand', label: 'What you demand', type: 'textarea', required: true },
      { name: 'deadlineDays', label: 'Days given to comply', type: 'number', required: true },
    ],
  },
};

function today() {
  return new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function drawComplaint(doc, v) {
  doc.fontSize(11).text(`Date: ${today()}`, { align: 'right' }).moveDown();
  doc.text('To,').text('The Station House Officer,').text(`Police Station ${v.policeStation}`).moveDown();
  doc.font('Helvetica-Bold').text('Subject: Complaint regarding an incident').font('Helvetica').moveDown();
  doc.text('Respected Sir/Madam,').moveDown(0.5);
  doc.text(
    `I, ${v.applicantName}, CNIC ${v.cnic}, resident of ${v.address}, respectfully submit that on ${v.incidentDate} at ${v.incidentPlace} the following incident took place:`,
    { align: 'justify' }
  );
  doc.moveDown(0.5).text(v.details, { align: 'justify' }).moveDown(0.5);
  if (v.accused) doc.text(`The person responsible is: ${v.accused}.`).moveDown(0.5);
  doc.text('I request that you take legal action on this complaint.').moveDown(2);
  doc.text('Yours faithfully,').moveDown(2);
  doc.text(v.applicantName).text(`CNIC: ${v.cnic}`).text(`Phone: ${v.phone}`);
}

function drawFir(doc, v) {
  doc.fontSize(11).text(`Date: ${today()}`, { align: 'right' }).moveDown();
  doc.text('To,').text('The Station House Officer,').text(`Police Station ${v.policeStation}`).moveDown();
  doc.font('Helvetica-Bold').text('Subject: Application for registration of FIR under section 154 CrPC').font('Helvetica').moveDown();
  doc.text('Respected Sir/Madam,').moveDown(0.5);
  doc.text(
    `I, ${v.complainantName}, son/daughter/wife of ${v.fatherName}, CNIC ${v.cnic}, resident of ${v.address}, state that on ${v.offenceDate} at ${v.offencePlace} a cognizable offence was committed as follows:`,
    { align: 'justify' }
  );
  doc.moveDown(0.5).text(v.details, { align: 'justify' }).moveDown(0.5);
  if (v.accused) doc.text(`Accused: ${v.accused}`).moveDown(0.5);
  if (v.witnesses) doc.text(`Witnesses: ${v.witnesses}`).moveDown(0.5);
  doc.text('It is requested that an FIR be registered and legal action be taken against the accused.').moveDown(2);
  doc.text('Complainant').moveDown(2);
  doc.text(v.complainantName).text(`CNIC: ${v.cnic}`).text(`Phone: ${v.phone}`);
}

function drawNotice(doc, v) {
  doc.fontSize(11).text(`Date: ${today()}`, { align: 'right' }).moveDown();
  doc.text('From:').text(v.senderName).text(v.senderAddress).moveDown();
  doc.text('To:').text(v.recipientName).text(v.recipientAddress).moveDown();
  doc.font('Helvetica-Bold').text(`Subject: LEGAL NOTICE — ${v.subject}`).font('Helvetica').moveDown();
  doc.text('Facts:', { underline: true }).moveDown(0.3).text(v.facts, { align: 'justify' }).moveDown();
  doc.text('Demand:', { underline: true }).moveDown(0.3).text(v.demand, { align: 'justify' }).moveDown();
  doc.text(
    `You are hereby called upon to comply with the above demand within ${v.deadlineDays} days of receiving this notice, failing which legal proceedings will be started against you at your risk and cost.`,
    { align: 'justify' }
  ).moveDown(2);
  doc.text(v.senderName);
}

const DRAW = { complaint: drawComplaint, fir: drawFir, notice: drawNotice };

router.get('/', (req, res) => {
  res.json({ templates: Object.entries(TEMPLATES).map(([key, t]) => ({ key, ...t })) });
});

// FYP-9: fill a template and download it as a PDF.
router.post('/:key/pdf', requireAuth, requireRole('client'), (req, res) => {
  const template = TEMPLATES[req.params.key];
  if (!template) throw new HttpError(404, 'Template not found');

  const values = {};
  const errors = {};
  template.fields.forEach((f) => {
    const value = String(req.body?.[f.name] ?? '').trim();
    if (f.required && !value) errors[f.name] = `${f.label} is required`;
    values[f.name] = value;
  });
  if (Object.keys(errors).length) throw new HttpError(400, 'Please fill in the required fields', errors);

  const doc = new PDFDocument({ size: 'A4', margin: 60 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="lawflow-${req.params.key}.pdf"`);
  doc.pipe(res);
  doc.font('Helvetica-Bold').fontSize(15).text(template.title, { align: 'center' }).moveDown();
  doc.font('Helvetica');
  DRAW[req.params.key](doc, values);
  doc.moveDown(3).fontSize(8).fillColor('#555').text(`Generated by LawFlow AI. ${DISCLAIMER}`, { align: 'center' });
  doc.end();
});

module.exports = router;
