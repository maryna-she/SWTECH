import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import useLanguage from '../../context/useLanguage';
import './PrivacyPage.css';

const PrivacyPage = () => {
  const { language, changeLanguage } = useLanguage();
  const headerText = language === 'de' ? homeDe : homeEn;

  const text = language === 'de' ? {
    kicker: 'Rechtliches',
    title: 'Datenschutzerklärung',
    lastUpdated: 'Stand: Januar 2025',
    sections: [
      {
        heading: '1. Verantwortlicher',
        body: 'Verantwortlicher im Sinne der Datenschutzgesetze ist die Roamly GmbH, Sögestraße 12, 28195 Bremen, Deutschland. Bei Fragen zum Datenschutz wenden Sie sich bitte an: privacy@roamly.com',
      },
      {
        heading: '2. Erhebung und Speicherung personenbezogener Daten',
        body: 'Wir erheben personenbezogene Daten nur, soweit dies für die Bereitstellung unserer Dienste erforderlich ist. Hierzu zählen Name, E-Mail-Adresse, Lieferadresse sowie Zahlungs- und Bestelldaten. Die Erhebung erfolgt auf Basis von Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung).',
      },
      {
        heading: '3. Verwendung der Daten',
        body: 'Ihre personenbezogenen Daten verwenden wir ausschließlich zur Bearbeitung Ihrer Bestellungen, zur Kommunikation mit Ihnen sowie zur Verbesserung unserer Dienste. Eine Verwendung zu Werbezwecken erfolgt nur mit Ihrer ausdrücklichen Einwilligung.',
      },
      {
        heading: '4. Weitergabe an Dritte',
        body: 'Eine Weitergabe Ihrer Daten an Dritte erfolgt nur im Rahmen der Vertragsabwicklung, etwa an Versanddienstleister zur Lieferung Ihrer Bestellung, oder wenn wir gesetzlich dazu verpflichtet sind. Eine Weitergabe zu kommerziellen Zwecken findet nicht statt.',
      },
      {
        heading: '5. Cookies',
        body: 'Unsere Website verwendet Cookies, die für den technischen Betrieb erforderlich sind. Darüber hinaus setzen wir mit Ihrer Einwilligung Analyse-Cookies ein. Sie können Cookies jederzeit in Ihren Browsereinstellungen deaktivieren oder bereits gesetzte Cookies löschen.',
      },
      {
        heading: '6. Ihre Rechte',
        body: 'Sie haben das Recht auf Auskunft über die bei uns gespeicherten personenbezogenen Daten, auf Berichtigung unrichtiger Daten sowie auf Löschung oder Einschränkung der Verarbeitung. Außerdem steht Ihnen ein Widerspruchsrecht gegen die Verarbeitung sowie das Recht auf Datenübertragbarkeit zu. Zur Geltendmachung dieser Rechte wenden Sie sich an: privacy@roamly.com',
      },
      {
        heading: '7. Datensicherheit',
        body: 'Wir treffen technische und organisatorische Sicherheitsmaßnahmen, um Ihre Daten gegen Manipulation, Verlust oder unberechtigten Zugriff zu schützen. Unsere Sicherheitsmaßnahmen werden entsprechend der technologischen Entwicklung fortlaufend verbessert.',
      },
    ],
  } : {
    kicker: 'Legal',
    title: 'Privacy Policy',
    lastUpdated: 'Last updated: January 2025',
    sections: [
      {
        heading: '1. Data Controller',
        body: 'The data controller within the meaning of applicable data protection laws is Roamly GmbH, Sögestraße 12, 28195 Bremen, Germany. For any privacy-related questions, please contact us at: privacy@roamly.com',
      },
      {
        heading: '2. Collection and Storage of Personal Data',
        body: 'We collect personal data only to the extent necessary to provide our services. This includes your name, email address, delivery address, and payment and order details. Data is collected on the legal basis of Article 6(1)(b) GDPR (performance of a contract).',
      },
      {
        heading: '3. Use of Data',
        body: 'We use your personal data exclusively to process your orders, communicate with you, and improve our services. Your data will not be used for marketing purposes without your explicit consent.',
      },
      {
        heading: '4. Disclosure to Third Parties',
        body: 'We share your data with third parties only as necessary for order fulfilment — for example, with shipping providers to deliver your order — or when legally required. We do not sell or share your data for commercial purposes.',
      },
      {
        heading: '5. Cookies',
        body: 'Our website uses cookies that are technically necessary for its operation. With your consent, we also use analytics cookies. You can disable cookies at any time in your browser settings or delete cookies that have already been set.',
      },
      {
        heading: '6. Your Rights',
        body: 'You have the right to access the personal data we hold about you, to request correction of inaccurate data, and to request erasure or restriction of processing. You also have the right to object to processing and the right to data portability. To exercise these rights, please contact us at: privacy@roamly.com',
      },
      {
        heading: '7. Data Security',
        body: 'We implement appropriate technical and organisational security measures to protect your data against manipulation, loss, or unauthorised access. Our security measures are continuously updated in line with technological developments.',
      },
    ],
  };

  return (
    <main className="home-shell legal-shell">
      <HomeHeader
        text={headerText}
        language={language}
        onLanguageChange={changeLanguage}
      />

      <section className="legal-page" aria-labelledby="legal-title">
        <p className="legal-kicker">{text.kicker}</p>
        <h1 id="legal-title">{text.title}</h1>
        <p className="legal-meta">{text.lastUpdated}</p>
        <hr className="legal-divider" />

        <div className="legal-sections">
          {text.sections.map(s => (
            <div key={s.heading} className="legal-section">
              <h2>{s.heading}</h2>
              <p>{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default PrivacyPage;
