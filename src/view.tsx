import { useEffect, useMemo, useRef, useState } from "react";
import { useSlide } from "./useSlide";
import { Model } from "./model";
import { parseView, type Level, type View } from "./menu";
import type { Experience, Project } from "./model";
import { Tabs, type TabDef } from "./components/Tabs";
import { SectionSettings } from "./components/SectionSettings";
import { MenuList } from "./components/MenuList";
import { ItemDialog } from "./components/ItemDialog";
import { DrinksBoard } from "./components/DrinksBoard";
import { BreadTray } from "./components/BreadTray";
import { OurStory } from "./components/OurStory";
import { BusinessCard } from "./components/BusinessCard";
import { ThemeToggle } from "./components/ThemeToggle";

const model = new Model();

const VIEW_KEY = "portfolio-view";

function savedView(): View {
  try {
    return parseView(window.localStorage.getItem(VIEW_KEY));
  } catch {
    return "art"; // storage can be blocked; the default view still works
  }
}

const TABS: readonly TabDef[] = [
  { id: "bread-tray", label: "Bread Tray", hint: "Projects" },
  { id: "drinks", label: "Drinks", hint: "Job Experience" },
  { id: "our-story", label: "Our Story", hint: "About me" },
];

function tabFromHash(): string {
  const id = window.location.hash.replace("#", "");
  return TABS.some((tab) => tab.id === id) ? id : "bread-tray";
}

/** Renders the application view. */
export default function AppView() {
  const state = useMemo(() => model.getState(), []);
  const [activeId, setActiveId] = useState(tabFromHash);
  const [level, setLevel] = useState<Level>("medium");
  const [view, setView] = useState<View>(savedView);
  const [still, setStill] = useState(false);
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [openJob, setOpenJob] = useState<Experience | null>(null);

  useEffect(() => {
    const onHashChange = () => setActiveId(tabFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Keep the sections clear of the counter whatever height it has (it has more on a phone, and no settings row on Our Story).
  useEffect(() => {
    const counter = counterRef.current;
    if (!counter) return;
    const publish = () => document.documentElement.style.setProperty("--counter-height", `${counter.offsetHeight}px`);
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(counter);
    return () => observer.disconnect();
  }, []);

  function selectTab(id: string) {
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  const sceneRef = useRef<HTMLDivElement>(null);
  const signRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLElement>(null);
  const slide = useSlide(
    TABS.length,
    Math.max(0, TABS.findIndex((tab) => tab.id === activeId)),
    (i) => {
      const tab = TABS[i];
      if (tab) selectTab(tab.id);
    },
    ({ scrollLeft, scrollWidth }) => {
      // The background moves exactly as far as the sections: same distance, in pixels.
      sceneRef.current?.style.setProperty("--scroll", `${scrollLeft}px`);
      sceneRef.current?.style.setProperty("--scene-width", `${scrollWidth}px`);
      signRef.current?.style.setProperty("--scroll", `${scrollLeft}px`); // the sign is fixed to the first screen of the wall
    },
  );

  function toggleView() {
    const next: View = view === "art" ? "list" : "art";
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      // not saving the preference is fine
    }
  }


  const projectActions = (p: Project) =>
    (p.website || p.code) && (
      <p className="project-actions">
        {p.website && (
          <a href={p.website} target="_blank" rel="noopener noreferrer" className="btn">
            Visit website<span className="visually-hidden"> for {p.title} (opens in a new tab)</span>
          </a>
        )}
        {p.code && (
          <a href={p.code} target="_blank" rel="noopener noreferrer" className="btn secondary">
            View code<span className="visually-hidden"> for {p.title} (opens in a new tab)</span>
          </a>
        )}
      </p>
    );

  return (
    <>
      <div className="scene" ref={sceneRef} aria-hidden="true">
        <div className="scene-track" />
      </div>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="sign" ref={signRef}>
          {/* TODO(art): replace the paper with the drawn "Cafe Alondra Franco" sign. */}
          <h1 data-testid="title">{state.title}</h1>
        </div>
      </header>
      <main id="main">
        {/* Focusable so keyboard users can scroll it (arrow keys); a scrollable area with nothing focusable in it, like Our Story, would otherwise be unreachable. */}
        <div className="strip" ref={slide.ref} onScroll={slide.onScroll} role="group" aria-label="Sections of the cafe, side by side" tabIndex={0}>
          <section role="tabpanel" className="panel" id="panel-bread-tray" aria-labelledby="tab-bread-tray" inert={activeId !== "bread-tray"}>
            <h2 className="visually-hidden">Bread Tray: projects</h2>
            {view === "list" ? (
              <MenuList items={state.projects} level={level} actions={projectActions} />
            ) : (
              <>
                <BreadTray items={state.projects} onOpen={setOpenProject} still={still} />
                <ItemDialog
                  item={openProject}
                  level={level}
                  actions={openProject && projectActions(openProject)}
                  onClose={() => setOpenProject(null)}
                />
              </>
            )}
          </section>

          <section role="tabpanel" className="panel" id="panel-drinks" aria-labelledby="tab-drinks" inert={activeId !== "drinks"}>
            <h2 className="visually-hidden">Drinks: job experience</h2>
            {view === "list" ? (
              <MenuList items={state.experiences} level={level} eyebrow={(e) => e.company} />
            ) : (
              <>
                <DrinksBoard items={state.experiences} onOpen={setOpenJob} />
                <ItemDialog item={openJob} level={level} eyebrow={openJob?.company} onClose={() => setOpenJob(null)} />
              </>
            )}
          </section>

          <section role="tabpanel" className="panel" id="panel-our-story" aria-labelledby="tab-our-story" inert={activeId !== "our-story"}>
            <OurStory story={state.story} />
          </section>
        </div>
      </main>

      {/* TODO(art): replace the plain strip with the drawn counter, the tabs with table-tent cards, Get my card with a stack of cards, and Dark mode with a wall light switch. */}
      <footer className="counter" ref={counterRef}>
        <SectionSettings
          sectionId={activeId}
          level={level}
          onLevel={setLevel}
          view={view}
          onToggleView={toggleView}
          still={still}
          onToggleStill={() => setStill((s) => !s)}
        />
        <div className="counter-card">
          <BusinessCard contact={state.contact} />
        </div>
        <nav className="counter-tabs" aria-label="Cafe sections">
          <Tabs tabs={TABS} activeId={activeId} onSelect={selectTab} />
        </nav>
        <div className="counter-theme">
          <ThemeToggle />
        </div>
      </footer>
    </>
  );
}
