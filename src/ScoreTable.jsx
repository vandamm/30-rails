import { getNodes } from "./logic/tile";
import { buildGraph, findNode, findRoutes } from "./logic/graph";

import "./ScoreTable.css";

const station = id => ({ type: "STATION", id });

const STATION_ROUTES = [
  { from: station(1), to: station(2), routeBonus: 1 },
  { from: station(1), to: station(3), routeBonus: 2 },
  { from: station(1), to: station(4), routeBonus: 3 },
  { from: station(2), to: station(3), routeBonus: 3 },
  { from: station(2), to: station(4), routeBonus: 4 },
  { from: station(3), to: station(4), routeBonus: 5 }
];
const MINE_POINTS = [2, 6, 12, 20];

const STATION_ICONS = {
  1: "\u2460",
  2: "\u2461",
  3: "\u2462",
  4: "\u2463"
};

const stationIcon = ({ id }) => STATION_ICONS[id];

export default function ScoreTable(props) {
  const graph = buildGraph(props.rows.map(row => row.map(getNodes)));
  const rows = STATION_ROUTES.map(params => calculatePoints(graph, params));
  const mineConnections = getMineConnections(graph);
  const total =
    rows.reduce((sum, { total = 0 }) => sum + total, 0) +
    (MINE_POINTS[mineConnections - 1] || 0);

  return (
    <div className="score-table">
      <table aria-label="Score">
        <thead>
          <tr>
            <th scope="col">Route</th>
            <th scope="col" aria-label="Station points" className="star">⍟</th>
            <th scope="col" aria-label="Track length">□□</th>
            <th scope="col" aria-label="Bonus square">+2</th>
            <th scope="col" aria-label="Route total">∑</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td>
                {stationIcon(row.from)}–{stationIcon(row.to)}
              </td>
              <td className={row.total ? "" : "inactive"}>{row.routeBonus}</td>
              <td>{row.lengthBonus}</td>
              <td>{row.squareBonus}</td>
              <td className="total">{row.total}</td>
            </tr>
          ))}
          <tr>
            <td colSpan="5" className="spacer"></td>
          </tr>
          <tr>
            <td>M</td>
            {MINE_POINTS.map((value, index) => (
              <td
                key={index}
                className={index === mineConnections - 1 ? "total" : "inactive"}
              >
                {value}
              </td>
            ))}
          </tr>
          <tr>
            <td colSpan="5" className="spacer"></td>
          </tr>
          <tr>
            <td colSpan="3" className="spacer"></td>
            <td>∑</td>
            <td className="total">{total}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function calculatePoints(graph, params) {
  const { from, to, routeBonus } = params;
  const start = findNode(graph, from);
  const end = findNode(graph, to);
  const routes = findRoutes(start, end);

  if (!routes.length) return { ...params };

  const shortest = Math.min(...routes.map(route => route.length));
  const lengthBonus = shortest - 1;
  const passesBonus = routes.some(route =>
    route.length === shortest &&
    route.some((node, index) => node.connections.get(route[index + 1])?.isBonus)
  );
  const squareBonus = passesBonus ? 2 : 0;

  return {
    ...params,
    lengthBonus,
    squareBonus,
    total: routeBonus + lengthBonus + squareBonus
  };
}

function getMineConnections(graph) {
  const mines = graph.filter(node => node.is({ type: "MINE" }));
  return [1, 2, 3, 4].filter(id => {
    const end = findNode(graph, station(id));
    return mines.some(mine => findRoutes(mine, end).length > 0);
  }).length;
}
