import { Link } from 'react-router-dom';

const iconProps = {
  width: 34,
  height: 34,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.9,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true
};

const features = [
  {
    title: 'Hisab-Kitab',
    hindi: 'हिसाब-किताब',
    text: 'Kharcha aur kamai ek jagah likho. Munafa hai ya nuksan, saaf-saaf dikhega.',
    icon: (
      <svg {...iconProps}>
        <path d="M5 3h14v18l-2.3-1.6L14.4 21l-2.4-1.6L9.6 21l-2.3-1.6L5 21z" />
        <path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
      </svg>
    )
  },
  {
    title: 'Fasal Management',
    hindi: 'फ़सल की जानकारी',
    text: 'Kaunsi fasal, kitne acre mein, kab boyi — sab kuch yaad rahega, notebook ki tension khatam.',
    icon: (
      <svg {...iconProps}>
        <path d="M12 21v-8" />
        <path d="M12 13C12 9 9 6.5 4.5 6.5c0 4.5 2.5 7 7.5 6.5z" />
        <path d="M12 11c0-4 3-6.5 7.5-6.5 0 4.5-2.5 7-7.5 6.5z" />
      </svg>
    )
  },
  {
    title: 'Mandi Bhav',
    link: '/mandi',
    hindi: 'मंडी भाव',
    text: 'Gehu, dhaan, sarso ke aaj ke mandi bhav dekho, phir sahi samay par sahi daam mein becho.',
    icon: (
      <svg {...iconProps}>
        <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />
        <path d="m4 6 5-3 4 3 6-4" />
      </svg>
    )
  },
  {
    title: 'Fasal Bechna',
    hindi: 'फ़सल बेचना',
    text: 'Apni fasal bechne ke liye listing lagao, taaki khariddar seedha aapse sampark kare.',
    icon: (
      <svg {...iconProps}>
        <path d="M4 7h16l-1.5 12a2 2 0 0 1-2 1.8h-9A2 2 0 0 1 5.5 19z" />
        <path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4" />
      </svg>
    )
  },
  {
    title: 'Surakshit Login',
    hindi: 'सुरक्षित लॉगिन',
    text: 'Sirf mobile number aur password se login. Aapka hisab sirf aapko dikhega, kisi aur ko nahi.',
    icon: (
      <svg {...iconProps}>
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        <circle cx="12" cy="15.5" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    )
  }
];

const steps = [
  {
    title: 'Account banayein',
    text: 'Mobile number se free account banayein, bas ek minute lagega.'
  },
  {
    title: 'Hisab likhein',
    text: 'Roz ka kharcha, kamai aur fasal ki jaankari bade-bade button se aasani se bharein.'
  },
  {
    title: 'Munafa dekhein',
    text: 'Dashboard par munafa aur mandi bhav dekh kar sahi faisla lein aur zyada kamayein.'
  }
];

export default function Home() {
  return (
    <div className="home">
      <header className="home-nav">
        <Link to="/" className="home-brand">
          <span className="home-brand-icon">
            <svg {...iconProps} width="26" height="26">
              <path d="M12 21v-8" />
              <path d="M12 13C12 9 9 6.5 4.5 6.5c0 4.5 2.5 7 7.5 6.5z" />
              <path d="M12 11c0-4 3-6.5 7.5-6.5 0 4.5-2.5 7-7.5 6.5z" />
            </svg>
          </span>
          <span>
            <strong>Kisan Samriddhi</strong>
            <small>Farmer Rich Dashboard</small>
          </span>
        </Link>
        <nav className="home-nav-actions">
          <Link className="btn btn-outline" to="/login">
            Login / अंदर जाएं
          </Link>
          <Link className="btn btn-primary" to="/register">
            Register / नया खाता
          </Link>
        </nav>
      </header>

      <section className="home-hero">
        <div className="home-hero-text">
          <p className="home-eyebrow">किसान समृद्धि · Kisan Samriddhi</p>
          <h1>
            Khet ka hisab,
            <span className="text-green"> ab aapke phone mein</span>
          </h1>
          <p className="home-promise">
            Kharcha, kamai, munafa aur mandi bhav — sab ek jagah, aasan Hindi mein.
            Notebook ki tension khatam, sahi hisab se zyada munafa.
          </p>
          <div className="home-cta">
            <Link className="btn btn-primary btn-hero" to="/register">
              Free Account Banayein
            </Link>
            <Link className="btn btn-outline btn-hero" to="/login">
              Login Karein
            </Link>
          </div>
          <p className="home-note">Mobile number se login · Bade button · Aasan Hindi</p>
        </div>

        <div className="home-preview" aria-hidden="true">
          <div className="home-preview-head">
            <strong>Mera Dashboard</strong>
            <span className="home-preview-badge">Is Mahine</span>
          </div>
          <div className="home-preview-cards">
            <div className="home-preview-card green">
              <span>Kamai</span>
              <strong>₹48,500</strong>
            </div>
            <div className="home-preview-card red">
              <span>Kharcha</span>
              <strong>₹21,300</strong>
            </div>
            <div className="home-preview-card gold">
              <span>Munafa</span>
              <strong>₹27,200</strong>
            </div>
          </div>
          <div className="home-preview-bars">
            <div className="bar-row">
              <span>Gehu</span>
              <div className="bar-track"><div className="bar income" style={{ width: '82%' }} /></div>
              <b>₹2,450/q</b>
            </div>
            <div className="bar-row">
              <span>Dhaan</span>
              <div className="bar-track"><div className="bar income" style={{ width: '64%' }} /></div>
              <b>₹2,203/q</b>
            </div>
            <div className="bar-row">
              <span>Sarso</span>
              <div className="bar-track"><div className="bar expense" style={{ width: '92%' }} /></div>
              <b>₹5,650/q</b>
            </div>
          </div>
          <p className="home-preview-foot">Aaj ke mandi bhav, ek nazar mein</p>
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-section-title">Ismein kya-kya milega?</h2>
        <p className="home-section-sub">Kisan ki roz ki zaroorat ke liye banaya gaya hai — simple, saaf aur aasan.</p>
        <div className="home-features">
          {features.map((feature) => (
            <article className="home-feature" key={feature.title}>
              <span className="home-feature-icon">{feature.icon}</span>
              <h3>
                {feature.title} <span className="muted">· {feature.hindi}</span>
              </h3>
              <p>{feature.text}</p>
              {feature.link && (
                <p style={{ marginTop: '.8rem' }}>
                  <Link to={feature.link}>Aaj ke sarkari rates dekhein →</Link>
                </p>
              )}
            </article>
          ))}
        </div>
      </section>

      <section className="home-section">
        <h2 className="home-section-title">Kaise kaam karta hai?</h2>
        <p className="home-section-sub">Sirf teen aasan step — koi technical jaankari nahi chahiye.</p>
        <div className="home-steps">
          {steps.map((step, index) => (
            <article className="home-step" key={step.title}>
              <span className="home-step-number">{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
        <div className="home-bottom-cta">
          <h2>Aaj hi shuruaat karein</h2>
          <p>Apna hisab aaj se sahi rakhein, aur har fasal par zyada munafa kamayein.</p>
          <Link className="btn btn-light btn-hero" to="/register">
            Free Account Banayein
          </Link>
        </div>
      </section>

      <footer className="home-footer">
        <strong>Kisan Samriddhi – Farmer Rich Dashboard</strong>
        <p>Kisan ki samriddhi ke liye banaya gaya · Made for Indian farmers</p>
        <p>
          <Link to="/login">Login</Link> · <Link to="/register">Register</Link>
        </p>
      </footer>
    </div>
  );
}
