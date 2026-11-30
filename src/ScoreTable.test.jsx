// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vite-plus/test";
import ScoreTable from "./ScoreTable";

it.each([
  [2, ["4", "5", "2", "11"]],
  [3, ["4", "5", "0", "9"]]
])("scores the shortest route, favoring a bonus square on a tie (row %i)", (lowerRow, expected) => {
  const rows = Array.from({ length: lowerRow + 1 }, () => Array(5).fill({}));

  function tile(x, y, value, rotation, isBonus = false) {
    rows[x][y] = { type: "TILE", x, y, value, rotation, isBonus };
  }

  rows[1][0] = { type: "STATION", x: 1, y: 0, value: 2, rotation: 0 };
  rows[1][4] = { type: "STATION", x: 1, y: 4, value: 4, rotation: 0 };
  rows[0][0] = { type: "STATION", x: 0, y: 0, value: 1, rotation: 0 };
  rows[0][4] = { type: "STATION", x: 0, y: 4, value: 3, rotation: 0 };
  tile(1, 1, 5, 90);
  tile(1, 3, 5, 270);
  tile(0, 1, 1, 0);
  tile(0, 2, 2, 90);
  tile(0, 3, 1, 90);
  for (let x = 2; x < lowerRow; x++) {
    tile(x, 1, 2, 0);
    tile(x, 3, 2, 0);
  }
  tile(lowerRow, 1, 1, 270);
  tile(lowerRow, 2, 2, 90, true);
  tile(lowerRow, 3, 1, 180);

  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(<ScoreTable rows={rows} />);
  const row = [...container.querySelectorAll("tbody tr")].find(row =>
    row.textContent.startsWith("②–④")
  );
  expect([...row.cells].slice(1).map(cell => cell.textContent)).toEqual(expected);
});

it("scores two stations connected to the same mine entrance independently", () => {
  const rows = [
    [{}, { type: "STATION", x: 0, y: 1, value: 1, rotation: 0 }],
    [{ type: "MINE", rotation: 0 }, { type: "TILE", value: 5, rotation: 90 }],
    [{}, { type: "STATION", x: 2, y: 1, value: 3, rotation: 0 }]
  ];

  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(<ScoreTable rows={rows} />);
  const body = container.querySelector("tbody");
  expect(body.lastElementChild.lastElementChild.textContent).toBe("6");
});
