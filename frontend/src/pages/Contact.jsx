import { useState } from "react";
import { Link } from "react-router-dom";
import { submitContactMessage } from "../api/client.js";

const initialForm = { name: "", email: "", message: "" };

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("submitting");
    setErrorMessage("");

    try {
      await submitContactMessage(form);
      setStatus("success");
      setForm(initialForm);
    } catch (err) {
      setStatus("error");
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <>
      <div className="page-banner">
        <div className="wrap">
          <h1>Contact Us</h1>
          <div className="crumb"><Link to="/">Home</Link> / Contact</div>
        </div>
      </div>

      <section>
        <div className="wrap">
          <div className="contact-layout">
            <div>
              <span className="section-eyebrow">Get in touch</span>
              <h2>We'd love to hear from you</h2>
              <p style={{ color: "rgba(62,42,30,0.75)" }}>
                Questions about custom orders, wholesale, or just want to know what's fresh
                today — send us a note and we'll get back to you within a day.
              </p>
              <ul className="info-list">
                <li>
                  <div>
                    <strong>Address</strong>
                    118 Birchwood Lane, your city
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Email</strong>
                    hello@mapleandcrumb.example
                  </div>
                </li>
                <li>
                  <div>
                    <strong>Hours</strong>
                    Tuesday–Sunday, 7am–3pm · Closed Mondays
                  </div>
                </li>
              </ul>
            </div>

            <div>
              <form onSubmit={handleSubmit}>
                <div className="form-field">
                  <label htmlFor="name">Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    value={form.message}
                    onChange={handleChange}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" disabled={status === "submitting"}>
                  {status === "submitting" ? "Sending…" : "Send message"}
                </button>

                {status === "success" && (
                  <p className="form-success">Thanks — your message has been sent.</p>
                )}
                {status === "error" && <p className="form-error">{errorMessage}</p>}
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
