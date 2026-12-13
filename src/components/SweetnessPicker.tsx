import { useId } from "react";
import { LEVELS, isLevel, type Level } from "../menu";
import { ui } from "../ui";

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
        {ui.sweetness.legend}
        <small className="sweetness-hint"> {ui.sweetness.legendHint}</small>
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
              <strong>{ui.sweetness.levels[level].name}</strong>
              <small className="visually-hidden"> {ui.sweetness.levels[level].hint}</small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
