"use client";

import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Menu, X, Plus, Minus, MoveUpRight, Users, Lightbulb, Network, Mic2, CalendarDays, MapPin, Check, BriefcaseBusiness, Target, Workflow } from "lucide-react";

const nav = [
  { label: "The summit", href: "#summit" },
  { label: "Experience", href: "#experience" },
  { label: "Programme", href: "#programme" },
  { label: "Speakers", href: "#speakers" },
  { label: "Tickets", href: "#tickets" }
];
const tickets = [
  { name: "Explorer", price: "₦7,000", note: "A seat in the room.", perks: ["Full-day summit access", "Keynotes and panel sessions", "Community networking"] },
  { name: "Creator", price: "₦15,000", regular: "₦20,000", note: "For people ready to put ideas to work.", perks: ["Everything in Explorer", "Practical masterclass access", "Priority networking zone", "Digital event resources"], featured: true },
  { name: "Executive", price: "₦55,000", regular: "₦60,000", note: "A closer seat to the conversation.", perks: ["Everything in Creator", "Executive networking experience", "Reserved premium seating", "Speaker interaction opportunity"] }
];
const audience = [
  { icon: BriefcaseBusiness, title: "Founders & operators", copy: "Build stronger foundations, make better decisions and create businesses that can grow beyond the founder." },
  { icon: Target, title: "Professionals & leaders", copy: "Bring fresh thinking to your work, sharpen your leadership and expand your professional perspective." },
  { icon: Lightbulb, title: "Creators & innovators", copy: "Turn ideas, skills and creative energy into useful products, services and opportunities." },
  { icon: Users, title: "Students & emerging talent", copy: "Learn from people doing the work and build relationships that can shape your next move." }
];
const faqs = [
  ["When and where is EVOLVE taking place?", "The inaugural summit is planned for March 2027 in Nigeria. The exact date and venue will be announced once confirmed."],
  ["Who is the summit for?", "Founders, entrepreneurs, professionals, creators, students and emerging leaders who want to build with more clarity and intention."],
  ["What will the programme cover?", "The planned focus areas include business structures and systems, sales and marketing, practical applications of AI, leadership and meaningful networking. The final agenda will be announced later."],
  ["Can I register or pay now?", "Not yet. The ticket tiers and prices shown are proposed and remain subject to organiser approval. Registration and payment are not open."],
  ["Who is speaking?", "Confirmed keynote speakers, panelists and masterclass leaders will be announced on this website."]
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("motion-enabled");
    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  return <main id="top">
    <header className={menuOpen ? "site-header dynamic-island is-expanded" : "site-header dynamic-island"}>
      <a className="brand" href="#top" aria-label="EVOLVE Business Summit home" onClick={()=>setMenuOpen(false)}><span className="brand-symbol" aria-hidden="true"><MoveUpRight size={21} strokeWidth={3}/></span><span className="brand-name">EVOLVE<small>BUSINESS SUMMIT</small></span></a>
      <span className="island-status" aria-hidden="true"><i/> 2027 EDITION</span>
      <button className="menu-button" onClick={()=>setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="primary-navigation">{menuOpen ? <X size={21} strokeWidth={2}/> : <Menu size={21} strokeWidth={2}/>}</button>
      <nav id="primary-navigation" aria-label="Main navigation" className={menuOpen ? "main-nav is-open" : "main-nav"}>{nav.map(n=><a key={n.href} href={n.href} onClick={()=>setMenuOpen(false)}>{n.label}<ArrowUpRight size={13}/></a>)}<a className="header-cta" href="#tickets" onClick={()=>setMenuOpen(false)}>Explore tickets <ArrowUpRight size={15}/></a></nav>
    </header>
    {menuOpen&&<button className="nav-scrim" aria-label="Close navigation" onClick={()=>setMenuOpen(false)}/ >}

    <section className="hero">
      <div className="hero-gridline"/>
      <div className="hero-meta"><span>01 / THE GATHERING</span><span>FOR PEOPLE BUILDING WHAT COMES NEXT</span></div>
      <div className="hero-main">
        <div className="hero-copy">
          <p className="eyebrow"><span/> EVOLVE BUSINESS SUMMIT / 2027</p>
          <h1>BUILDING<br/><em>BEYOND</em><br/>SURVIVAL<span className="blue-period">.</span></h1>
          <div className="hero-bottom">
            <p>A gathering for people ready to move beyond survival, build with intention and shape what comes next.</p>
            <a href="#summit" className="discover-link"><span>DISCOVER EVOLVE</span><ArrowDownRight size={19}/></a>
          </div>
        </div>
        <aside className="hero-side" aria-label="Event details">
          <div className="side-top"><span>THE INAUGURAL EDITION</span><span>NO. 001</span></div>
          <div className="year-mark">27<span>’</span></div>
          <div className="side-rule"/>
          <div className="event-facts"><div><CalendarDays/><span><b>March 2027</b><small>Exact date to be announced</small></span></div><div><MapPin/><span><b>Nigeria</b><small>Venue to be announced</small></span></div></div>
          <div className="side-bottom">BUILDING BEYOND SURVIVAL.</div>
        </aside>
      </div>
      <div className="hero-foot"><span>IDEAS INTO ACTION</span><span className="hero-foot-line"/><span>PEOPLE INTO POSSIBILITIES</span><span className="hero-foot-line"/><span>BUILT FOR WHAT'S NEXT</span></div>
    </section>

    <div className="evolve-ticker" aria-label="EVOLVE Business Summit message"><div className="evolve-ticker-track"><span>BUILD BEYOND SURVIVAL</span><b>✦</b><span>IDEAS INTO ACTION</span><b>✳</b><span>PEOPLE INTO POSSIBILITIES</span><b>✳</b><span>BUILD BEYOND SURVIVAL</span><b>✳</b><span>IDEAS INTO ACTION</span><b>✳</b><span>PEOPLE INTO POSSIBILITIES</span><b>✳</b></div></div>

    <section data-reveal className="intro section-shell" id="summit">
      <div className="section-label"><span>01</span><b>WHY WE GATHER</b></div>
      <div className="intro-content"><p className="eyebrow blue">A DIFFERENT KIND OF BUSINESS SUMMIT</p><h2>We have learned to survive.<br/><span>Now it is time to build.</span></h2><div className="intro-lower"><p>Across Africa, brilliant people are building with limited resources, uncertain systems and relentless pressure. EVOLVE creates space to pause, learn from one another and leave with a clearer way forward.</p><div className="intro-note"><span>THE NEXT CHAPTER</span><b>Starts with<br/>a decision.</b><ArrowUpRight/></div></div></div>
    </section>

    <section data-reveal className="statement">
      <div className="statement-inner"><span className="statement-kicker">THE EVOLVE POINT OF VIEW / 2027</span><h2>Less noise.<br/>More <em>clarity.</em><br/>Less motion.<br/>More <em>meaningful progress.</em></h2><div className="statement-bottom"><span>BUILD WITH PURPOSE.</span><span>MOVE WITH PEOPLE.</span><span>MAKE IT LAST.</span></div></div>
      <div className="statement-number">E<span>.</span></div>
    </section>

    <section data-reveal className="event-world" aria-label="The EVOLVE event identity">
      <div className="event-world-copy">
        <div className="section-label light"><span>02</span><b>MORE THAN A CONFERENCE</b></div>
        <p className="eyebrow">THE ROOM. THE ENERGY. THE PEOPLE.</p>
        <h2>A bold idea<br/>deserves a <em>bold room.</em></h2>
        <p>EVOLVE is being shaped as a full event experience: a strong visual identity, purposeful conversations, practical learning and a room designed to bring ambitious people together.</p>
        <div className="world-tags"><span>KEYNOTES</span><span>MASTERCLASSES</span><span>NETWORKING</span></div>
      </div>
      <div className="event-world-visual">
        <div className="world-photo" role="img" aria-label="Business conference audience in a large auditorium">
          <div className="world-photo-shade"></div>
          <div className="world-photo-caption"><span>THE NEXT CHAPTER</span><b>STARTS IN THE ROOM.</b></div>
        </div>
        <div className="world-poster">
          <span className="poster-topline">EVOLVE / BUSINESS SUMMIT / 2027</span>
          <div className="poster-hash">#</div>
          <div className="poster-wordmark">BUILDING<br/><em>BEYOND</em><br/>SURVIVAL.</div>
          <span className="poster-edition">INAUGURAL EDITION · NIGERIA</span>
        </div>
        <div className="world-lanyard">
          <div className="lanyard-loop"></div>
          <div className="lanyard-card"><span>EVOLVE</span><b>BUILDER</b><small>BUSINESS SUMMIT / 2027</small><i>BUILD BEYOND.</i></div>
        </div>
        <div className="world-stamp">MARCH<br/><b>’27</b></div>
      </div>
    </section>

    <section data-reveal className="experience section-shell" id="experience">
      <div className="section-heading"><div><div className="section-label"><span>03</span><b>WHAT YOU TAKE HOME</b></div><h2>Make the room<br/><span>work for you.</span></h2></div><p>A focused experience built around perspective, practical business knowledge and relationships that can help turn ambition into progress.</p></div>
      <div className="benefit-grid">
        <article data-reveal className="benefit-card"><div className="benefit-top"><span>01 / PERSPECTIVE</span><Lightbulb/></div><div className="benefit-index">01</div><h3>Think<br/>differently.</h3><p>Challenge familiar assumptions and see new possibilities in the work ahead.</p><ArrowUpRight className="benefit-arrow"/></article>
        <article data-reveal className="benefit-card benefit-blue"><div className="benefit-top"><span>02 / PRACTICE</span><Workflow/></div><div className="benefit-index">02</div><h3>Build<br/>smarter.</h3><p>Explore business systems, sales, marketing and useful applications of AI.</p><ArrowUpRight className="benefit-arrow"/></article>
        <article data-reveal className="benefit-card"><div className="benefit-top"><span>03 / PEOPLE</span><Network/></div><div className="benefit-index">03</div><h3>Find your<br/>people.</h3><p>Connect with founders, professionals and ambitious people who understand the work.</p><ArrowUpRight className="benefit-arrow"/></article>
      </div>
    </section>

    <section data-reveal className="audience section-shell" id="audience">
      <div className="section-heading"><div><div className="section-label"><span>04</span><b>WHO SHOULD BE IN THE ROOM</b></div><h2>Different paths.<br/><span>Shared ambition.</span></h2></div><p>EVOLVE is designed for people at different stages of the journey who are serious about learning, building and contributing.</p></div>
      <div className="audience-grid">{audience.map((item,i)=><article data-reveal className="audience-card" key={item.title}><div className="audience-card-top"><span>0{i+1} / AUDIENCE</span><item.icon size={21}/></div><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
    </section>

    <section data-reveal className="programme" id="programme">
      <div className="programme-shell"><div className="section-label light"><span>05</span><b>THE SUMMIT EXPERIENCE</b></div><div className="programme-layout"><div className="programme-intro"><p className="eyebrow">ONE DAY. NEW POSSIBILITIES.</p><h2>From ideas<br/>to <em>action.</em></h2><p>A full-day programme moving from bold ideas to useful execution. Session details and timings will be confirmed with the speaker lineup and venue.</p><a href="#tickets" className="outline-link">Explore ticket options <ArrowUpRight size={16}/></a></div><div className="programme-list">{[["ARRIVAL","Arrive & connect","Meet the room, find your people and set an intention for the day."],["SESSION 01","Learn & challenge","Keynotes and panel conversations on the realities of building."],["SESSION 02","Build & apply","Practical masterclasses on systems, sales, marketing and AI."],["CLOSING","Connect & move forward","Turn useful insights into relationships and next steps."]].map(([time,title,desc],i)=><div data-reveal className="programme-row" key={time}><span>{time}</span><div><h3>{title}</h3><p>{desc}</p></div><span className="programme-count">0{i+1}</span></div>)}</div></div></div>
    </section>

    <section data-reveal className="voices section-shell" id="speakers">
      <div className="voices-art"><div className="voices-art-top"><span>THE PEOPLE</span><span>THE IDEAS</span></div><div className="voices-letters">VO<br/>ICES<span>.</span></div><div className="voices-art-bottom"><span>EVOLVE BUSINESS SUMMIT</span><span>2027 / NIGERIA</span></div></div>
      <div className="voices-copy"><div className="section-label"><span>06</span><b>THE VOICES</b></div><p className="eyebrow blue">GOOD IDEAS NEED GOOD CONVERSATIONS</p><h2>Learn from<br/><span>the doers.</span></h2><p>The summit will bring together experienced founders, operators and professionals for honest conversations about building, leading and creating lasting value. Confirmed names will be published here.</p><div className="voice-types"><span><Mic2/> KEYNOTE SPEAKERS</span><span><Users/> PANEL CONVERSATIONS</span><span><Lightbulb/> MASTERCLASS LEADERS</span></div><small>LINEUP TO BE ANNOUNCED</small></div>
    </section>

    <section data-reveal className="tickets section-shell" id="tickets">
      <div className="section-heading"><div><div className="section-label"><span>07</span><b>YOUR PLACE IN THE ROOM</b></div><h2>Choose your<br/><span>way to EVOLVE.</span></h2></div><p>Three proposed ways to experience the inaugural summit. Pricing and inclusions remain subject to organiser approval.</p></div>
      <div className="ticket-grid">{tickets.map((t,i)=><article data-reveal className={t.featured?"ticket-card ticket-featured":"ticket-card"} key={t.name}><div className="ticket-card-head"><span>0{i+1} / ACCESS</span>{t.featured&&<b>FEATURED</b>}</div><h3>{t.name}</h3><p>{t.note}</p><div className="ticket-amount">{t.price}{t.regular&&<del>{t.regular}</del>}</div><small className="ticket-unit">PROPOSED PRICE · PER PERSON</small><div className="ticket-separator"/><ul>{t.perks.map(p=><li key={p}><Check size={14}/>{p}</li>)}</ul><a href="/register" className="ticket-link">View registration preview <ArrowUpRight size={16}/></a></article>)}</div>
      <p className="ticket-disclaimer">Registration and payment are not open yet. Prices, benefits, availability and terms remain subject to organiser confirmation. No payment is collected on this preview.</p>
    </section>

    <section data-reveal className="partners">
      <div className="section-label light"><span>08</span><b>BUILD WITH US</b></div><div className="partners-layout"><div><h2>The future is<br/><em>built together.</em></h2><p>Join the team shaping a practical, ambitious gathering for Africa’s next generation of business builders.</p></div><div className="partner-links"><a data-reveal href="/get-involved?type=sponsor"><span>01</span> SPONSOR THE SUMMIT <ArrowUpRight/></a><a data-reveal href="/get-involved?type=partner"><span>02</span> BECOME A PARTNER <ArrowUpRight/></a><a data-reveal href="/get-involved?type=volunteer"><span>03</span> VOLUNTEER WITH US <ArrowUpRight/></a><small>Enquiry contacts will be published soon.</small></div></div>
    </section>

    <section data-reveal className="faq section-shell">
      <div className="section-label"><span>09</span><b>GOOD TO KNOW</b></div><div className="faq-layout"><h2>Questions.<br/><span>Clear answers.</span></h2><div className="faq-list">{faqs.map(([q,a],i)=><div className="faq-item" key={q}><button onClick={()=>setFaqOpen(faqOpen===i?null:i)} aria-expanded={faqOpen===i} aria-controls={`faq-answer-${i}`}><span>{q}</span>{faqOpen===i?<Minus/>:<Plus/>}</button>{faqOpen===i&&<p id={`faq-answer-${i}`}>{a}</p>}</div>)}</div></div>
    </section>

    <footer id="contact" className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column">
          <a className="brand footer-brand" href="#top" aria-label="EVOLVE Business Summit home"><span className="brand-symbol" aria-hidden="true"><MoveUpRight size={24} strokeWidth={3}/></span><span className="brand-name">EVOLVE<small>BUSINESS SUMMIT</small></span></a>
          <p className="footer-description">A gathering for people ready to move beyond survival, build with intention and shape what comes next.</p>
          <span className="footer-organiser">ORGANISED BY<br/><b>BLUE HORIZON ORGANIZATION</b></span>
        </div>
        <div className="footer-column"><span className="footer-heading">EXPLORE</span><a href="#summit">The summit</a><a href="#experience">The experience</a><a href="#programme">Programme</a><a href="#speakers">Speakers</a><a href="#tickets">Ticket options</a></div>
        <div className="footer-column"><span className="footer-heading">GET INVOLVED</span><a href="#tickets">Attend the summit</a><a href="/get-involved?type=sponsor">Sponsor the summit</a><a href="/get-involved?type=partner">Become a partner</a><a href="/get-involved?type=volunteer">Volunteer with us</a></div>
        <div className="footer-event-column"><span className="footer-heading">EVENT DETAILS</span><div className="footer-event-detail"><small>WHEN</small><b>March 2027</b><span>Exact date to be announced</span></div><div className="footer-event-detail"><small>WHERE</small><b>Nigeria</b><span>Venue to be announced</span></div><a href="#tickets" className="footer-event-cta">EXPLORE TICKETS <ArrowUpRight size={15}/></a></div>
      </div>
      <div className="footer-statement">BUILDING<br/><em>BEYOND SURVIVAL.</em></div>
      <div className="footer-bottom"><span>© 2027 EVOLVE BUSINESS SUMMIT</span><span>ALL EVENT DETAILS SUBJECT TO OFFICIAL CONFIRMATION</span><a href="#top" className="footer-top-link">BACK TO TOP <ArrowUpRight size={16}/></a></div>
    </footer>
  </main>;
}