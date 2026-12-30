
import {
  ArrowDown,
  ArrowUpRight,
  Radio,
  MapPin,
  HeartHandshake,
  ShieldCheck,
  Users,
  Activity,
} from 'lucide-react'

import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'
import IncidentMap from '../../components/map/IncidentMap'

const steps = [
  {
    number: '01',
    title: 'Report',
    description:
      'Capture incident details, location and urgency through a guided reporting experience.',
    icon: MapPin,
  },
  {
    number: '02',
    title: 'Coordinate',
    description:
      'Connect incident information with response teams and available resources.',
    icon: Radio,
  },
  {
    number: '03',
    title: 'Recover',
    description:
      'Track response progress and support communities through recovery.',
    icon: HeartHandshake,
  },
]

const portals = [
  {
    title: 'Citizen',
    description: 'Report incidents and follow response updates.',
    icon: Users,
  },
  {
    title: 'Responder',
    description: 'Manage assignments and coordinate field operations.',
    icon: Activity,
  },
  {
    title: 'Administrator',
    description: 'Oversee incidents, teams and critical resources.',
    icon: ShieldCheck,
  },
]

export default function HomePage() {
  return (
    <>
      <Header />

      <main>
        <section className="hero-section">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              DISASTER RESPONSE NETWORK
            </div>

            <h1>
              When every
              <br />
              second <em>matters.</em>
            </h1>

            <p className="hero-description">
              Connecting communities, responders and critical
              resources through one coordinated disaster
              management platform.
            </p>

            <div className="hero-actions">
              <a href="#access" className="primary-button">
                Report an incident
                <ArrowUpRight size={19} />
              </a>

              <a href="#how-it-works" className="text-button">
                How it works <ArrowDown size={16} />
              </a>
            </div>

            <div className="hero-note">
              <ShieldCheck size={18} />
              Portfolio demonstration · Not an emergency service
            </div>
          </div>

          <IncidentMap />
        </section>

        <section className="network-strip">
          <div>
            <span>01 / COMMUNITY</span>
            <strong>People first.</strong>
          </div>
          <div>
            <span>02 / RESPONSE</span>
            <strong>Connected teams.</strong>
          </div>
          <div>
            <span>03 / RECOVERY</span>
            <strong>Stronger together.</strong>
          </div>
        </section>

        <section className="workflow-section" id="how-it-works">
          <div className="section-heading">
            <span className="section-kicker">THE RESPONSE CYCLE</span>
            <h2>From uncertainty to action.</h2>
            <p>
              A structured approach to managing incidents,
              coordinating teams and supporting recovery.
            </p>
          </div>

          <div className="workflow-grid">
            {steps.map(({ number, title, description, icon: Icon }) => (
              <article className="workflow-item" key={number}>
                <div className="workflow-top">
                  <Icon size={30} strokeWidth={1.5} />
                  <span>{number}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="access-section" id="access">
          <div className="section-heading">
            <span className="section-kicker">BUILT FOR EVERY ROLE</span>
            <h2>One network. Three perspectives.</h2>
            <p>
              Dedicated workspaces designed around the
              responsibilities of each participant.
            </p>
          </div>

          <div className="portal-grid">
            {portals.map(({ title, description, icon: Icon }) => (
              <article className="portal-item" key={title}>
                <Icon size={26} strokeWidth={1.5} />
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="portal-status">IN DEVELOPMENT</span>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  )
}
