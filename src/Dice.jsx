import "./Dice.css";

const DIE_NAMES = ["Position", "Track"];
const TRACK_NAMES = ["Curve", "Straight", "Double curve", "Crossover", "Y junction", "Junction"];

function Die(props) {
  const { value, track } = props;
  const trackName = track && TRACK_NAMES[value - 1];

  return (
    <div
      className={trackName ? `die track track-${value}` : "die"}
      role={trackName ? "img" : undefined}
      aria-label={trackName || undefined}
    >
      {value || "\u00a0"}
    </div>
  );
}

export default function Dice(props) {
  const { dice, overrides, disabled, onOverride } = props;

  return (
    <div className="dice-group">
      {DIE_NAMES.map((name, index) => (
        <div className="die-control" key={name}>
          <span>{name}</span>
          <Die value={dice[index]} track={index === 1} />
          <select
            aria-label={`Override ${name.toLowerCase()} die`}
            value=""
            disabled={disabled || overrides[index]}
            onChange={event => onOverride(index, Number(event.target.value))}
          >
            <option value="" disabled>
              {overrides[index] ? "Used" : "Override"}
            </option>
            {TRACK_NAMES.map((track, i) => (
              <option key={track} value={i + 1} disabled={dice[index] === i + 1}>
                {i + 1}{index === 1 ? ` · ${track}` : ""}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

export function getRollResult(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
