import { useState } from "react";
import Board, { availabilityChecker, hasValidPlacement, mapBoard } from "./Board";
import Dice, { getRollResult } from "./Dice";
import ScoreTable from "./ScoreTable";
import { maxRotation, canFlip } from "./logic/tile";

import "./App.css";

const ROUNDS = 30;

function App() {
  const [rows, setRows] = useState(initBoard);
  const [dice, setDice] = useState([]);
  const [overrides, setOverrides] = useState([false, false]);
  const [round, setRound] = useState(0);

  const [positionDie, tileDie] = dice;
  const finished = round === ROUNDS;
  const selected = finished ? undefined : positionDie;
  const draft = rows.flat().find(cell => cell.updated);
  const placement = hasValidPlacement(rows, selected)
    ? `row or column ${selected}`
    : "any open square";

  return (
    <div className="App hbox">
      <Board {...{ rows, selected, updateCell }} />
      <div className="vbox sidebar">
        <Dice
          dice={dice}
          overrides={overrides}
          disabled={!selected}
          onOverride={overrideDie}
        />
        <p className="game-status" role="status">
          {finished
            ? "Game complete. Your final score is below."
            : selected
              ? `Place track in ${placement}. Select it again to change its orientation.`
              : "Connect stations to each other and to the mine."}
        </p>
        <button onClick={nextTurn} disabled={Boolean(selected && !draft)}>
          {finished
            ? "Play again"
            : selected
              ? `Confirm tile ${round + 1}/${ROUNDS}`
              : "Start game"}
        </button>
        <ScoreTable rows={rows} />
      </div>
    </div>
  );

  function updateCell(target) {
    if (!availabilityChecker(rows, selected)(target)) return;
    const { x, y } = target;

    setRows(
      mapBoard(rows, cell => {
        if (cell.x !== x || cell.y !== y)
          return cell.updated ? clean(cell) : cell;

        if (cell.updated) return rotate(cell);

        return {
          ...cell,
          value: tileDie,
          type: "TILE",
          updated: true,
          rotation: draft ? draft.rotation : 0,
          flip: draft ? draft.flip : false
        };
      })
    );
  }

  function nextTurn() {
    if (finished) {
      setRows(initBoard());
      setDice([]);
      setOverrides([false, false]);
      setRound(0);
      return;
    }

    if (selected) {
      if (!draft) return;
      setRows(mapBoard(rows, cell =>
        cell.updated ? { ...cell, updated: false, isOccupied: true } : cell
      ));
      setRound(round + 1);
      if (round + 1 === ROUNDS) return;
    }

    setDice([getRollResult(1, 6), getRollResult(1, 6)]);
  }

  function overrideDie(index, value) {
    if (!selected || overrides[index] || value === dice[index]) return;
    setDice(dice.map((die, i) => i === index ? value : die));
    setOverrides(overrides.map((used, i) => i === index ? true : used));
    if (draft) setRows(mapBoard(rows, cell => cell.updated ? clean(cell) : cell));
  }
}

export default App;

function clean({ value, rotation, flip, updated, ...cell }) {
  return { ...cell, type: cell.isBonus ? "BONUS" : undefined, rotation: 0 };
}

function rotate(cell) {
  const rotation = cell.rotation + 90;

  return rotation <= maxRotation(cell.value)
    ? { ...cell, rotation }
    : { ...cell, rotation: 0, flip: canFlip(cell.value) && !cell.flip };
}

function initBoard() {
  return [
    [{}, {}, {}, { s: 1 }, {}, {}, {}, {}],
    [{}, {}, { m: true }, {}, {}, {}, {}, {}],
    [{}, {}, {}, {}, {}, { m: true }, {}, {}],
    [{ s: 2 }, {}, {}, {}, { b: true }, {}, {}, {}],
    [{}, {}, {}, { m: true }, { mine: true }, {}, {}, { s: 4 }],
    [{}, {}, {}, {}, {}, {}, { m: true }, {}],
    [{}, {}, {}, {}, {}, { m: true }, {}, {}],
    [{}, {}, {}, { s: 3 }, {}, {}, {}, {}]
  ].map(setupBoard);
}

function setupBoard(row, x) {
  return row.map((cell, y) => {
    const { s: station, m: mountain, mine } = cell;

    const borders = [0, 7];
    const isBorder = borders.includes(x) || borders.includes(y);
    const isOccupied = Boolean(isBorder || station || mountain || mine);
    const type = getType(cell);

    return {
      x,
      y,
      isOccupied,
      isBorder,
      type,
      isBonus: type === "BONUS",
      rotation: 0,
      ...(station && { value: station })
    };
  });
}

function getType(cell) {
  if (cell.m) return "MOUNTAIN";
  if (cell.b) return "BONUS";
  if (cell.mine) return "MINE";
  if (cell.s) return "STATION";
}
