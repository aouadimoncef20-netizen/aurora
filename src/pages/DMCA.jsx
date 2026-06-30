import React from 'react';
import { useTranslation } from 'react-i18next';
import './Legal.css';

const DMCA = () => {
  const { t } = useTranslation();

  return (
    <div className="page legal-page" role="region" aria-label="DMCA Notice">
      <div className="section-header">
        <h1>DMCA Takedown Notice</h1>
        <p className="legal-date">Last updated: June 2026</p>
      </div>

      <div className="legal-section">
        <h2>Digital Millennium Copyright Act</h2>
        <p>Aurora respects the intellectual property rights of others and expects its users to do the same. In accordance with the Digital Millennium Copyright Act (DMCA), we will respond expeditiously to notices of alleged copyright infringement.</p>
      </div>

      <div className="legal-section">
        <h2>Filing a DMCA Notice</h2>
        <p>To file a DMCA takedown notice, please provide the following information in writing:</p>
        <ol>
          <li>Identification of the copyrighted work claimed to be infringed</li>
          <li>Identification of the infringing material and its location on Aurora</li>
          <li>Your contact information (name, address, phone, email)</li>
          <li>A statement that you have a good faith belief the use is not authorized</li>
          <li>A statement that the information is accurate, under penalty of perjury</li>
          <li>Your physical or electronic signature</li>
        </ol>
      </div>

      <div className="legal-section">
        <h2>Submit Notice To</h2>
        <p>Email: dmca@aurora.app<br />Subject: DMCA Takedown Notice<br /><br />We will process valid notices within 2-3 business days.</p>
      </div>

      <div className="legal-section">
        <h2>Counter-Notice</h2>
        <p>If you believe your content was removed in error, you may file a counter-notice. Your counter-notice must include your contact information, identification of the removed content, a statement under penalty of perjury that you have a good faith belief the content was removed in error, and your signature.</p>
      </div>
    </div>
  );
};

export default DMCA;
