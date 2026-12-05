import React from 'react';
import { Link, NavLink, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Building2, ChevronDown, CircleHelp, FileUp, QrCode, ScanSearch, ShieldCheck } from 'lucide-react';

const topics = {
  verify: {
    icon: ScanSearch, label: 'Verify a certificate',
    summary: 'Check a certificate ID or compare a PDF with the original registered by its issuer.',
    steps: [
      ['Find the certificate ID', 'Enter the ID shown on the certificate, or scan its QR code with your phone to open a verification page with the ID filled in.'],
      ['Choose how to verify', 'Check the ID for registration status, or attach the original PDF (up to 5 MB) to check the exact file.'],
      ['Read the result', 'Verified File Match means the PDF matches the registered fingerprint. Registration Found · File Unchecked confirms the ID only. A QR code can be copied, so verify the PDF you received to check the file itself. Document Mismatch means the files differ, and Revoked means the issuer or administrator cancelled the certificate.']
    ],
    action: ['/verify', 'Open public verification']
  },
  issue: {
    icon: FileUp, label: 'Register or revoke a certificate',
    summary: 'Use your approved institution officer account to manage certificates.',
    steps: [
      ['Open Register certificate', 'Sign in as an institution officer, enter the holder and qualification, and attach the final PDF. Leave the ID blank to generate one. Use Upload multiple PDFs to submit up to ten files.'],
      ['Wait for confirmation', 'After submission, the page shows the transaction hash and checks for confirmation automatically. Open Certificates to view the record once it is confirmed.'],
      ['Share the QR code', 'Choose QR code beside the certificate and download the image. Share it alongside the original PDF so a verifier can check both the registration and the file.'],
      ['Revoke when necessary', 'In Certificates, select Revoke for the correct record and confirm. Revocation is permanent. The public page will show Revoked even when the uploaded file matches.']
    ],
    action: ['/workspace/issue', 'Open certificate registration']
  },
  administer: {
    icon: Building2, label: 'Set up an institution',
    summary: 'Approve an institution, create its officer login, and review activity as an administrator.',
    steps: [
      ['Add the institution', 'On Institutions, enter its name and the configured issuer wallet’s public address.'],
      ['Approve the wallet', 'Select Approve on the institution’s row. Wait for confirmation before the officer attempts registration.'],
      ['Create an officer account', 'On Users, enter the login details, choose Institution officer, and select the approved institution. The officer signs in with that account.'],
      ['Review or export activity', 'Open Activity to review staff actions and public verification checks. Use the filter and Export CSV to download the corresponding history.']
    ],
    action: ['/workspace/institutions', 'Open institution management']
  },
  recovery: {
    icon: ShieldCheck, label: 'Recover account access',
    summary: 'Save a one-time recovery code so you can reset a forgotten staff password.',
    steps: [
      ['Save a recovery code', 'While signed in, open Account security and enter your current password to generate a code. Store the code securely. Generating a new code replaces the previous one.'],
      ['Reset the password', 'On Staff sign in, choose Forgot your password? Enter your account email, saved code, and new password.'],
      ['Create a new recovery code', 'The reset signs out previous sessions and uses up the old code. After signing in, generate a fresh code.']
    ],
    action: ['/workspace/security', 'Open account security']
  }
};

const questions = [
  ['Can I verify by QR code without uploading a PDF?', 'Yes. The QR code opens the public page for the certificate ID. Upload the original PDF if you also need an exact file comparison.'],
  ['Why might a valid-looking PDF show Document Mismatch?', 'Rescanning, editing or re-saving the PDF can change its bytes. Ask the issuer for the original digital file if you need an exact match.'],
  ['Where can I see my Ethereum transaction?', 'After submitting, open the transaction link from the registration result or the Certificates table. On Sepolia, it opens the corresponding explorer record.']
];

export function Tutorials() {
  const { topic } = useParams();
  const activeTopic = topic || 'verify';
  const guide = Object.hasOwn(topics, activeTopic) ? topics[activeTopic] : null;
  return <>
    <section className="guide-hero"><div className="wrap">
      <span className="eyebrow"><BookOpen size={17}/> Help centre</span>
      <h1>Tutorials</h1>
      <p>Find the steps for checking a certificate, issuing one, or managing staff access.</p>
    </div></section>
    <div className="wrap guide-layout">
      <nav className="panel guide-nav" aria-label="Tutorial topics">
        {Object.entries(topics).map(([key, { icon: Icon, label }]) => <NavLink key={key} end
          className={({ isActive }) => (isActive || (key === 'verify' && !topic) ? 'active' : '')}
          aria-current={key === activeTopic ? 'page' : undefined}
          to={'/tutorials/' + key}><Icon size={19}/>{label}</NavLink>)}
      </nav>
      <div className="guide-content">
        {guide ? <article className="panel guide-article" key={topic}>
          <h2>{guide.label}</h2><p>{guide.summary}</p>
          <ol className="guide-steps">
            {guide.steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
          <Link className="button" to={guide.action[0]}>{guide.action[1]} <ArrowRight size={17}/></Link>
        </article> : <article className="panel guide-article"><h2>Tutorial unavailable</h2>
          <p>Choose a topic from the Tutorials menu.</p><Link className="button" to="/tutorials/verify">Start with verification</Link>
        </article>}
        <section className="panel guide-article faq">
          <h2><CircleHelp size={22}/> Common questions</h2>
          {questions.map(([title, text], index) => <details key={title}><summary>
            {index === 0 && <QrCode size={17}/>}<span>{title}</span><ChevronDown size={17}/>
          </summary><p>{text}</p></details>)}
        </section>
      </div>
    </div>
  </>;
}
