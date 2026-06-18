import { Link } from "react-router-dom";

export default function About() {
  return (
    <>
      <div className="page-banner">
        <div className="wrap">
          <h1>About Us</h1>
          <div className="crumb"><Link to="/">Home</Link> / About</div>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="section-head" style={{ marginBottom: 8 }}>
            <span className="section-eyebrow">How we started</span>
            <h2>From a market stall to a corner shop</h2>
          </div>
          <p
            style={{
              maxWidth: 640,
              margin: "0 auto 8px",
              color: "rgba(62,42,30,0.78)",
              textAlign: "center",
            }}
          >
            Maple &amp; Crumb began in 2014 as a single folding table at the Saturday farmers
            market, selling loaves baked overnight in a home oven. A few regulars turned into a
            line out the door, and within two years we'd moved into a small storefront on
            Birchwood Lane — same recipes, same early mornings, just a bigger oven.
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="section-head">
            <span className="section-eyebrow">What we believe</span>
            <h2>Three things we won't compromise on</h2>
          </div>
          <div className="values">
            <div className="card">
              <h3>Real ingredients</h3>
              <p>Flour, water, salt, and time. No preservatives, no shortcuts, no mystery additives.</p>
            </div>
            <div className="card">
              <h3>Small batches</h3>
              <p>We bake only what we can make well in a day, even if that means selling out early.</p>
            </div>
            <div className="card">
              <h3>Neighborhood first</h3>
              <p>We're a local shop for local people — regulars by name, not loyalty numbers.</p>
            </div>
          </div>

          <div className="team-note">
            <strong style={{ display: "block", marginBottom: 4 }}>A note from the kitchen</strong>
            <p style={{ margin: 0, color: "rgba(62,42,30,0.78)" }}>
              Most days you'll find two or three of us in before sunrise, shaping dough and
              pulling the first loaves by 6am. We're a small team on purpose — it keeps every
              loaf something we'd be glad to put our name on.
            </p>
          </div>
        </div>
      </section>

      <section className="cta-strip">
        <div className="wrap">
          <h2>Curious what's baking today?</h2>
          <p>Check the menu, or just stop in — the smell usually tells you before the sign does.</p>
          <Link to="/menu" className="btn btn-dark">View the menu</Link>
        </div>
      </section>
    </>
  );
}
