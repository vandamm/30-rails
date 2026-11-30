import classNames from "classnames";
import "./Cell.css";

export default function Cell(props) {
  const { cell, onClick, isAvailable } = props;
  const classes = classNames([
    "cell",
    cell.type && cell.type.toLowerCase(),
    {
      available: isAvailable,
      border: cell.isBorder,
      bonus: cell.isBonus,
      flipped: cell.flip,
      [`rotated-${cell.rotation}`]: cell.rotation,
      [`track track-${cell.value}`]: cell.type === "TILE"
    }
  ]);

  if (!isAvailable) return <div className={classes}>{getContent(cell)}</div>;

  return (
    <button
      type="button"
      className={classes}
      aria-label={`Row ${cell.x}, column ${cell.y}${cell.isBonus ? ", bonus square" : ""}`}
      aria-pressed={Boolean(cell.updated)}
      onClick={() => onClick(cell)}
    >
      {getContent(cell)}
    </button>
  );
}

function getContent(cell) {
  switch (cell.type) {
    case "STATION":
      return (
        <div className="station">
          <div className="circle">{cell.value}</div>
        </div>
      );
    case "MOUNTAIN":
      return emoji("⛰", "mountain");
    case "BONUS":
      return emoji("☆", "bonus");
    case "MINE":
      return emoji("⚒️", "mine");
    default:
      if (cell.isBorder) {
        if (cell.x >= 1 && cell.x <= 6) return cell.x;
        if (cell.y >= 1 && cell.y <= 6) return cell.y;
      }
      return "";
  }
}

function emoji(img, className) {
  return (
    <span role="img" aria-label={className} className={className}>
      {img}
    </span>
  );
}
