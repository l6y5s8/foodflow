import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span className="footer-logo">🍊 FoodFlow</span>
        <p className="footer-copy">© {new Date().getFullYear()} FoodFlow. Delicious food, delivered fast.</p>
      </div>
    </footer>
  );
}
