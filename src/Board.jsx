import Cell from "./Cell";

import "./Board.css";

export default function Board(props) {
  const { rows = [], selected, updateCell: onClick } = props;
  const isAvailable = availabilityChecker(rows, selected);

  return (
    <table className="board">
      <tbody>
        {rows.map((row, x) => (
          <tr key={x}>
            {row.map(cell => (
              <td key={`${cell.x}-${cell.y}`}>
                <Cell {...{ cell, onClick, isAvailable: isAvailable(cell) }} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function availabilityChecker(rows, selected) {
  const anywhere = !hasValidPlacement(rows, selected);

  return cell => isAvailable(cell, selected, anywhere);
}

function isAvailable(cell, selected, anywhere) {
  if (!selected || cell.isOccupied) return false;
  return anywhere || selected === cell.x || selected === cell.y;
}

export function mapBoard(rows, fn) {
  return rows.map(cells => cells.map(fn));
}

export function hasValidPlacement(rows, selected) {
  return rows.some(row => row.some(cell => isAvailable(cell, selected)));
}
