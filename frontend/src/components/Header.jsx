import { useState } from "react";
import { NavLink } from "react-router-dom";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

  return (
    <header className="site-header">
      <div className="wrap">
        <NavLink to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <svg className="brand-mark" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M20 4C13 8 9 15 9 22c0 6 5 11 11 11s11-5 11-11c0-7-4-14-11-18z"
              fill="#C77B3D"
            />
            <path
              d="M20 11v18M14 17l6 4 6-4"
              stroke="#FAF3E8"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </svg>
          Maple &amp; Crumb
        </NavLink>

        <button
          className="nav-toggle"
          aria-label="Toggle menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          &#9776;
        </button>

        <nav>
          <ul className={menuOpen ? "open" : undefined}>
            <li>
              <NavLink to="/" className={linkClass} onClick={() => setMenuOpen(false)}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/about" className={linkClass} onClick={() => setMenuOpen(false)}>
                About
              </NavLink>
            </li>
            <li>
              <NavLink to="/menu" className={linkClass} onClick={() => setMenuOpen(false)}>
                Menu
              </NavLink>
            </li>
            <li>
              <NavLink to="/contact" className={linkClass} onClick={() => setMenuOpen(false)}>
                Contact
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
