export interface SectionDef {
  id: string;
  label: string;
  hint: string;
}

interface Props {
  sections: readonly SectionDef[];
  /** The section that is open, or null while the visitor is looking at the room. */
  openId: string | null;
  onToggle: (id: string) => void;
}

/** The table-tent cards on the counter: each opens its section over the room, and closes it again. */
export function SectionNav({ sections, openId, onToggle }: Props) {
  return (
    <ul className="tab-bar">
      {sections.map((section) => (
        <li key={section.id}>
          <button
            type="button"
            className="tab"
            id={`tab-${section.id}`}
            aria-expanded={section.id === openId}
            aria-controls={`panel-${section.id}`}
            onClick={() => onToggle(section.id)}
          >
            <span className="tab-label">{section.label}</span>
            <span className="tab-hint">{section.hint}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
