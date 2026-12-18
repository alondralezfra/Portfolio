import { useEffect, useMemo, useRef, useState } from "react";
import { useSlide } from "./useSlide";
import { useStoredChoice } from "./useStoredChoice";
import { STORAGE_KEYS } from "./storage";
import { Model } from "./model";
import { parseView, parseWelcome, type Level } from "./menu";
import type { Experience, Project } from "./model";
import { Tabs } from "./components/Tabs";
import { sectionHeading, ui } from "./ui";
import { SectionSettings } from "./components/SectionSettings";
import { MenuList } from "./components/MenuList";
import { ItemDialog } from "./components/ItemDialog";
import { DrinksBoard } from "./components/DrinksBoard";
import { BreadTray } from "./components/BreadTray";
import { OurStory } from "./components/OurStory";
import { WelcomeNote } from "./components/WelcomeNote";
import { BusinessCard } from "./components/BusinessCard";
import { art } from "./art";
import { ThemeToggle } from "./components/ThemeToggle";
import { CounterHandle } from "./components/CounterHandle";
import { SlideEdges } from "./components/SlideEdges";

const model = new Model();

const TABS = ui.tabs.sections;

function tabFromHash(): string {
  const id = window.location.hash.replace("#", "");
  return TABS.some((tab) => tab.id === id) ? id : "bread-tray";
}

/** Renders the application view. */
export default function AppView() {
  const state = useMemo(() => model.getState(), []);
  const [activeId, setActiveId] = useState(tabFromHash);
  const [level, setLevel] = useState<Level>("medium");
  const [view, setView] = useStoredChoice(STORAGE_KEYS.view, parseView);
  const [welcome, setWelcome] = useStoredChoice(STORAGE_KEYS.welcome, parseWelcome);
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [openJob, setOpenJob] = useState<Experience | null>(null);
  const [counterHidden, setCounterHidden] = useState(false);

  useEffect(() => {
    const onHashChange = () => setActiveId(tabFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Keep the sections clear of the counter whatever height it has (it has more on a phone). When it is tucked away only its
  // handle is left on the screen.
  useEffect(() => {
    const counter = counterRef.current;
    const handle = counter?.querySelector<HTMLElement>(".counter-handle");
    if (!counter || !handle) return;
    const publish = () =>
      document.documentElement.style.setProperty(
        "--counter-height",
        `${counterHidden ? handle.offsetHeight : counter.offsetHeight}px`,
      );
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(counter);
    return () => observer.disconnect();
  }, [counterHidden]);

  function selectTab(id: string) {
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  const activeIndex = Math.max(0, TABS.findIndex((tab) => tab.id === activeId));
  const sceneRef = useRef<HTMLDivElement>(null);
  const signRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLElement>(null);
  const edgesRef = useRef<HTMLDivElement>(null);
  const slide = useSlide(
    TABS.length,
    activeIndex,
    (i) => {
      const tab = TABS[i];
      if (tab) selectTab(tab.id);
    },
    ({ scrollLeft, scrollWidth, peek }) => {
      // The background moves exactly as far as the sections: same distance, in pixels.
      sceneRef.current?.style.setProperty("--scroll", `${scrollLeft}px`);
      sceneRef.current?.style.setProperty("--scene-width", `${scrollWidth}px`);
      signRef.current?.style.setProperty("--scroll", `${scrollLeft}px`); // the sign is fixed to the first screen of the wall
      edgesRef.current?.style.setProperty("--peek", `${peek}px`); // the clickable edges sit over the neighbours that peek in
    },
  );

  function toggleView() {
    setView(view === "art" ? "list" : "art");
  }

  const projectActions = (p: Project) =>
    (p.website || p.code) && (
      <p className="project-actions">
        {p.website && (
          <a href={p.website} target="_blank" rel="noopener noreferrer" className="btn">
            {ui.item.visitWebsite}
            <span className="visually-hidden">
              {" "}
              {ui.item.for} {p.title} {ui.item.opensInNewTab}
            </span>
          </a>
        )}
        {p.code && (
          <a href={p.code} target="_blank" rel="noopener noreferrer" className="btn secondary">
            {ui.item.viewCode}
            <span className="visually-hidden">
              {" "}
              {ui.item.for} {p.title} {ui.item.opensInNewTab}
            </span>
          </a>
        )}
      </p>
    );

  return (
    <>
      <WelcomeNote open={welcome === "show"} onClose={() => setWelcome("seen")} />
      <div className="scene" ref={sceneRef} aria-hidden="true">
        <div className="scene-track" />
      </div>
      <a href="#main" className="skip-link">{ui.page.skipLink}</a>
      <header className="site-header">
        <div className="sign" ref={signRef}>
          <h1 data-testid="title">{ui.title}</h1>
        </div>
      </header>
      <main id="main">
        {/* Focusable so keyboard users can scroll it (arrow keys); a scrollable area with nothing focusable in it, like Our Story, would otherwise be unreachable. */}
        <div className="strip" ref={slide.ref} onScroll={slide.onScroll} role="group" aria-label={ui.page.strip} tabIndex={0}>
          <section role="tabpanel" className="panel" id="panel-bread-tray" aria-labelledby="tab-bread-tray" inert={activeId !== "bread-tray"}>
            <h2 className="visually-hidden">{sectionHeading("bread-tray")}</h2>
            {view === "list" ? (
              <MenuList items={state.projects} level={level} actions={projectActions} />
            ) : (
              <>
                <BreadTray items={state.projects} onOpen={setOpenProject} />
                <ItemDialog
                  item={openProject}
                  level={level}
                  drawing={openProject ? art.bread(openProject.id) : undefined}
                  actions={openProject && projectActions(openProject)}
                  onClose={() => setOpenProject(null)}
                />
              </>
            )}
          </section>

          <section role="tabpanel" className="panel" id="panel-drinks" aria-labelledby="tab-drinks" inert={activeId !== "drinks"}>
            <h2 className="visually-hidden">{sectionHeading("drinks")}</h2>
            {view === "list" ? (
              <MenuList items={state.experiences} level={level} eyebrow={(e) => e.company} />
            ) : (
              <>
                <DrinksBoard items={state.experiences} onOpen={setOpenJob} />
                <ItemDialog item={openJob} level={level} eyebrow={openJob?.company} drawing={openJob ? art.drink(openJob.id) : undefined} onClose={() => setOpenJob(null)} />
              </>
            )}
          </section>

          <section role="tabpanel" className="panel" id="panel-our-story" aria-labelledby="tab-our-story" inert={activeId !== "our-story"}>
            <OurStory story={state.story} />
          </section>
        </div>
      </main>

      {/* TODO(art): replace the plain strip with the drawn counter, the tabs with table-tent cards, Get my card with a stack of cards, and Dark mode with a wall light switch. */}
      <div className="slide-edges-layer" ref={edgesRef}>
        <SlideEdges previous={TABS[activeIndex - 1]} next={TABS[activeIndex + 1]} onGo={selectTab} />
      </div>

      <footer className="counter" ref={counterRef} data-hidden={counterHidden}>
        <CounterHandle hidden={counterHidden} onChange={setCounterHidden} />
        {/* Tucked away, its controls are out of the tab order and the accessibility tree; the handle stays. */}
        <div className="counter-body" id="counter-body" inert={counterHidden}>
          <SectionSettings sectionId={activeId} level={level} onLevel={setLevel} view={view} onToggleView={toggleView} />
          <div className="counter-card">
            <BusinessCard contact={state.contact} />
          </div>
          <nav className="counter-tabs" aria-label={ui.tabs.navLabel}>
            <Tabs tabs={TABS} activeId={activeId} onSelect={selectTab} />
          </nav>
          <div className="counter-theme">
            <ThemeToggle />
          </div>
        </div>
      </footer>
    </>
  );
}
