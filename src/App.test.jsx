// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import App from "./App";

let container, root;

beforeEach(() => {
  window.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  vi.spyOn(Math, "random").mockReturnValue(0.3);
  act(() => root.render(<App />));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
  delete window.IS_REACT_ACT_ENVIRONMENT;
});

function click(element) {
  act(() => element.click());
}

function turnButton() {
  return container.querySelector(".sidebar button");
}

it("locks the 30th tile, ends the game, and lets the player start over", () => {
  expect(container.querySelector(".available")).toBeNull();
  click(turnButton());

  for (let turn = 1; turn <= 30; turn++) {
    expect(turnButton().disabled).toBe(true);
    click(container.querySelector(".available"));
    click(turnButton());
  }

  expect(container.querySelectorAll(".board .track")).toHaveLength(30);
  expect(container.querySelector(".available")).toBeNull();
  expect(turnButton().textContent).toBe("Play again");

  click(turnButton());
  expect(container.querySelectorAll(".board .track")).toHaveLength(0);
  expect(turnButton().textContent).toBe("Start game");
});

it("applies each die override once and clears the pending placement", () => {
  click(turnButton());
  click(container.querySelector(".available"));

  for (const [select, value] of [
    [container.querySelector('[aria-label="Override position die"]'), "1"],
    [container.querySelector('[aria-label="Override track die"]'), "6"]
  ]) {
    expect(select).not.toBeNull();
    act(() => {
      select.value = value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    expect(select.disabled).toBe(true);
  }

  expect(turnButton().disabled).toBe(true);
  expect(container.querySelector(".board .track")).toBeNull();
  const firstRow = container.querySelectorAll(".board tr")[1];
  click(firstRow.querySelector(".available"));
  expect(firstRow.querySelector(".track-6")).not.toBeNull();
  click(turnButton());
  expect([...container.querySelectorAll(".sidebar select")].every(select => select.disabled)).toBe(true);
});

it("keeps the draft orientation when moving off the bonus square", () => {
  Math.random.mockReturnValueOnce(0.55).mockReturnValueOnce(0.9);
  click(turnButton());

  const bonus = container.querySelector(".board button.bonus");
  for (let i = 0; i < 5; i++) click(bonus);
  expect(bonus.classList.contains("flipped")).toBe(true);

  const target = container.querySelector('[aria-label="Row 1, column 4"]');
  const cell = target.parentElement;
  click(target);
  expect(target.classList.contains("flipped")).toBe(true);
  expect(bonus.textContent).toBe("☆");

  click(turnButton());
  expect(cell.querySelector("button")).toBeNull();
  expect(cell.querySelector(".track-6.flipped")).not.toBeNull();
});
