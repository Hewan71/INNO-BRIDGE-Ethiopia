import mintLogo from "../assets/mint-logo.jpg";

function Home() {
  return (
    <div className="home-page">
      {/* Navigation */}
      <nav className="home-navbar">
        <a href="/" className="home-logo" aria-label="INNO BRIDGE home">
          <img
            src={mintLogo}
            alt="Ministry of Innovation and Technology"
            className="mint-logo"
          />

          <div className="home-logo-text">
            INNO <span>BRIDGE</span>
            <small>ETHIOPIA</small>
          </div>
        </a>

        <div className="home-nav-links">
          <a href="#about">About</a>
          <a href="#solutions">Who We Serve</a>
          <a href="#how-it-works">How It Works</a>
        </div>

        <div className="home-nav-actions">
          <a href="/login" className="home-login">
            Login
          </a>
          <a href="/register" className="home-register">
            Get Started
          </a>
        </div>
      </nav>

      {/* Hero */}
      <header className="home-hero">
        <div className="home-hero-content">
          <span className="home-eyebrow">EMPOWERING ETHIOPIAN INNOVATION</span>

          <h1>
            Connecting Ethiopian
            <span> Innovation with Opportunity.</span>
          </h1>

          <p>
            INNO BRIDGE brings startups, investors, and mentors together to turn
            innovative ideas into successful businesses.
          </p>

          <div className="home-hero-actions">
            <a href="/register" className="home-primary-button">
              Join INNO BRIDGE
            </a>

            <a href="#about" className="home-secondary-button">
              Discover Our Platform
            </a>
          </div>

          <div className="home-hero-note">
            Supporting the next generation of Ethiopian businesses.
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="hero-visual-main">
            <div className="hero-visual-icon">✦</div>
            <p className="hero-visual-label">INNOVATION</p>
            <h2>Ideas grow stronger when connected.</h2>
            <div className="hero-visual-line"></div>

            <div className="hero-visual-tags">
              <span>Startups</span>
              <span>Investors</span>
              <span>Mentors</span>
            </div>
          </div>

          <div className="hero-floating-card">
            <span>Our mission</span>
            <strong>Building connections. Creating opportunities.</strong>
          </div>
        </div>
      </header>

      {/* About */}
      <section className="home-about" id="about">
        <div className="home-about-inner">
          <div className="home-about-content">
            <span className="home-eyebrow">ABOUT INNO BRIDGE</span>

            <h2>Connecting ideas with the right opportunities.</h2>

            <p>
              INNO BRIDGE is a platform designed to strengthen Ethiopia's
              innovation ecosystem by connecting startups, investors, and
              mentors in one place.
            </p>

            <p>
              Through investment opportunities, mentorship, and progress
              monitoring, we help innovative businesses move from ideas toward
              sustainable growth.
            </p>

            <a href="/register" className="home-primary-button">
              Become Part of INNO BRIDGE
            </a>
          </div>

          <div className="home-about-highlight">
            <span className="home-about-label">OUR PURPOSE</span>
            <h3>What makes INNO BRIDGE different?</h3>

            <div className="home-about-benefit">
              <span>01</span>
              <div>
                <h4>Investor Connections</h4>
                <p>Helping startups discover investment opportunities.</p>
              </div>
            </div>

            <div className="home-about-benefit">
              <span>02</span>
              <div>
                <h4>Assigned Mentorship</h4>
                <p>
                  Connecting startups with mentors for guidance and support.
                </p>
              </div>
            </div>

            <div className="home-about-benefit">
              <span>03</span>
              <div>
                <h4>Progress Tracking</h4>
                <p>Monitoring startup milestones and development.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Who We Serve */}
      <section className="home-solutions" id="solutions">
        <div className="home-section-heading">
          <span className="home-eyebrow">WHO WE SERVE</span>
          <h2>One platform. Three powerful roles.</h2>
          <p>
            Bringing the key people in Ethiopia's innovation ecosystem together
            to create meaningful opportunities.
          </p>
        </div>

        <div className="home-feature-grid">
          <article className="home-feature-card">
            <div className="home-feature-icon">↗</div>
            <span className="home-card-label">FOR ENTREPRENEURS</span>
            <h3>Startups</h3>
            <p>
              Showcase your business ideas, submit applications, discover
              potential investors, and receive professional mentorship.
            </p>
            <a href="/register">Join as a Startup →</a>
          </article>

          <article className="home-feature-card">
            <div className="home-feature-icon">◇</div>
            <span className="home-card-label">FOR INVESTORS</span>
            <h3>Investors</h3>
            <p>
              Explore promising Ethiopian startups, discover business
              opportunities, and express your interest in investing.
            </p>
            <a href="/register">Join as an Investor →</a>
          </article>

          <article className="home-feature-card">
            <div className="home-feature-icon">◎</div>
            <span className="home-card-label">FOR GUIDANCE</span>
            <h3>Mentors</h3>
            <p>
              Support startups through guidance, milestone reviews, constructive
              feedback, and progress monitoring.
            </p>
            <a href="/register">Join as a Mentor →</a>
          </article>
        </div>
      </section>

      {/* How It Works */}
      <section className="home-how" id="how-it-works">
        <div className="home-section-heading">
          <span className="home-eyebrow">HOW IT WORKS</span>
          <h2>Your journey from ideas to opportunities.</h2>
          <p>
            A simple process that brings startups, investors, and mentors
            together.
          </p>
        </div>

        <div className="home-steps">
          <article className="home-step">
            <span className="home-step-number">01</span>
            <div className="home-step-icon">✦</div>
            <h3>Create Your Account</h3>
            <p>
              Register as a startup, investor, or mentor and access the platform
              based on your role.
            </p>
          </article>

          <article className="home-step">
            <span className="home-step-number">02</span>
            <div className="home-step-icon">↗</div>
            <h3>Connect and Discover</h3>
            <p>
              Explore startups, express investment interest, and receive or
              provide mentorship.
            </p>
          </article>

          <article className="home-step">
            <span className="home-step-number">03</span>
            <div className="home-step-icon">◎</div>
            <h3>Track and Grow</h3>
            <p>
              Follow startup milestones, share feedback, and monitor progress
              toward business goals.
            </p>
          </article>
        </div>
      </section>

      {/* Call to Action */}
      <section className="home-cta">
        <span className="home-eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</span>

        <h2>Have an idea? Let's build its future.</h2>

        <p>
          Become part of a growing ecosystem connecting Ethiopian innovation
          with opportunity.
        </p>

        <a href="/register" className="home-primary-button">
          Get Started Today
        </a>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <p>Connecting Ethiopian Innovation with Opportunity.</p>

        <span>
          © {new Date().getFullYear()} INNO BRIDGE Ethiopia. All rights
          reserved.
        </span>
      </footer>
    </div>
  );
}

export default Home;
