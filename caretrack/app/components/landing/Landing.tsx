"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Heart, Menu, MessageCircle, Plus, Send, X } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import ContourField from "./ContourField";
import CareScene from "./CareScene";
import ProductPreview from "./ProductPreview";
import { CONTACT_EMAIL } from "@/lib/auth/roles";
import { DEMO_ENABLED } from "@/lib/demo/config";
import "./landing.css";

const answers = [
  { keys: ["what", "caretrack", "nini", "about", "system", "mfumo"], en: "CareTrack brings children's records, care plans, healthcare and reporting together for care teams.", sw: "CareTrack inaunganisha taarifa za watoto, mipango ya malezi, afya na ripoti kwa timu za malezi." },
  { keys: ["demo", "preview", "try", "jaribu", "onyesho"], en: DEMO_ENABLED ? "You can explore the read-only guest preview from the sign-in page." : `Contact ${CONTACT_EMAIL} to ask about a preview.`, sw: DEMO_ENABLED ? "Unaweza kujaribu onyesho la kusoma tu kupitia ukurasa wa kuingia." : `Wasiliana na ${CONTACT_EMAIL} kuuliza kuhusu onyesho.` },
  { keys: ["price", "cost", "bei", "gharama", "contact", "contact", "wasiliana", "email"], en: `For pricing or questions about your centre, email ${CONTACT_EMAIL}.`, sw: `Kwa bei au maswali kuhusu kituo chako, andika kwa ${CONTACT_EMAIL}.` },
];

function Assistant() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "sw">("en");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{question: string; answer: string}[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); buttonRef.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const ask = (question: string) => {
    if (!question.trim()) return;
    const lower = question.toLowerCase();
    const sw = /(nini|mfumo|jaribu|onyesho|bei|gharama|wasiliana|habari)/.test(lower);
    const language = sw ? "sw" : lang;
    const match = answers.find((item) => item.keys.some((key) => lower.includes(key)));
    const answer = match ? match[language] : language === "sw" ? `Sina jibu la uhakika kwa hilo. Wasiliana nasi kupitia ${CONTACT_EMAIL}.` : `I don't have a reliable answer to that. Contact us at ${CONTACT_EMAIL}.`;
    setMessages((old) => [...old, { question, answer }]); setInput("");
  };
  return <div className="ct-chat">
    {open && <section className="ct-chat-panel" role="dialog" aria-label="CareTrack assistant">
      <div className="ct-chat-head"><div><strong>CareTrack assistant</strong><small>{lang === "en" ? "Here to help you find your way." : "Tupo kukusaidia kupata unachohitaji."}</small></div><button onClick={() => setLang(lang === "en" ? "sw" : "en")} aria-label="Switch language">{lang === "en" ? "SW" : "EN"}</button><button onClick={() => { setOpen(false); buttonRef.current?.focus(); }} aria-label="Close assistant"><X size={18}/></button></div>
      <div className="ct-chat-body" data-lenis-prevent aria-live="polite"><p className="ct-bubble">{lang === "en" ? "Hello! What would you like to know about CareTrack?" : "Habari! Ungependa kujua nini kuhusu CareTrack?"}</p>{messages.map((m, i) => <div key={i}><p className="ct-question">{m.question}</p><p className="ct-bubble">{m.answer}</p></div>)}<div className="ct-suggestions">{(lang === "en" ? ["What is CareTrack?", "How do I try the demo?", "Pricing"] : ["CareTrack ni nini?", "Najaribuje onyesho?", "Bei"]).map(q => <button key={q} onClick={() => ask(q)}>{q}</button>)}</div></div>
      <form onSubmit={e => { e.preventDefault(); ask(input); }} className="ct-chat-form"><label className="sr-only" htmlFor="ct-message">Your question</label><input id="ct-message" ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder={lang === "en" ? "Ask a question..." : "Uliza swali..."}/><button aria-label="Send question"><Send size={17}/></button></form><p className="ct-chat-note">{lang === "en" ? "Automated answers, not a person." : "Majibu ya kiotomatiki, si mtu."} <a href={`mailto:${CONTACT_EMAIL}`}>Email us</a></p>
    </section>}
    <button className="ct-chat-toggle" onClick={() => setOpen(!open)} ref={buttonRef} aria-expanded={open} aria-label={open ? "Close assistant" : "Open assistant"}>{open ? <X size={21}/> : <MessageCircle size={21}/>}<span>{open ? "Close" : "Ask us"}</span></button>
  </div>;
}

export default function Landing() {
  const [menu, setMenu] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => { const range = document.documentElement.scrollHeight - window.innerHeight; if (progress.current) progress.current.style.transform = `scaleX(${range > 0 ? window.scrollY / range : 0})`; };
    update(); window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  // Anime.js owns only the small sticker accent; GSAP owns the scroll scenes.
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animation: ReturnType<typeof import("animejs").animate> | undefined;
    let generation = 0;
    let disposed = false;
    const play = async () => {
      const run = ++generation;
      setReducedMotion(preference.matches);
      if (preference.matches) { animation?.revert(); animation = undefined; return; }
      const accent = root.current?.querySelector<HTMLElement>(".ct-sticker span");
      if (!accent) return;
      const { animate } = await import("animejs");
      if (disposed || preference.matches || run !== generation) return;
      animation = animate(accent, { scale: [.65, 1], rotate: [-35, 0], duration: 850, ease: "outBack" });
    };
    void play();
    preference.addEventListener("change", play);
    return () => { disposed = true; generation++; preference.removeEventListener("change", play); animation?.revert(); };
  }, []);
  useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({ anchors: true, smoothWheel: true, syncTouch: false });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);

      gsap.utils.toArray<HTMLElement>(".ct-section").forEach(section => {
        const label = section.querySelector(".ct-section-label, .ct-overline");
        const heading = section.querySelector("h2");
        const copy = section.querySelector(".ct-intro-aside p, .ct-features-heading p, .ct-product-copy > p, .ct-next-grid > div > p, .ct-final > p:not(.ct-overline)");
        const cards = section.querySelectorAll(".ct-feature, .ct-workspace, .ct-next-card, .ct-care-stage");
        const timeline = gsap.timeline({ scrollTrigger: { trigger: section, start: "top 82%", once: true }, defaults: { duration: .75, ease: "power3.out" } });
        if (label) timeline.from(label, { y: 16, opacity: 0 }, 0);
        if (heading) timeline.from(heading, { y: 24, opacity: 0, filter: "blur(6px)" }, .06);
        if (copy) timeline.from(copy, { y: 18, opacity: 0 }, .12);
        if (cards.length) timeline.from(cards, { y: 24, opacity: 0, stagger: .06 }, .18);
      });
      gsap.from(".ct-chart-art span", { scaleY: 0, transformOrigin: "bottom center", duration: .9, stagger: .04, ease: "power3.out", scrollTrigger: { trigger: ".ct-chart-art", start: "top 88%", once: true } });
      gsap.from(".ct-orbit-draw", { strokeDashoffset: 560, scrollTrigger: { trigger: ".ct-next-card", start: "top 85%", end: "center center", scrub: true } });
      return () => { gsap.ticker.remove(tick); lenis.destroy(); };
    });
    return () => media.revert();
  }, { scope: root });
  return <main className="ct-site" ref={root}>
    <div className="ct-progress" aria-hidden="true"><div ref={progress}/></div>
    <header className="ct-header"><a className="ct-brand" href="/" aria-label="CareTrack home"><span className="ct-brand-mark"><Heart size={17} fill="currentColor"/></span><span>caretrack<span className="ct-brand-dot">.</span></span></a><nav className={menu ? "ct-nav is-open" : "ct-nav"} aria-label="Main navigation"><a onClick={() => setMenu(false)} href="#approach">The approach</a><a onClick={() => setMenu(false)} href="#features">What’s inside</a><a onClick={() => setMenu(false)} href="#next">What’s next</a><a className="ct-mobile-login" href="/login">Sign in <ArrowUpRight size={15}/></a></nav><div className="ct-header-actions"><a href="/login" className="ct-signin">Sign in <ArrowUpRight size={15}/></a><button className="ct-menu" aria-expanded={menu} aria-label="Toggle menu" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button></div></header>
    <section className="ct-hero" id="top"><ContourField/><div className="ct-hero-copy"><div className="ct-eyebrow"><span className="ct-live-dot"/> MADE FOR THE PEOPLE WHO CARE</div><h1>More room<br/>for <em>care.</em></h1><p>Good care is built in the little moments. CareTrack brings the details together, so your team can focus on the people behind them.</p><div className="ct-hero-actions">{DEMO_ENABLED && <a className="ct-button ct-button-dark" href="/preview">Explore the preview <ArrowUpRight size={17}/></a>}<a className="ct-text-link" href="#approach">Discover CareTrack <ArrowDown size={16}/></a></div><div className="ct-hero-foot"><span>THOUGHTFULLY MADE FOR CARE TEAMS</span><span>SCROLL TO EXPLORE ↓</span></div></div><div className="ct-hero-visual"><div className="ct-image-wrap"><img src="/caretrack-hero-blue.jpg" alt="Illustrative image of a care worker organising drawings and a notebook" fetchPriority="high"/><span className="ct-image-caption">A LITTLE MORE HUMAN, BY DESIGN.</span></div><div className="ct-sticker" aria-hidden="true"><span>✳</span><small>MADE WITH<br/>CARE</small></div><div className="ct-photo-card"><span className="ct-photo-icon"><Heart size={16} fill="currentColor"/></span><div><strong>Every detail matters.</strong><small>Every child, even more.</small></div></div></div></section>
    <div className="ct-ribbon" aria-hidden="true"><span>PEOPLE FIRST</span><b>✳</b><span>THOUGHTFUL RECORDS</span><b>✳</b><span>BETTER TOGETHER</span><b>✳</b><span>CARE, CONNECTED</span><b>✳</b><span>PEOPLE FIRST</span></div>
    <section className="ct-intro ct-section" id="approach">
      <div className="ct-section-label"><span>01 / THE APPROACH</span><span>CARE IS A COLLECTIVE EFFORT</span></div>
      <div className="ct-intro-grid">
        <div className="ct-intro-copy"><div className="ct-eyebrow"><span className="ct-live-dot"/> A MORE CONNECTED WAY TO CARE</div><h2>Care is personal.<br/><em>The work behind it</em> should feel that way too.</h2><div className="ct-intro-aside"><p>From everyday details to important milestones, bring the pieces together around the people who matter most.</p><a href="#features" className="ct-underlink">See what’s inside <ArrowDown size={16}/></a></div></div>
        <CareScene reducedMotion={reducedMotion}/>
      </div>
    </section>
    <section className="ct-features ct-section" id="features"><div className="ct-section-label"><span>02 / WHAT’S INSIDE</span><span>ONE PLACE, MANY LITTLE THINGS</span></div><div className="ct-features-heading"><h2>Less scattered.<br/><em>More together.</em></h2><p>A considered home for the information your team works with every day.</p></div><div className="ct-feature-grid"><article className="ct-feature ct-feature-one ct-reveal"><div className="ct-card-top"><span>01 / KNOW THE WHOLE STORY</span><span>↗</span></div><div className="ct-record-art" aria-hidden="true"><div className="ct-record-paper"><span className="ct-mini-heart">♥</span><i/><i/><i/><div className="ct-record-line"/></div><span className="ct-art-spark">✳</span></div><h3>Every story, in one place.</h3><p>Bring children’s profiles, documents and important milestones together.</p></article><article className="ct-feature ct-feature-two ct-reveal"><div className="ct-card-top"><span>02 / PLAN WITH PURPOSE</span><span>↗</span></div><div className="ct-plan-art" aria-hidden="true"><div><span><Check size={16}/></span><i/></div><div><span><Check size={16}/></span><i/></div><div><span><Plus size={16}/></span><i/></div></div><h3>Care that keeps moving.</h3><p>Keep care plans, health information and day-to-day follow-ups close at hand.</p></article><article className="ct-feature ct-feature-three ct-reveal"><div className="ct-card-top"><span>03 / SEE THE BIG PICTURE</span><span>↗</span></div><div className="ct-chart-art" aria-hidden="true"><span/><span/><span/><span/><span/><span/></div><h3>Clarity for your team.</h3><p>Turn your records into reports and a clearer view of the work happening around you.</p></article></div></section>
    <ProductPreview reducedMotion={reducedMotion}/>
    <section className="ct-next ct-section" id="next"><div className="ct-section-label"><span>04 / COMING SOON</span><span>MADE WITH TOMORROW IN MIND</span></div><div className="ct-next-grid"><div><div className="ct-eyebrow ct-light-eyebrow"><span className="ct-live-dot"/> THE JOURNEY CONTINUES</div><h2>Thoughtful today.<br/><em>Growing tomorrow.</em></h2><p>Great care never stands still. Neither should the tools supporting it. We’re continuing to shape CareTrack around the needs of care teams.</p><a href={`mailto:${CONTACT_EMAIL}`} className="ct-button ct-button-light">Get in touch <ArrowUpRight size={17}/></a></div><div className="ct-next-card"><div className="ct-next-card-head"><span>THE CARETRACK JOURNEY</span><span>✳</span></div><div className="ct-orbit" aria-hidden="true"><svg viewBox="0 0 190 190"><circle className="ct-orbit-draw" cx="95" cy="95" r="88" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="560"/></svg><span>♥</span></div><div className="ct-next-card-bottom"><span>MADE FOR MORE<br/>MEANINGFUL MOMENTS</span><span>↗</span></div></div></div></section>
    <section className="ct-final ct-section"><span className="ct-asterisk">✳</span><p className="ct-overline">LET’S MAKE SPACE FOR WHAT MATTERS</p><h2>Care deserves<br/><em>better tools.</em></h2><p>See what a little more clarity can make possible.</p><div className="ct-final-actions">{DEMO_ENABLED && <a className="ct-button ct-button-dark" href="/preview">Explore the preview <ArrowUpRight size={17}/></a>}<a className="ct-underlink" href={`mailto:${CONTACT_EMAIL}`}>Talk to us <ArrowRight size={16}/></a></div></section>
    <footer className="ct-footer"><a className="ct-brand" href="/"><span className="ct-brand-mark"><Heart size={17} fill="currentColor"/></span><span>caretrack<span className="ct-brand-dot">.</span></span></a><p>Made for the people who care.</p><div><a href={`mailto:${CONTACT_EMAIL}`}>Contact</a><a href="/login">Sign in</a><a href="#top">Back to top ↑</a></div><small>© {new Date().getFullYear()} CARETRACK · BY ALTRAWARE TECHNOLOGIES</small></footer><Assistant/>
  </main>;
}
