import { useId } from "react";
import { LEVELS, isLevel, type Level } from "../menu";

const LABELS: Record<Level, { name: string; hint: string }> = {
  light: { name: "Light", hint: "one-line summary" },
  medium: { name: "Medium", hint: "full description" },
  deep: { name: "Deep", hint: "technical write-up" },
};

interface Props {
  value: Level;
  onChange: (level: Level) => void;
  /** Dimmed and not clickable, for a section the setting does not apply to. */
  disabled?: boolean | undefined;
}

/** "Sweetness": how much detail each dish shows. A radio group, so it works by keyboard and screen reader. */
export function SweetnessPicker({ value, onChange, disabled }: Props) {
  const name = useId(); // each picker is its own radio group; they share one value through the parent
  return (
    <fieldset className="sweetness" disabled={disabled}>
      <legend>
        Sweetness<span className="visually-hidden"> (level of detail)</span>
      </legend>
      <div className="sweetness-options">
        {LEVELS.map((level) => (
          <label key={level} className="sweetness-option">
            <input
              type="radio"
              name={name}
              value={level}
              checked={value === level}
              onChange={(event) => {
                if (isLevel(event.target.value)) onChange(event.target.value);
              }}
            />
            <span>
              <strong>{LABELS[level].name}</strong>
              <small className="visually-hidden"> {LABELS[level].hint}</small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
