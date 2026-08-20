export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <FeaturesSection />
      <AlgorithmShowcase />
      <HowItWorks />
      <ChallengePreview />
      <CallToAction />
    </main>
  );
}

// ---------- Additional Sections ----------

function FeaturesSection() {
  const features = [
    {
      icon: "bi bi-shield-lock",
      title: "Encrypted Chat",
      desc: "Practice with end-to-end encrypted messaging using real ciphers.",
    },
    {
      icon: "bi bi-book",
      title: "Learn by Doing",
      desc: "Interactive lessons for every algorithm from Caesar to AES.",
    },
    {
      icon: "bi bi-trophy",
      title: "Challenges & Points",
      desc: "Solve cryptographic puzzles and earn points for each success.",
    },
    {
      icon: "bi bi-people",
      title: "Community",
      desc: "Discuss with peers and share your solutions.",
    },
  ];

  return (
    <section className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="fw-bold display-6">Why CipherLab?</h2>
          <p className="text-muted lead">A modern platform to master cryptography</p>
        </div>
        <div className="row g-4">
          {features.map((f, idx) => (
            <div className="col-md-6 col-lg-3" key={idx}>
              <div className="card h-100 border-0 shadow-sm rounded-4 p-4 text-center">
                <i className={`${f.icon} fs-1 text-primary mb-3`}></i>
                <h5 className="fw-bold">{f.title}</h5>
                <p className="text-muted mb-0">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function AlgorithmShowcase() {
  const algorithms = [
    { name: "Caesar Cipher", level: "Beginner", color: "success" },
    { name: "Playfair Cipher", level: "Intermediate", color: "warning" },
    { name: "RSA", level: "Advanced", color: "danger" },
    { name: "AES", level: "Advanced", color: "primary" },
  ];

  return (
    <section className="py-5 bg-light">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="fw-bold display-6">Explore Algorithms</h2>
          <p className="text-muted lead">From classical to modern cryptography</p>
        </div>
        <div className="row g-4">
          {algorithms.map((alg, idx) => (
            <div className="col-md-6 col-lg-3" key={idx}>
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className={`card-body p-4 bg-${alg.color}-subtle`}>
                  <span className={`badge bg-${alg.color} mb-2`}>{alg.level}</span>
                  <h5 className="fw-bold mb-2">{alg.name}</h5>
                  <p className="text-muted small mb-3">
                    Learn, encrypt, and decrypt with interactive tools.
                  </p>
                  <a
                    href={`/learn/${alg.name.toLowerCase().replace(" ", "-")}`}
                    className="btn btn-outline-primary btn-sm rounded-pill"
                  >
                    Start Learning →
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    { step: 1, title: "Choose an Algorithm", desc: "Pick from classical or modern ciphers." },
    { step: 2, title: "Learn Interactively", desc: "Read explanations and try encryption yourself." },
    { step: 3, title: "Solve Challenges", desc: "Test your skills with cryptographic puzzles." },
    { step: 4, title: "Earn Points", desc: "Get 10 points for every solved challenge." },
  ];

  return (
    <section className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="fw-bold display-6">How It Works</h2>
        </div>
        <div className="row">
          {steps.map((s) => (
            <div className="col-md-6 col-lg-3 mb-4" key={s.step}>
              <div className="text-center">
                <div
                  className="step-circle bg-primary text-white rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
                  style={{ width: 60, height: 60 }}
                >
                  <span className="fs-5 fw-bold">{s.step}</span>
                </div>
                <h5 className="fw-bold">{s.title}</h5>
                <p className="text-muted small">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function ChallengePreview() {
  return (
    <section className="py-5 bg-dark text-white">
      <div className="container text-center">
        <h2 className="fw-bold display-5 mb-3">Ready for a Challenge?</h2>
        <p className="lead mb-4">
          Solve cryptographic puzzles, earn points, and climb the leaderboard.
        </p>
        <a href="/challenges" className="btn btn-light btn-lg rounded-pill px-5 fw-semibold">
          Browse Challenges
        </a>
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="py-5">
      <div className="container text-center">
        <h2 className="fw-bold display-6 mb-3">Start Your Cryptography Journey</h2>
        <p className="text-muted lead mb-4">
          Join CipherLab and unlock the secrets of encryption.
        </p>
        <a href="/learn" className="btn btn-primary btn-lg rounded-pill px-5">
          Get Started
        </a>
      </div>
    </section>
  );
}