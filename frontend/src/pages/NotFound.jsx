import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section>
      <div className="wrap" style={{ textAlign: "center", padding: "60px 0" }}>
        <h1>Page not found</h1>
        <p style={{ color: "rgba(62,42,30,0.7)", marginBottom: 24 }}>
          The page you're looking for doesn't exist.
        </p>
        <Link to="/" className="btn btn-primary">Back to home</Link>
      </div>
    </section>
  );
}
