import assert from "node:assert";
import {readFileSync} from "node:fs";
import {it} from "vitest";
import {
  interpolateRgb,
  interpolateRgbBasis,
  interpolateRgbBasisClosed,
  piecewise
} from "d3-interpolate";

const LEFT = "rgb(30, 70, 140)";
const MIDDLE = "rgb(200, 40, 30)";
const RIGHT = "rgb(80, 160, 50)";

const washStops = [
  [0, "rgb(30, 70, 140)"],
  [1 / 8, "rgb(72, 63, 113)"],
  [1 / 4, "rgb(109, 58, 88)"],
  [1 / 2, "rgb(152, 65, 52)"],
  [3 / 4, "rgb(134, 103, 43)"],
  [7 / 8, "rgb(109, 130, 45)"],
  [1, "rgb(80, 160, 50)"]
];

const piecewiseStops = [
  [0, "rgb(30, 70, 140)"],
  [1 / 8, "rgb(73, 63, 113)"],
  [1 / 4, "rgb(115, 55, 85)"],
  [1 / 2, "rgb(200, 40, 30)"],
  [3 / 4, "rgb(140, 100, 40)"],
  [7 / 8, "rgb(110, 130, 45)"],
  [1, "rgb(80, 160, 50)"]
];

const closedStops = [
  [0, "rgb(67, 80, 107)"],
  [1 / 8, "rgb(100, 63, 92)"],
  [1 / 4, "rgb(138, 58, 66)"],
  [1 / 2, "rgb(135, 99, 44)"],
  [3 / 4, "rgb(73, 123, 77)"],
  [7 / 8, "rgb(58, 104, 99)"],
  [1, "rgb(67, 80, 107)"]
];

it("the seven open wash blocks are exactly the open RGB basis through L, M, R", () => {
  const wash = interpolateRgbBasis([LEFT, MIDDLE, RIGHT]);

  for (const [t, expected] of washStops) {
    assert.strictEqual(wash(t), expected, `wash(${t})`);
  }

  assert.strictEqual(wash(0), LEFT);
  assert.strictEqual(wash(1), RIGHT);
  assert.notStrictEqual(wash(0.5), MIDDLE);
  assert.strictEqual(wash(0.5), "rgb(152, 65, 52)");
});

it("the naive piecewise three-block pull reaches the middle block at half", () => {
  const pull = piecewise(interpolateRgb, [LEFT, MIDDLE, RIGHT]);

  for (const [t, expected] of piecewiseStops) {
    assert.strictEqual(pull(t), expected, `piecewise(${t})`);
  }

  assert.strictEqual(pull(0.5), MIDDLE);
});

it("the closed RGB basis loop is the separate ring measured in the brief", () => {
  const ring = interpolateRgbBasisClosed([LEFT, MIDDLE, RIGHT]);

  for (const [t, expected] of closedStops) {
    assert.strictEqual(ring(t), expected, `closed(${t})`);
  }

  assert.strictEqual(ring(0), ring(1));
  assert.strictEqual(ring(0), "rgb(67, 80, 107)");
});

it("the static stage card keeps all seven wash stops and the three source colors", () => {
  const html = readFileSync("index.html", "utf8");

  assert.strictEqual((html.match(/data-wash-stop=/g) || []).length, 7);

  for (const rgb of [
    "30,70,140",
    "200,40,30",
    "80,160,50",
    "72,63,113",
    "109,58,88",
    "152,65,52",
    "134,103,43",
    "109,130,45"
  ]) {
    assert.ok(html.includes(`data-rgb="${rgb}"`), `stage card contains ${rgb}`);
  }

  for (const label of [
    "出发",
    "八分之一",
    "四分之一",
    "一半",
    "四分之三",
    "八分之七",
    "终点",
    "中块",
    "左块",
    "右块",
    "仍亮着 · 保留",
    "贴着左块"
  ]) {
    assert.ok(html.includes(label), `stage card contains label ${label}`);
  }
});
