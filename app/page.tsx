"use client";

import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Menu, X, Plus, Minus, MoveUpRight, Users, Lightbulb, Network, Mic2, CalendarDays, MapPin, Check, BriefcaseBusiness, Target, Workflow } from "lucide-react";

const nav = [
  { label: "About EBS", href: "#summit" },
  { label: "Speakers", href: "#speakers" },
  { label: "Experience", href: "#experience" },
  { label: "Programme", href: "#programme" },
  { label: "Sponsorship", href: "#sponsorship" },
  { label: "Volunteers", href: "#volunteers" },
  { label: "Contact", href: "#contact" },
  { label: "Tickets", href: "#tickets" }
];
const tickets = [
  { name: "Explorer", price: "₦7,000", note: "Your entry point into the EVOLVE experience.", includes: "What this pass includes will be announced by the organisers." },
  { name: "Creator", price: "₦15,000", regular: "₦20,000", note: "For individuals ready to invest in their learning, connections and growth.", includes: "Early bird price. Regular price ₦20,000. Pass inclusions will be announced by the organisers.", featured: true },
  { name: "Executive", price: "₦55,000", regular: "₦60,000", note: "A premium participation category for individuals seeking an elevated summit experience.", includes: "Early bird price. Regular price ₦60,000. Pass inclusions will be announced by the organisers." }
];
const audience = [
  { icon: Lightbulb, title: "Aspiring Entrepreneurs", copy: "People with business ideas who want to understand how to start, structure and build sustainable businesses." },
  { icon: BriefcaseBusiness, title: "Business Owners", copy: "Entrepreneurs looking for better strategies, fresh perspectives and opportunities to grow or scale their businesses." },
  { icon: Target, title: "Young Professionals", copy: "Individuals looking to develop their capabilities, improve their decision-making and advance professionally." },
  { icon: Users, title: "Ambitious Young People", copy: "People who want to discover opportunities, develop valuable skills and position themselves for the future." },
  { icon: Network, title: "Emerging Leaders", copy: "Individuals interested in developing their leadership capacity and learning how to build and manage people and organisations." },
  { icon: Workflow, title: "Career and Business Explorers", copy: "People interested in entrepreneurship, business development and discovering new possibilities." }
];
const benefitImages = ["https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85"];
const audienceImages = ["https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=85"];
const benefits = [
  ["Practical Business Knowledge", "Learn from experienced professionals and gain insights you can apply to your business, career and personal development."],
  ["Better Thinking and Decision-Making", "Explore mental models, critical thinking and strategic approaches to solving problems and recognising opportunities."],
  ["Business Growth Insights", "Understand the principles of business development, strategic planning, leadership and sustainable growth."],
  ["Meaningful Networking", "Connect with entrepreneurs, professionals, business owners and ambitious individuals from different backgrounds."],
  ["Business and Funding Opportunities", "Discover business development resources, potential funding pathways and opportunities to connect with relevant stakeholders."],
  ["Continued Learning", "Discover the DLI Business Academy and its vision for providing structured business education, entrepreneurship and leadership development."]
];
const masterclasses = [
  ["Business Structures & Systems", "Learn how to build the structures, processes, and systems that help businesses operate effectively and grow sustainably."],
  ["Sales & Marketing", "Explore practical strategies for attracting customers, communicating value, improving conversions, and growing revenue."],
  ["Leveraging Artificial Intelligence", "Discover how to use AI tools and workflows to improve productivity, streamline operations, and unlock new business opportunities."]
];
const sessions = [
  ["Mental Models", "Understanding how we think, interpret information, make decisions and approach problems."],
  ["Business Vision & Planning", "Developing a clear business vision and translating aspirations into practical strategies and achievable goals."],
  ["The Limits of the Obvious", "Why what you know may be the very thing holding you back."]
];
const expected = ["Three keynote presentations", "Practical teaching sessions", "Interactive audience engagement", "Question-and-answer sessions", "Business networking", "Business exhibition and vendor opportunities", "Introduction to DLI Business Academy", "Opportunities to connect with speakers and other builders"];
const partnershipAreas = ["Financial sponsorship", "Media and publicity partnerships", "Technology and equipment support", "Venue and logistics support", "Refreshments and hospitality", "Business exhibition partnerships", "Training and educational partnerships", "Other strategic collaborations"];
const volunteerBenefits = ["Event planning and execution", "Event marketing and digital promotion", "Community engagement", "Communication and teamwork", "Event coordination and operations", "Creative and promotional activities", "Certifications"];
const faqs = [
  ["What is EVOLVE Business Summit?", "EVOLVE Business Summit is a business and personal development gathering designed to equip aspiring entrepreneurs, existing business owners, professionals and ambitious individuals with the knowledge, perspectives and practical skills required to think strategically, identify opportunities and build successful ventures in Nigeria."],
  ["Who should attend EBS?", "The summit is designed for aspiring entrepreneurs, business owners, young professionals, ambitious young people, emerging leaders, and people exploring career and business opportunities."],
  ["When and where will the summit take place?", "The inaugural edition is planned for March 2027 in Nigeria. The exact date and venue will be announced by the organisers."],
  ["How much does registration cost?", "The proposed ticket prices are Explorer ₦7,000, Creator ₦15,000 early bird (₦20,000 regular), and Executive ₦55,000 early bird (₦60,000 regular). Pricing and availability remain subject to official confirmation."],
  ["What is included in each ticket category?", "Ticket inclusions will be announced by the organisers. Please check official event updates before making plans."],
  ["Can I attend if I don't currently own a business?", "Yes. EBS is also for aspiring entrepreneurs, young professionals, ambitious young people, emerging leaders and career or business explorers."],
  ["Will there be practical training sessions?", "Yes. The planned masterclasses cover business structures and systems, sales and marketing, and leveraging artificial intelligence."],
  ["Will the event feature networking opportunities?", "Yes. The summit is designed to help attendees connect with entrepreneurs, business owners, professionals and ambitious individuals, exchange ideas and discover potential collaborations."],
  ["How can I become a sponsor?", "Use the sponsorship enquiry form on this website to tell the organising team about your organisation and the support you are considering. A submission is an enquiry, not a sponsorship agreement."],
  ["How can I become a volunteer?", "Use the volunteer enquiry form to share your skills, availability and interest in supporting event planning, marketing, community engagement, communications or operations."],
  ["How can I contact the organisers?", "Official email, WhatsApp and social contact details will be published once confirmed."]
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
      <nav id="primary-navigation" aria-label="Main navigation" className={menuOpen ? "main-nav is-open" : "main-nav"}>{nav.map(n=><a key={n.href} href={n.href} onClick={()=>setMenuOpen(false)}>{n.label}<ArrowUpRight size={13}/></a>)}<a className="header-cta" href="/register" onClick={()=>setMenuOpen(false)}>Get your ticket <ArrowUpRight size={15}/></a></nav>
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
            <div className="hero-actions"><a href="/register" className="hero-action-primary">Get your ticket <ArrowUpRight size={16}/></a><a href="/get-involved?type=sponsor" className="hero-action-secondary">Become a sponsor <ArrowUpRight size={16}/></a></div>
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
      <div className="intro-content"><p className="eyebrow blue">INTRODUCING EBS</p><h2>What exactly is<br/><span>EVOLVE Business Summit?</span></h2><div className="intro-lower"><p>EVOLVE Business Summit is a business and personal development gathering designed to equip aspiring entrepreneurs, existing business owners, professionals and ambitious individuals with the knowledge, perspectives and practical skills required to think strategically, identify opportunities and build successful ventures in Nigeria. Organised by Blue Horizon Organization, EBS brings together experienced business professionals, entrepreneurs and industry experts for a day of practical learning, meaningful conversations, networking and business development. This is more than a gathering to hear inspiring stories. It is an opportunity to gain knowledge, ask questions, discover opportunities and connect with people who are building.</p><figure className="intro-reference-photo"><img src="https://evolve-business-summit.lovable.app/__l5e/assets-v1/56c1fe63-28ff-4a80-b758-26c94e789388/summit-about.jpg" alt="A participant taking notes during a business workshop" loading="lazy"/><figcaption>LEARN. CONNECT. BUILD.</figcaption></figure><div className="intro-note"><span>THE NEXT CHAPTER</span><b>Starts with<br/>a decision.</b><ArrowUpRight/></div></div></div>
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
        <div className="world-photo" role="img" aria-label="Business conference audience in a large auditorium"><img src="https://evolve-business-summit.lovable.app/__l5e/assets-v1/4be7e0f9-f68e-4d37-92c8-660314b9d35e/summit-stage.jpg" alt="A business summit stage prepared for speakers" loading="lazy"/>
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
      <div className="section-heading"><div><div className="section-label"><span>03</span><b>WHAT YOU STAND TO GAIN</b></div><h2>More than knowledge.<br/><span>More than connections.</span></h2></div><p>A day at EVOLVE is an opportunity to gain perspectives, acquire practical knowledge and make connections that can influence your next move.</p></div>
      <div className="benefit-grid">{benefits.map(([title,copy],i)=><article data-reveal className={i===1?"benefit-card benefit-blue":"benefit-card"} key={title}><img className="section-card-photo" src={benefitImages[i]} alt="" loading="lazy"/><div className="benefit-top"><span>0{i+1} / OUTCOME</span>{i===3?<Network/>:i===4?<Target/>:i===5?<Lightbulb/>:<Workflow/>}</div><div className="benefit-index">0{i+1}</div><h3>{title}</h3><p>{copy}</p><ArrowUpRight className="benefit-arrow"/></article>)}</div>
    </section>

    <section data-reveal className="audience section-shell" id="audience">
      <div className="section-heading"><div><div className="section-label"><span>04</span><b>WHO SHOULD BE IN THE ROOM</b></div><h2>Different paths.<br/><span>Shared ambition.</span></h2></div><p>EVOLVE is designed for people at different stages of the journey who are serious about learning, building and contributing.</p></div>
      <div className="audience-grid">{audience.map((item,i)=><article data-reveal className="audience-card" key={item.title}><img className="audience-card-photo" src={audienceImages[i]} alt="" loading="lazy"/><div className="audience-card-top"><span>0{i+1} / AUDIENCE</span><item.icon size={21}/></div><h3>{item.title}</h3><p>{item.copy}</p></article>)}</div>
    </section>

    <section data-reveal className="programme" id="programme">
      <div className="programme-shell"><div className="section-label light"><span>05</span><b>WHAT TO EXPECT</b></div><div className="programme-layout"><div className="programme-intro"><p className="eyebrow">A FULL DAY OF LEARNING, CONNECTIONS AND POSSIBILITIES</p><h2>Ideas that<br/>move into <em>action.</em></h2><p>Featuring three keynote presentations, practical teaching sessions, interactive audience engagement, question-and-answer sessions, business networking, business exhibition and vendor opportunities, an introduction to DLI Business Academy, and opportunities to connect with speakers and other builders.</p><a href="/register" className="outline-link">Get your ticket <ArrowUpRight size={16}/></a></div><div className="programme-list">{expected.map((item,i)=><div data-reveal className="programme-row" key={item}><img className="programme-row-photo" src={["https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=500&q=85","https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=500&q=85","https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=500&q=85","https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=500&q=85","https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=500&q=85","https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=500&q=85","https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=500&q=85","https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=500&q=85"][i]} alt="" loading="lazy"/><span>0{i+1}</span><div><h3>{item}</h3><p>{i===0?"Three keynote presentations from speakers to be announced.":i===4?"Meet entrepreneurs, professionals, business owners and ambitious individuals.":"Details and timings will be confirmed by the organisers."}</p></div><span className="programme-count">0{i+1}</span></div>)}</div></div><div className="masterclass-block"><p className="eyebrow">EVOLVE MASTERCLASS</p><h2>Practical knowledge. Real-world skills.<br/><em>Better business decisions.</em></h2><div className="audience-grid">{masterclasses.map(([title,copy],i)=><article className="audience-card" key={title}><img className="audience-card-photo" src={["https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=900&q=85"][i]} alt="" loading="lazy"/><div className="audience-card-top"><span>MASTERCLASS 0{i+1}</span><Lightbulb size={21}/></div><h3>{title}</h3><p>{copy}</p></article>)}</div></div><div className="masterclass-block session-topics"><p className="eyebrow">EXPLORE THE SESSIONS</p><h2>Ideas that challenge.<br/><em>Knowledge that empowers.</em></h2><div className="audience-grid">{sessions.map(([title,copy],i)=><article className="audience-card" key={title}><img className="audience-card-photo" src={["https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85"][i]} alt="" loading="lazy"/><div className="audience-card-top"><span>SESSION 0{i+1}</span><span>TO BE ANNOUNCED</span></div><h3>{title}</h3><p>{copy}</p><small>SPEAKER / TO BE ANNOUNCED</small></article>)}</div></div></div>
    </section>

    <section data-reveal className="voices section-shell" id="speakers">
      <div className="voices-art"><div className="voices-art-top"><span>THE PEOPLE</span><span>THE IDEAS</span></div><div className="voices-letters">VO<br/>ICES<span>.</span></div><div className="voices-art-bottom"><span>EVOLVE BUSINESS SUMMIT</span><span>2027 / NIGERIA</span></div></div>
      <div className="voices-copy"><div className="section-label"><span>06</span><b>MEET THE SPEAKERS</b></div><p className="eyebrow blue">GOOD IDEAS NEED GOOD CONVERSATIONS</p><h2>Meet the minds<br/><span>behind the conversations.</span></h2><p>Learn from experienced entrepreneurs, business professionals and thought leaders bringing practical knowledge, unique perspectives and valuable lessons to the table.</p><div className="voice-types"><span><Mic2/> KEYNOTE SPEAKERS</span><span><Users/> PANELISTS</span><span><Lightbulb/> FACILITATORS</span></div><div className="speaker-placeholder-grid">{["HOST","KEYNOTE 01","KEYNOTE 02","KEYNOTE 03","PANELIST 01","PANELIST 02","PANELIST 03","PANELIST 04"].map((label,i)=><div className="speaker-placeholder" key={label}><div className="speaker-photo-placeholder"><img src={["https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=640&q=85","https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=640&q=85","https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=640&q=85","https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=640&q=85","https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=640&q=85","https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=640&q=85","https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=640&q=85","https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=640&q=85"][i]} alt={`Illustrative portrait for ${label.toLowerCase()}`} loading="lazy"/></div><span>{label}</span><b>TO BE ANNOUNCED</b><small>Illustrative portrait only. Final profile to be confirmed.</small></div>)}</div><small>LINEUP TO BE ANNOUNCED</small></div>
    </section>

    <section data-reveal className="networking section-shell" id="networking">
      <div className="section-heading"><div><div className="section-label"><span>07</span><b>THE NETWORKING EXPERIENCE</b></div><h2>Your next important<br/><span>connection could be in the room.</span></h2></div><p>Great opportunities often begin with meaningful conversations. EVOLVE creates an environment where entrepreneurs, business owners, professionals, aspiring founders and ambitious individuals can meet, exchange ideas, share experiences and discover opportunities for collaboration.</p></div>
      <div className="networking-photo"><img src="https://evolve-business-summit.lovable.app/__l5e/assets-v1/9d5ee36a-f77a-472d-b30d-afe96f52b29e/summit-networking.jpg" alt="Attendees networking at a business event" loading="lazy"/><span>CONVERSATIONS THAT CREATE OPPORTUNITIES</span></div><div className="networking-points">{["Connect with fellow entrepreneurs","Meet business professionals","Exchange ideas and experiences","Discover potential collaborations","Expand your professional network"].map((item,i)=><div className="networking-point" key={item}><span>0{i+1}</span><b>{item}</b><ArrowUpRight size={17}/></div>)}</div>
      <a href="/register" className="ticket-link">Be part of the experience <ArrowUpRight size={16}/></a>
    </section>

    <section data-reveal className="tickets section-shell" id="tickets">
      <div className="section-heading"><div><div className="section-label"><span>07</span><b>YOUR PLACE IN THE ROOM</b></div><h2>Choose your<br/><span>way to EVOLVE.</span></h2></div><p>Three proposed ways to experience the inaugural summit. Pricing and inclusions remain subject to organiser approval.</p></div>
      <div className="ticket-grid">{tickets.map((t,i)=><article data-reveal className={t.featured?"ticket-card ticket-featured":"ticket-card"} key={t.name}><img className="ticket-card-photo" src={["https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=900&q=85"][i]} alt="" loading="lazy"/><div className="ticket-card-head"><span>0{i+1} / PASS</span>{t.featured&&<b>EARLY BIRD</b>}</div><h3>{t.name} Pass</h3><p>{t.note}</p><div className="ticket-amount">{t.price}{t.regular&&<del>{t.regular}</del>}</div>{t.regular&&<small className="ticket-unit">EARLY BIRD · REGULAR {t.regular}</small>}<div className="ticket-separator"/><p>{t.includes}</p><a href="/register" className="ticket-link">Get {t.name} Pass <ArrowUpRight size={16}/></a></article>)}</div>
      <p className="ticket-disclaimer">Registration and payment are not open yet. Prices, benefits, availability and terms remain subject to organiser confirmation. No payment is collected on this preview.</p>
    </section>

    <section data-reveal className="partners" id="sponsorship">
      <div className="section-label light"><span>08</span><b>SPONSORSHIP / PARTNERSHIP</b></div><div className="partners-layout"><div><img className="sponsor-feature-photo" src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=85" alt="Business partners collaborating at a meeting" loading="lazy"/><h2>Partner with us.<br/><em>Create impact.</em></h2><p>EVOLVE Business Summit provides an opportunity for organisations, brands, businesses and individuals to connect with an ambitious audience, support business development and contribute to an environment where ideas, knowledge and opportunities can thrive. We welcome partnerships and sponsorship from organisations interested in entrepreneurship, business development, education, innovation and leadership.</p><a href="/get-involved?type=sponsor" className="outline-link">Discuss a partnership <ArrowUpRight size={16}/></a><p>Sponsorship deck will be available here soon.</p></div><div className="partner-links"><span className="footer-heading">POSSIBLE PARTNERSHIP AREAS</span>{partnershipAreas.map((item,i)=><div className="partner-area" key={item}><span>0{i+1}</span>{item}</div>)}<small>Your partnership is more than visibility. It is an opportunity to contribute to growth.</small></div></div>
    </section>
    <section data-reveal className="audience section-shell" id="volunteers"><div className="section-heading"><div><div className="section-label"><span>09</span><b>VOLUNTEER WITH EVOLVE</b></div><h2>Be part of the team<br/><span>behind the experience.</span></h2></div><p>We're bringing together passionate, committed and enthusiastic individuals who want to contribute to the success of EVOLVE Business Summit while gaining practical experience along the way.</p></div><div className="volunteer-feature-photo"><img src="https://evolve-business-summit.lovable.app/__l5e/assets-v1/376b64e5-d218-4a4f-8482-bf58eb5ce527/summit-volunteers.jpg" alt="Event volunteers working together" loading="lazy"/><span>PEOPLE MAKE THE EXPERIENCE.</span></div><div className="audience-grid">{volunteerBenefits.map((item,i)=><article className="audience-card" key={item}><img className="audience-card-photo" src={["https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=85","https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=900&q=85"][i]} alt="" loading="lazy"/><div className="audience-card-top"><span>0{i+1} / VOLUNTEER</span><Check size={20}/></div><h3>{item}</h3><p>Gain hands-on experience while contributing to the planning and delivery of the summit.</p></article>)}</div><p>Volunteers will have opportunities to work on real projects, contribute to actual event activities and build practical experience that can strengthen their portfolios.</p><a href="/get-involved?type=volunteer" className="ticket-link">Join the Evolve team <ArrowUpRight size={16}/></a></section>

    <section data-reveal className="faq section-shell">
      <div className="section-label"><span>10</span><b>GOOD TO KNOW</b></div><div className="faq-layout"><div className="faq-visual"><img src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1000&q=85" alt="People discussing ideas at a workshop" loading="lazy"/><span>GOOD QUESTIONS MOVE IDEAS FORWARD.</span></div><h2>Questions.<br/><span>Clear answers.</span></h2><div className="faq-list">{faqs.map(([q,a],i)=><div className="faq-item" key={q}><button onClick={()=>setFaqOpen(faqOpen===i?null:i)} aria-expanded={faqOpen===i} aria-controls={`faq-answer-${i}`}><span>{q}</span>{faqOpen===i?<Minus/>:<Plus/>}</button>{faqOpen===i&&<p id={`faq-answer-${i}`}>{a}</p>}</div>)}</div></div>
    </section>

    <footer id="contact" className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-column">
          <a className="brand footer-brand" href="#top" aria-label="EVOLVE Business Summit home"><img className="footer-official-logo" src="https://evolve-business-summit.lovable.app/__l5e/assets-v1/d90489f9-d4ee-4fb5-9456-f6445bb9e121/ebs-logo-white.png" alt="EVOLVE Business Summit official logo"/><span className="brand-name">EVOLVE<small>BUSINESS SUMMIT</small></span></a>
          <p className="footer-description">A business and personal development gathering equipping entrepreneurs, professionals and ambitious individuals to think strategically, identify opportunities and build successful ventures in Nigeria.</p>
          <span className="footer-organiser">ORGANISED BY<br/><b>BLUE HORIZON ORGANIZATION</b></span>
        </div>
        <div className="footer-column"><span className="footer-heading">EXPLORE</span><a href="#summit">The summit</a><a href="#experience">The experience</a><a href="#programme">Programme</a><a href="#speakers">Speakers</a><a href="#tickets">Ticket options</a></div>
        <div className="footer-column"><span className="footer-heading">GET INVOLVED</span><a href="#tickets">Attend the summit</a><a href="/get-involved?type=sponsor">Sponsor the summit</a><a href="/get-involved?type=partner">Become a partner</a><a href="/get-involved?type=volunteer">Volunteer with us</a></div>
        <div className="footer-event-column"><span className="footer-heading">EVENT DETAILS</span><div className="footer-event-detail"><small>WHEN</small><b>March 2027 · 9:00 AM</b><span>Exact date to be announced</span></div><div className="footer-event-detail"><small>WHERE</small><b>Nigeria</b><span>Venue to be announced</span></div><div className="footer-event-detail"><small>CONTACT</small><b>Email / WhatsApp / Social</b><span>To be confirmed</span></div><a href="/register" className="footer-event-cta">GET YOUR TICKET <ArrowUpRight size={15}/></a></div>
      </div>
      <div className="footer-statement">BUILDING<br/><em>BEYOND SURVIVAL.</em></div>
      <div className="footer-bottom"><span>© 2027 EVOLVE BUSINESS SUMMIT</span><span>ALL EVENT DETAILS SUBJECT TO OFFICIAL CONFIRMATION</span><a href="#top" className="footer-top-link">BACK TO TOP <ArrowUpRight size={16}/></a></div>
    </footer>
  </main>;
}