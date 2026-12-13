import { settingsFor, type Level, type View } from "../menu";
import { SweetnessPicker } from "./SweetnessPicker";
import { ui } from "../ui";
import { ViewToggle } from "./ViewToggle";

interface Props {
  sectionId: string;
  level: Level;
  onLevel: (level: Level) => void;
  view: View;
  onToggleView: () => void;
  still: boolean;
  onToggleStill: () => void;
}

/**
 * The settings for the section in front (sweetness, the view, pausing the sway), shown on the counter. They stay on the
 * counter for every section so it keeps its size; where they do not apply (Our Story) they are dimmed and disabled.
 */
export function SectionSettings({ sectionId, level, onLevel, view, onToggleView, still, onToggleStill }: Props) {
  const settings = settingsFor(sectionId);
  const off = !settings.enabled;

  return (
    <div className={off ? "counter-settings is-off" : "counter-settings"}>
      <SweetnessPicker value={level} onChange={onLevel} disabled={off} />
      <div className="counter-settings-buttons">
        <ViewToggle view={view} onToggle={onToggleView} art={settings.art} disabled={off} />
        {settings.sway && view === "art" && (
          <button type="button" className="btn tag" onClick={onToggleStill} disabled={off}>
            {still ? ui.settings.resumeSway : ui.settings.pauseSway}
          </button>
        )}
      </div>
    </div>
  );
}
