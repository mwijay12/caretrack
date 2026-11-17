"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, ClipboardList, FileText, HeartPulse, Users } from "lucide-react";
import { DEMO_ENABLED } from "@/lib/demo/config";

const views = [
  { id: "profiles", label: "Profiles", icon: Users, heading: "A clearer picture of every child", description: "Bring profiles, documents and milestones into one thoughtful workspace.", items: ["Child profiles", "Important documents", "Milestones & history"] },
  { id: "care", label: "Care plans", icon: HeartPulse, heading: "Care that stays connected", description: "Keep care plans and healthcare information close to the people who need them.", items: ["Care plans", "Health information", "Team follow-ups"] },
  { id: "reports", label: "Reports", icon: FileText, heading: "Make room for the bigger picture", description: "Bring information together to support reporting and everyday decisions.", items: ["Care records", "Reports", "A shared overview"] },
] as const;

export default function ProductPreview({ reducedMotion }: { reducedMotion: boolean }) {
  const [active, setActive] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const current = views[active];
  const Icon = current.icon;

  return <section className="ct-product ct-section" id="workspace">
    <div className="ct-section-label"><span>03 / A CLOSER LOOK</span><span>ONE CONSIDERED WORKSPACE</span></div>
    <div className="ct-product-layout">
      <div className="ct-product-copy">
        <div className="ct-eyebrow"><span className="ct-live-dot"/> DESIGNED AROUND YOUR TEAM</div>
        <h2>Everything in its <em>right place.</em></h2>
        <p>Less time piecing things together. More time for the work that matters.</p>
        {DEMO_ENABLED && <a href="/preview" className="ct-button ct-button-dark">Explore the preview <ArrowUpRight size={17}/></a>}
      </div>
      <div className="ct-workspace" aria-label="Illustrative CareTrack workspace">
        <div className="ct-workspace-bar"><span className="ct-workspace-dots" aria-hidden="true"><i/><i/><i/></span><span>CARETRACK / WORKSPACE</span><span className="ct-workspace-badge">ILLUSTRATIVE VIEW</span></div>
        <div className="ct-workspace-body">
          <div className="ct-workspace-tabs" role="tablist" aria-label="Explore CareTrack features">
            {views.map((view, index) => <button key={view.id} ref={node => { buttons.current[index] = node; }} type="button" role="tab" id={`tab-${view.id}`} aria-selected={active === index} aria-controls="workspace-panel" tabIndex={active === index ? 0 : -1} onClick={() => setActive(index)} onKeyDown={event => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
              event.preventDefault();
              const next = event.key === "Home" ? 0 : event.key === "End" ? views.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + views.length) % views.length;
              setActive(next); buttons.current[next]?.focus();
            }}>
              {active === index && <motion.span className="ct-tab-indicator" layoutId={reducedMotion ? undefined : "workspace-tab"} transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 24 }}/>}<span>{view.label}</span>
            </button>)}
          </div>
          <div className="ct-workspace-panel" role="tabpanel" id="workspace-panel" aria-labelledby={`tab-${current.id}`} tabIndex={0}>
            <div className="ct-workspace-panel-top"><span className="ct-workspace-icon"><Icon size={22}/></span><span>BUILT FOR BETTER CARE</span></div>
            <h3>{current.heading}</h3><p>{current.description}</p>
            <div className="ct-workspace-list">{current.items.map(item => <div key={item}><span><ClipboardList size={15}/></span>{item}<ArrowUpRight size={15}/></div>)}</div>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
