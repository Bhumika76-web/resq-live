import { Link } from 'react-router-dom'

import {
  ArrowLeft,
  Phone,
  Flame,
  Waves,
  Activity,
  ShieldCheck,
} from 'lucide-react'

const guidance = [
  {
    title: 'Fire emergency',
    icon: Flame,
    instructions: [
      'Leave the affected building if it is safe to do so.',
      'Use stairs instead of elevators.',
      'Stay away from smoke and do not re-enter.',
    ],
  },
  {
    title: 'Flood emergency',
    icon: Waves,
    instructions: [
      'Move towards higher ground when safe.',
      'Never walk or drive through floodwater.',
      'Follow official evacuation instructions.',
    ],
  },
  {
    title: 'Earthquake',
    icon: Activity,
    instructions: [
      'Drop, cover and hold on during shaking.',
      'Stay away from windows and falling objects.',
      'Follow official guidance after shaking stops.',
    ],
  },
  {
    title: 'General preparedness',
    icon: ShieldCheck,
    instructions: [
      'Keep emergency contact numbers accessible.',
      'Prepare essential supplies and medications.',
      'Follow verified information from authorities.',
    ],
  },
]

export default function SafetyPage() {
  return (
    <div className="citizen-dashboard">
      <section className="dashboard-heading">
        <span className="dashboard-kicker">
          PREPAREDNESS / SAFETY
        </span>

        <h1>Safety comes first.</h1>

        <p>
          General guidance for staying safe during
          emergencies.
        </p>
      </section>

      <section className="safety-emergency">
        <div>
          <span className="dashboard-kicker">
            OFFICIAL EMERGENCY HELPLINE
          </span>

          <h2>Need immediate assistance?</h2>

          <p>
            Contact emergency services directly.
            ResQ Live is not an emergency dispatch service.
          </p>
        </div>

        <a
          href="tel:112"
          className="safety-call-button"
        >
          <Phone size={22} />
          Call 112
        </a>
      </section>

      <div className="safety-grid">
        {guidance.map((item) => {
          const Icon = item.icon

          return (
            <article
              key={item.title}
              className="safety-card"
            >
              <div className="safety-card-icon">
                <Icon size={24} />
              </div>

              <h2>{item.title}</h2>

              <ul>
                {item.instructions.map((instruction) => (
                  <li key={instruction}>
                    {instruction}
                  </li>
                ))}
              </ul>
            </article>
          )
        })}
      </div>

      <div className="dashboard-notice">
        <ShieldCheck size={20} />

        <p>
          This is general safety information, not a
          substitute for instructions from emergency
          responders or local authorities.
        </p>
      </div>

      <Link
        to="/citizen/dashboard"
        className="dashboard-inline-link"
      >
        <ArrowLeft size={16} />
        Back to overview
      </Link>
    </div>
  )
}
