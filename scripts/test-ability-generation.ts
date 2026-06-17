import {
  defaultPointBuyScores,
  pointBuyTotal,
  validatePointBuy,
  validateStandardArray,
} from "../lib/dnd/ability-generation";
import { finalize } from "../lib/dnd/rules";

let passed = 0;
let failed = 0;

function assert(name: string, condition: boolean) {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${name}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${name}`);
  }
}

console.log("Ability generation tests\n");

const defaults = defaultPointBuyScores();
assert("Point buy defaults to 8 in all abilities", pointBuyTotal(defaults) === 0);
assert("Default point buy validates", validatePointBuy(defaults).valid);

const assigned = {
  STR: 15,
  DEX: 14,
  CON: 13,
  INT: 12,
  WIS: 10,
  CHA: 8,
};
assert("Standard array validates when complete", validateStandardArray(assigned).valid);
assert(
  "Standard array rejects duplicate values",
  !validateStandardArray({ STR: 15, DEX: 15, CON: 13, INT: 12, WIS: 10, CHA: 8 }).valid,
);

const final = finalize({
  raceId: "human",
  classId: "fighter",
  backgroundId: "acolyte",
  baseScores: assigned,
});
assert("Finalize applies racial bonuses after assignment", final.STR === 16);
assert("Human gets +1 to all abilities", final.CHA === 9);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);
