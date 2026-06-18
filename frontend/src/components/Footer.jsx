import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div>
          <h4>Maple &amp; Crumb</h4>
          <p style={{ maxWidth: "32ch", color: "rgba(255,253,249,0.65)", fontSize: "0.92rem" }}>
            A neighborhood bakery making honest bread and pastries, one small batch at a time.
          </p>
        </div>
        <div>
          <h4>Explore</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/menu">Menu</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4>Visit</h4>
          <ul>
            <li>118 Birchwood Lane</li>
            <li>Open Tue–Sun, 7am–3pm</li>
            <li>hello@mapleandcrumb.example</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">&copy; 2026 Maple &amp; Crumb. Demo site for practice purposes only.</div>
    </footer>
  );
}
