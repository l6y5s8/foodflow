import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="hero-eyebrow">Baked daily, since 2014</span>
            <h1>Honest bread, baked slow, shared fresh.</h1>
            <p>
              A small neighborhood bakery making sourdough, pastries, and seasonal treats in
              scratch-made batches every morning.
            </p>
            <div className="hero-actions">
              <Link to="/menu" className="btn btn-primary">See the menu</Link>
              <Link to="/contact" className="btn btn-outline">Visit us</Link>
            </div>
          </div>
          <svg className="hero-art" viewBox="0 0 320 280" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="160" cy="250" rx="120" ry="14" fill="rgba(0,0,0,0.18)" />
            <path
              d="M70 190c-8-40 20-80 90-80s98 40 90 80c-6 30-44 46-90 46s-84-16-90-46z"
              fill="#C77B3D"
            />
            <path
              d="M85 175c10-30 32-46 75-46s65 16 75 46"
              stroke="#3E2A1E"
              strokeWidth="2"
              fill="none"
              opacity="0.3"
            />
            <path
              d="M120 150c6-10 16-16 40-16s34 6 40 16"
              stroke="#FAF3E8"
              strokeWidth="2"
              fill="none"
              opacity="0.5"
            />
            <circle cx="100" cy="120" r="14" fill="#7A8B6F" />
            <circle cx="230" cy="110" r="10" fill="#7A8B6F" />
            <circle cx="160" cy="95" r="8" fill="#7A8B6F" />
          </svg>
        </div>
      </section>

      <section className="intro">
        <div className="wrap">
          <div>
            <span className="section-eyebrow">Our story</span>
            <h2>Small batches, real ingredients, no shortcuts.</h2>
            <p>
              Maple &amp; Crumb started as a Saturday farmers-market stall and grew into a corner
              bakery that still bakes everything from scratch each morning — flour, water, salt,
              and time, nothing rushed.
            </p>
          </div>
          <div>
            <p>
              We keep the menu short on purpose: a handful of breads, a few pastries, and
              seasonal specials that change with what's good that week. If we wouldn't eat it
              ourselves, it doesn't go in the case.
            </p>
            <Link to="/about" className="btn btn-dark">More about us</Link>
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="section-head">
            <span className="section-eyebrow">What we bake</span>
            <h2>A short, honest menu</h2>
            <p>Three things we make best — see the full menu for everything else.</p>
          </div>
          <div className="grid-3">
            <div className="card">
              <svg className="card-icon" viewBox="0 0 42 42" fill="none">
                <path
                  d="M6 24c0-10 7-17 15-17s15 7 15 17c0 7-9 11-15 11S6 31 6 24z"
                  fill="#C77B3D"
                />
              </svg>
              <h3>Sourdough Loaves</h3>
              <p>Naturally leavened, 24-hour ferment, baked fresh every morning in small batches.</p>
              <span className="price">From $8</span>
            </div>
            <div className="card">
              <svg className="card-icon" viewBox="0 0 42 42" fill="none">
                <path
                  d="M21 6c8 4 14 12 14 18a14 14 0 1 1-28 0c0-6 6-14 14-18z"
                  fill="#7A8B6F"
                />
              </svg>
              <h3>Morning Pastries</h3>
              <p>Croissants, seasonal danishes, and cinnamon rolls, laminated and shaped by hand.</p>
              <span className="price">From $4.50</span>
            </div>
            <div className="card">
              <svg className="card-icon" viewBox="0 0 42 42" fill="none">
                <rect x="8" y="14" width="26" height="20" rx="3" fill="#3E2A1E" />
                <path
                  d="M14 14V9a7 7 0 0 1 14 0v5"
                  stroke="#3E2A1E"
                  strokeWidth="2"
                  fill="none"
                />
              </svg>
              <h3>Custom Orders</h3>
              <p>Cakes and bread baskets for events, with a few days' notice — ask us what's possible.</p>
              <span className="price">Quote on request</span>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-strip">
        <div className="wrap">
          <h2>Stop by this week</h2>
          <p>We're open Tuesday through Sunday. Bread tends to sell out by early afternoon, so mornings are best.</p>
          <Link to="/contact" className="btn btn-dark">Get directions</Link>
        </div>
      </section>
    </>
  );
}
