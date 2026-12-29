import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStoredChoice } from "./useStoredChoice";
import { STORAGE_KEYS } from "./storage";
import { Model } from "./model";
import { parseView, type Level } from "./menu";
import type { Experience, Project } from "./model";
import { SectionNav } from "./components/SectionNav";
import { Room } from "./components/Room";
import { Station } from "./components/Station";
import { Button } from "./components/Button";
import { ui } from "./ui";
import { SectionSettings } from "./components/SectionSettings";
import { MenuList } from "./components/MenuList";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ItemDialog } from "./components/ItemDialog";
import { ProjectLinks } from "./components/ProjectLinks";
import { DrinksBoard } from "./components/DrinksBoard";
import { BreadTray } from "./components/BreadTray";
import { OurStory } from "./components/OurStory";
import { WelcomeNote } from "./components/WelcomeNote";
import { BusinessCard } from "./components/BusinessCard";
import { art } from "./art";
import { ThemeToggle } from "./components/ThemeToggle";
import { CounterHandle } from "./components/CounterHandle";

const model = new Model();

const SECTIONS = ui.tabs.sections;

/** Renders the application view. If the page throws, visitors get a friendly note instead of a blank screen. */
export default function AppView() {
  return (
    <ErrorBoundary>
      <Page />
    </ErrorBoundary>
  );
}

function Page() {
  const state = useMemo(() => model.getState(), []);
  const [openId, setOpenId] = useState<string | null>(null); // the visitor always starts in the room
  const [still, setStill] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null); // where focus goes back to when the section is closed
  const [level, setLevel] = useState<Level>("medium");
  const [view, setView] = useStoredChoice(STORAGE_KEYS.view, parseView);
  const [welcome, setWelcome] = useState(true); // greets on every visit
  const [openProject, setOpenProject] = useState<Project | null>(null);
  const [openJob, setOpenJob] = useState<Experience | null>(null);
  const [counterHidden, setCounterHidden] = useState(false);
  const counterRef = useRef<HTMLElement>(null);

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

  const openSection = useCallback((id: string) => {
    openerRef.current = document.activeElement as HTMLElement | null;
    setOpenId(id);
  }, []);

  const closeSection = useCallback(() => {
    setOpenId(null);
  }, []);

  // Focus moves to a section the visitor has just opened (not to one named in the URL on arrival), and back to what opened
  // it when it is closed. After the page has updated, because an object cannot take focus while its section is open.
  useEffect(() => {
    if (!openerRef.current) return;
    const target = openId ? document.getElementById(`panel-${openId}`) : openerRef.current;
    target?.focus({ preventScroll: true });
  }, [openId]);

  const toggleSection = (id: string) => (id === openId ? closeSection() : openSection(id));

  function toggleView() {
    setView(view === "art" ? "list" : "art");
  }

  return (
    <>
      <WelcomeNote open={welcome} onClose={() => setWelcome(false)} />
      <a href="#main" className="skip-link">{ui.page.skipLink}</a>
      <main id="main">
        <Room sections={SECTIONS} openId={openId} onOpen={openSection} still={still} />
        {openId === null && (
          <div className="still-toggle">
            <Button onClick={() => setStill(!still)}>{still ? ui.motion.shake : ui.motion.stop}</Button>
          </div>
        )}

        <Station id="bread-tray" open={openId === "bread-tray"} behind={openId !== null && openId !== "bread-tray"} onClose={closeSection}>
          {view === "list" && openId === "bread-tray" ? (
            <MenuList items={state.projects} level={level} actions={(project) => <ProjectLinks project={project} />} />
          ) : (
            <BreadTray items={state.projects} onOpen={setOpenProject} />
          )}
          <ItemDialog
            item={openProject}
            level={level}
            drawing={openProject ? art.bread(openProject.id) : undefined}
            actions={openProject && <ProjectLinks project={openProject} />}
            onClose={() => setOpenProject(null)}
          />
        </Station>

        <Station id="drinks" open={openId === "drinks"} behind={openId !== null && openId !== "drinks"} onClose={closeSection}>
          {view === "list" && openId === "drinks" ? (
            <MenuList items={state.experiences} level={level} eyebrow={(e) => e.company} />
          ) : (
            <DrinksBoard items={state.experiences} onOpen={setOpenJob} />
          )}
          <ItemDialog item={openJob} level={level} eyebrow={openJob?.company} drawing={openJob ? art.drink(openJob.id) : undefined} onClose={() => setOpenJob(null)} />
        </Station>

        <Station id="our-story" open={openId === "our-story"} behind={openId !== null && openId !== "our-story"} onClose={closeSection}>
          <OurStory story={state.story} />
        </Station>
      </main>

      {/* TODO(art): the counter is a stand-in until it is drawn. */}
      <footer className="counter" ref={counterRef} data-hidden={counterHidden}>
        <CounterHandle hidden={counterHidden} onChange={setCounterHidden} />
        {/* Tucked away, its controls are out of the tab order and the accessibility tree; the handle stays. */}
        <div className="counter-body" id="counter-body" inert={counterHidden}>
          <SectionSettings sectionId={openId ?? ""} level={level} onLevel={setLevel} view={view} onToggleView={toggleView} />
          <div className="counter-card">
            <BusinessCard contact={state.contact} />
          </div>
          <nav className="counter-tabs" aria-label={ui.tabs.navLabel}>
            <SectionNav sections={SECTIONS} openId={openId} onToggle={toggleSection} />
          </nav>
          <div className="counter-theme">
            <ThemeToggle />
          </div>
        </div>
      </footer>
    </>
  );
}
