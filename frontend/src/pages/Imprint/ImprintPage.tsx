import HomeHeader from '../Home/HomeHeader';
import { homeDe } from '../Home/home.de';
import { homeEn } from '../Home/home.en';
import useLanguage from '../../context/useLanguage';
import '../Privacy/PrivacyPage.css';

const ImprintPage = () => {
  const { language, changeLanguage } = useLanguage();
  const headerText = language === 'de' ? homeDe : homeEn;

  const text = language === 'de' ? {
    kicker: 'Rechtliches',
    title: 'Impressum',
    lastUpdated: 'Stand: Januar 2025',
    sections: [
      {
        heading: 'Angaben gemäß § 5 TMG',
        body: 'Roamly GmbH\nSögestraße 12\n28195 Bremen\nDeutschland',
      },
      {
        heading: 'Kontakt',
        body: 'Telefon: +49 30 123456789\nE-Mail: info@roamly.com\nWebsite: www.roamly.com',
      },
      {
        heading: 'Handelsregister',
        body: 'Eingetragen im Handelsregister des Amtsgerichts Bremen\nRegisternummer: HRB 123456',
      },
      {
        heading: 'Umsatzsteuer-Identifikationsnummer',
        body: 'Umsatzsteuer-Identifikationsnummer gemäß § 27a Umsatzsteuergesetz:\nDE 123456789',
      },
      {
        heading: 'Verantwortlich für den Inhalt (§ 55 Abs. 2 RStV)',
        body: 'Max Mustermann\nSögestraße 12\n28195 Bremen',
      },
      {
        heading: 'Streitschlichtung',
        body: 'Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit: https://ec.europa.eu/consumers/odr. Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.',
      },
      {
        heading: 'Haftung für Inhalte',
        body: 'Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen.',
      },
    ],
  } : {
    kicker: 'Legal',
    title: 'Imprint',
    lastUpdated: 'Last updated: January 2025',
    sections: [
      {
        heading: 'Company Details',
        body: 'Roamly GmbH\nSögestraße 12\n28195 Bremen\nGermany',
      },
      {
        heading: 'Contact',
        body: 'Phone: +49 30 123456789\nEmail: info@roamly.com\nWebsite: www.roamly.com',
      },
      {
        heading: 'Commercial Register',
        body: 'Registered at the District Court of Bremen\nRegistration number: HRB 123456',
      },
      {
        heading: 'VAT Identification Number',
        body: 'VAT identification number pursuant to § 27a of the German VAT Act:\nDE 123456789',
      },
      {
        heading: 'Person Responsible for Content',
        body: 'Max Mustermann\nSögestraße 12\n28195 Bremen',
      },
      {
        heading: 'Dispute Resolution',
        body: 'The European Commission provides a platform for online dispute resolution (ODR): https://ec.europa.eu/consumers/odr. We are not willing or obliged to participate in dispute resolution proceedings before a consumer arbitration board.',
      },
      {
        heading: 'Liability for Content',
        body: 'As a service provider, we are responsible for our own content on these pages in accordance with general laws. However, we are not obligated to monitor transmitted or stored third-party information or to investigate circumstances that indicate illegal activity.',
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
              <p style={{ whiteSpace: 'pre-line' }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default ImprintPage;
