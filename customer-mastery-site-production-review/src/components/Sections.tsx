import { AUDIENCE, AUTHOR, FAQ, LEARN } from '../data/content';
import { PUBLISHER } from '../data/config';

export const Header = () => <header><span><b>AxonBooks</b></span><a className="btn" href="#order">Order the book</a></header>;

export const Hero = () => <section className="hero wrap">
  <div>
    <h1>Your customers may forget what you sell. They’ll never forget how you make them feel.</h1>
    <p><b>CUSTOMER MASTERY UNLEASHED</b> by Dr. Oluwakemi Abudu</p>
    <p className="lead">Discover the emotional art of business. Learn how to understand your customers, create memorable experiences and build relationships that keep them coming back.</p>
    <a className="btn" href="#order">Get your copy</a>
    <p>Paperback from ₦15,000. Five copies ₦35,000. E-book ₦10,000. 7.5% VAT applies. Free nationwide paperback delivery.</p>
  </div>
  <img className="cover" src="/images/cover.jpg" width="800" height="1131" alt="Cover of CUSTOMER MASTERY UNLEASHED by Dr. Oluwakemi Abudu" />
</section>;

export const Benefits = () => <>
  <section className="band"><div className="wrap two">
    <h2>Businesses often lose customers quietly</h2>
    <div><p>The opening chapter, <em>The Silent Losses That Shape Us</em>, looks at what happens when a business misses what customers feel, need or expect. It describes three kinds of disconnection:</p>
    <ul><li><b>Functional:</b> what you offer no longer meets the need.</li><li><b>Emotional:</b> customers no longer feel understood.</li><li><b>Purpose:</b> what you stand for no longer matters to them.</li></ul></div>
  </div></section>
  <section className="wrap"><h2>What you will learn</h2>
    <div className="grid">{LEARN.map(([t, d]) => <div key={t}><h3>{t}</h3><p>{d}</p></div>)}</div></section>
  <section className="wrap two">
    <h2>Why customer experience matters</h2>
    <div><p>Products, pricing, technology and processes all count. But people decide, and their decisions carry emotion.</p><p>The book uses examples from Nokia, Starbucks, Netflix, Blockbuster and Apple to explore experience, innovation, emotional connection and business relevance.</p></div>
  </section>
  <section className="wrap two">
    <blockquote>It began in a small tailor shop in Agbowa-Ikosi, Lagos.</blockquote>
    <p>The author’s early inspiration came from watching her grandmother there. She understood customers by paying attention to their needs, preferences and emotions.</p>
  </section>
  <section className="wrap two"><img src="/images/mockup.jpg" loading="lazy" width="1100" height="1100" alt="Paperback copies showing front, spine and back cover" />
    <div><h2>Who it is for</h2><ul>{AUDIENCE.map(a => <li key={a}>{a}</li>)}</ul></div></section>
</>;

export const Author = () => <section className="band"><div className="wrap two"><h2>About {AUTHOR.name}</h2><div>{AUTHOR.bio.map(p => <p key={p}>{p}</p>)}</div></div></section>;

export const Faq = () => <section className="wrap narrow"><h2>Questions and answers</h2>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>;

export const Footer = () => <><section className="wrap narrow final"><h2>Make your customers feel understood</h2><a className="btn" href="#order">Order your copy</a></section>
  <footer><b>AxonBooks</b><p>CUSTOMER MASTERY UNLEASHED — Distributed by AxonBooks</p>{(PUBLISHER.email || PUBLISHER.phone) && <p>{[PUBLISHER.email, PUBLISHER.phone].filter(Boolean).join(', ')}</p>}</footer>
  <a className="btn sticky" href="#order">Order the book</a></>;
