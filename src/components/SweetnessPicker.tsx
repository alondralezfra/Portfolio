import { useId } from "react";
import { LEVELS, cubesFor, isLevel, type Level } from "../menu";
import { ui } from "../ui";

interface Props {
  value: Level;
  onChange: (level: Level) => void;
  /** Dimmed and not clickable, for a section the setting does not apply to. */
  disabled?: boolean | undefined;
}

/**
 * "Sweetness": how much detail each dish shows, drawn as one, two or three sugar cubes. Still a radio group (the radio itself
 * is hidden behind the cubes), so it works by keyboard and screen reader.
 */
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
              className="visually-hidden"
              type="radio"
              name={name}
              value={level}
              checked={value === level}
              onChange={(event) => {
                if (isLevel(event.target.value)) onChange(event.target.value);
              }}
            />
            <span className="sugar-cubes" aria-hidden="true">
              {Array.from({ length: cubesFor(level) }, (_, i) => (
                <span key={i} className="sugar-cube" />
              ))}
            </span>
            <span className="sweetness-name">
              <strong>{ui.sweetness.levels[level].name}</strong>
              <small className="visually-hidden"> {ui.sweetness.levels[level].hint}</small>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
