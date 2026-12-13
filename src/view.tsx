import { useEffect, useMemo, useState } from "react";
import { Model } from "./model";
import { parseView, type Level, type View } from "./menu";
import type { Experience, Project } from "./model";
import { Tabs, type TabDef } from "./components/Tabs";
import { SweetnessPicker } from "./components/SweetnessPicker";
import { MenuList } from "./components/MenuList";
import { ItemDialog } from "./components/ItemDialog";
import { ViewToggle } from "./components/ViewToggle";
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

  function selectTab(id: string) {
    setActiveId(id);
    window.history.replaceState(null, "", `#${id}`);
  }

  function toggleView() {
    const next: View = view === "art" ? "list" : "art";
    setView(next);
    try {
      window.localStorage.setItem(VIEW_KEY, next);
    } catch {
      // not saving the preference is fine
    }
  }

  const showControls = activeId !== "our-story";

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
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header">
        <h1 data-testid="title">{state.title}</h1>
        <p data-testid="tagline">{state.tagline}</p>
        <div className="header-actions">
          <BusinessCard contact={state.contact} />
          <ThemeToggle />
        </div>
      </header>
      <nav aria-label="Cafe sections">
        <Tabs tabs={TABS} activeId={activeId} onSelect={selectTab} />
      </nav>
      <main id="main">
        {showControls && (
          <div className="controls">
            <SweetnessPicker value={level} onChange={setLevel} />
          </div>
        )}

        <section role="tabpanel" id="panel-bread-tray" aria-labelledby="tab-bread-tray" hidden={activeId !== "bread-tray"}>
          <h2>Bread Tray <span className="subtitle">Projects</span></h2>
          <div className="view-tools">
            <ViewToggle view={view} onToggle={toggleView} artName="tray" />
            {view === "art" && (
              <button type="button" className="btn secondary" onClick={() => setStill((s) => !s)}>
                {still ? "Resume sway" : "Pause sway"}
              </button>
            )}
          </div>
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

        <section role="tabpanel" id="panel-drinks" aria-labelledby="tab-drinks" hidden={activeId !== "drinks"}>
          <h2>Drinks <span className="subtitle">Job Experience</span></h2>
          <div className="view-tools">
            <ViewToggle view={view} onToggle={toggleView} artName="menu board" />
          </div>
          {view === "list" ? (
            <MenuList items={state.experiences} level={level} eyebrow={(e) => e.company} />
          ) : (
            <>
              <DrinksBoard items={state.experiences} onOpen={setOpenJob} />
              <ItemDialog item={openJob} level={level} eyebrow={openJob?.company} onClose={() => setOpenJob(null)} />
            </>
          )}
        </section>

        <section role="tabpanel" id="panel-our-story" aria-labelledby="tab-our-story" hidden={activeId !== "our-story"}>
          <OurStory story={state.story} />
        </section>
      </main>
    </>
  );
}
