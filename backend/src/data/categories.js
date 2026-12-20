// The nine legal domains a client can choose from (fixed content in Version 1.0).
const CATEGORIES = [
  { key: 'fraud', name: 'Fraud and Cheating', description: 'Money or property taken by deception, bounced cheques, fake deals.' },
  { key: 'harassment', name: 'Harassment', description: 'Harassment at work, in public or by someone you know.' },
  { key: 'cybercrime', name: 'Cybercrime', description: 'Online fraud, hacked accounts, blackmail, fake profiles, cyberstalking.' },
  { key: 'property', name: 'Property Dispute', description: 'Illegal possession, title disputes, trespass on land or a house.' },
  { key: 'family', name: 'Family and Marriage', description: 'Divorce, khula, maintenance, dower and child custody.' },
  { key: 'tenancy', name: 'Tenancy and Rent', description: 'Rent, security deposits, eviction and tenancy agreements.' },
  { key: 'employment', name: 'Employment and Wages', description: 'Unpaid salary, unfair dismissal and workplace grievances.' },
  { key: 'consumer', name: 'Consumer Rights', description: 'Defective products, poor services and refunds.' },
  { key: 'theft', name: 'Theft and Police Complaint', description: 'Theft, snatching and getting the police to register an FIR.' },
];

const CATEGORY_KEYS = CATEGORIES.map((c) => c.key);

function findCategory(key) {
  return CATEGORIES.find((c) => c.key === key) || null;
}

module.exports = { CATEGORIES, CATEGORY_KEYS, findCategory };
