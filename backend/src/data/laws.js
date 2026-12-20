// FYP-7: fixed lookup of Pakistani laws and sections for each legal domain (Version 1.0).
// Summaries are written in plain language for general guidance only.

const LAWS = {
  fraud: [
    { act: 'Pakistan Penal Code, 1860', section: '415', summary: 'Defines cheating: deceiving a person into handing over property or doing something they would not otherwise do.' },
    { act: 'Pakistan Penal Code, 1860', section: '420', summary: 'Cheating and dishonestly inducing someone to deliver property. A cognizable offence you can report to the police.' },
    { act: 'Pakistan Penal Code, 1860', section: '406', summary: 'Criminal breach of trust: misusing money or property that was entrusted to someone.' },
    { act: 'Pakistan Penal Code, 1860', section: '489-F', summary: 'Dishonestly issuing a cheque that is dishonoured, for repayment of a loan or another obligation.' },
  ],
  harassment: [
    { act: 'Protection against Harassment of Women at the Workplace Act, 2010', section: '3', summary: 'Every organisation must set up an inquiry committee to hear workplace harassment complaints.' },
    { act: 'Protection against Harassment of Women at the Workplace Act, 2010', section: '8', summary: 'A complaint can be made to the Ombudsperson instead of the inquiry committee.' },
    { act: 'Pakistan Penal Code, 1860', section: '509', summary: 'Insulting the modesty of a woman or causing sexual harassment through words, gestures or acts.' },
    { act: 'Punjab Protection of Women against Violence Act, 2016', section: '7', summary: 'A court can grant a protection order for a woman facing violence, including stalking and abuse, in Punjab.' },
  ],
  cybercrime: [
    { act: 'Prevention of Electronic Crimes Act (PECA), 2016', section: '14', summary: 'Electronic fraud: deceiving someone through an information system or device to cause harm or gain.' },
    { act: 'Prevention of Electronic Crimes Act (PECA), 2016', section: '16', summary: 'Unauthorised use of another person\'s identity information, such as a fake profile or a misused SIM.' },
    { act: 'Prevention of Electronic Crimes Act (PECA), 2016', section: '21', summary: 'Offences against the modesty of a person, including sharing or threatening to share intimate images.' },
    { act: 'Prevention of Electronic Crimes Act (PECA), 2016', section: '24', summary: 'Cyberstalking: repeatedly contacting, monitoring or threatening someone online against their will.' },
  ],
  property: [
    { act: 'Specific Relief Act, 1877', section: '9', summary: 'A person dispossessed without legal process can sue to recover possession within six months.' },
    { act: 'Specific Relief Act, 1877', section: '42', summary: 'A suit for a declaration of your title or right to the property.' },
    { act: 'Illegal Dispossession Act, 2005', section: '3', summary: 'Illegally occupying property owned or occupied by someone else is an offence; a complaint goes to the Court of Session.' },
    { act: 'Pakistan Penal Code, 1860', section: '447', summary: 'Criminal trespass: entering property to commit an offence or to intimidate or annoy the person in possession.' },
  ],
  family: [
    { act: 'Muslim Family Laws Ordinance, 1961', section: '7', summary: 'Talaq requires written notice to the Union Council chairman; it takes effect after ninety days.' },
    { act: 'Muslim Family Laws Ordinance, 1961', section: '9', summary: 'A wife who is not maintained can apply for maintenance.' },
    { act: 'Dissolution of Muslim Marriages Act, 1939', section: '2', summary: 'Grounds on which a wife can ask the court to dissolve the marriage, such as cruelty or failure to maintain.' },
    { act: 'Family Courts Act, 1964', section: '5', summary: 'Family Courts decide dissolution of marriage, dower, maintenance, custody and guardianship.' },
    { act: 'Guardians and Wards Act, 1890', section: '25', summary: 'The court can order a child to be returned to the custody of the guardian.' },
  ],
  tenancy: [
    { act: 'Punjab Rented Premises Act, 2009', section: '5', summary: 'A tenancy agreement must be in writing and a copy given to the Rent Registrar.' },
    { act: 'Punjab Rented Premises Act, 2009', section: '15', summary: 'The grounds on which a landlord can seek eviction, such as unpaid rent or the end of the tenancy.' },
    { act: 'Transfer of Property Act, 1882', section: '106', summary: 'Without a written term, a monthly tenancy ends after fifteen days\' notice.' },
  ],
  employment: [
    { act: 'Payment of Wages Act, 1936', section: '15', summary: 'A worker can claim unpaid wages or wrongful deductions before the authority under the Act.' },
    { act: 'West Pakistan Industrial and Commercial Employment (Standing Orders) Ordinance, 1968', section: 'Standing Order 12', summary: 'Termination of a permanent worker needs notice or pay in lieu, and reasons in writing.' },
    { act: 'Punjab Industrial Relations Act, 2010', section: '33', summary: 'A worker can bring a grievance to the employer and then to the Labour Court.' },
  ],
  consumer: [
    { act: 'Punjab Consumer Protection Act, 2005', section: '28', summary: 'Before filing a claim, give the business written notice (15 days) to fix the defect or refund.' },
    { act: 'Punjab Consumer Protection Act, 2005', section: '25', summary: 'A consumer can file a claim before the District Consumer Court for defective products or services.' },
    { act: 'Sale of Goods Act, 1930', section: '16', summary: 'Goods sold must be of merchantable quality and fit for the purpose made known to the seller.' },
  ],
  theft: [
    { act: 'Pakistan Penal Code, 1860', section: '378', summary: 'Defines theft: dishonestly taking movable property out of someone\'s possession without consent.' },
    { act: 'Pakistan Penal Code, 1860', section: '379', summary: 'Punishment for theft.' },
    { act: 'Code of Criminal Procedure, 1898', section: '154', summary: 'The police must record information about a cognizable offence as a First Information Report (FIR).' },
    { act: 'Code of Criminal Procedure, 1898', section: '22-A(6)', summary: 'If the police refuse to register an FIR, the Justice of Peace can direct them to do so.' },
  ],
};

const DISCLAIMER =
  'LawFlow AI gives general legal information only. It is not legal advice and does not replace a qualified lawyer. Laws change; check with a lawyer before you act.';

function lawsFor(category) {
  return LAWS[category] || [];
}

module.exports = { LAWS, DISCLAIMER, lawsFor };
