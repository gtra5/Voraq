import { Link } from 'react-router-dom';
import LegalPage from '../components/layout/LegalPage';

const SECTIONS = [
  {
    id: 'information-we-collect',
    title: 'Information we collect',
    body: <p>We collect information you provide when you create an account, build a profile, post a job, apply for a role, or contact us. This may include your name, email address, professional details, messages, and application information.</p>,
  },
  {
    id: 'how-we-use-information',
    title: 'How we use information',
    body: <p>We use information to provide and improve voraq, help employers and job seekers connect, secure accounts, communicate with you, and understand how our services are used.</p>,
  },
  {
    id: 'sharing',
    title: 'Sharing',
    body: <p>Profile and job information may be visible to other users as part of the service. We do not sell personal information. We may share information with service providers who help us operate voraq or when required by law.</p>,
  },
  {
    id: 'your-choices',
    title: 'Your choices',
    body: <p>You can review and update account information through your profile settings. You may also contact us to request access, correction, or deletion of personal information, subject to applicable requirements.</p>,
  },
  {
    id: 'contact',
    title: 'Contact',
    body: <p>Questions about privacy can be sent through our <Link to="/contact" className="link">contact page</Link>.</p>,
  },
];

const Privacy = () => (
  <LegalPage
    seoTitle="Privacy Policy"
    seoDescription="Read the voraq privacy policy and learn how we handle your information."
    titleTop="Privacy"
    titleAccent="Policy."
    updated="September 2026"
    intro="What we collect, why we collect it, and the choices you have — in plain language."
    sections={SECTIONS}
  />
);

export default Privacy;
