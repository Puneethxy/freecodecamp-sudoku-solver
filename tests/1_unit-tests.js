const { assert } = require('chai');
const Solver = require('../controllers/sudoku-solver.js');
const solver = new Solver();
const puzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
const solution = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';
const empty = '.'.repeat(81);
const at = index => empty.slice(0, index) + '1' + empty.slice(index + 1);

suite('Unit Tests', function () {
  test('validates an 81-character puzzle', () => assert.isTrue(solver.validate(puzzle)));
  test('rejects invalid characters', () => assert.deepEqual(solver.validate('0' + empty.slice(1)), { error: 'Invalid characters in puzzle' }));
  test('rejects incorrect length', () => assert.deepEqual(solver.validate(empty.slice(1)), { error: 'Expected puzzle to be 81 characters long' }));
  test('accepts a row placement including the current cell', () => assert.isTrue(solver.checkRowPlacement(at(0), 0, 0, '1')));
  test('detects a row conflict', () => assert.isFalse(solver.checkRowPlacement(at(3), 0, 0, '1')));
  test('accepts a column placement', () => assert.isTrue(solver.checkColPlacement(at(1), 0, 0, '1')));
  test('detects a column conflict', () => assert.isFalse(solver.checkColPlacement(at(27), 0, 0, '1')));
  test('accepts a region placement', () => assert.isTrue(solver.checkRegionPlacement(at(3), 0, 0, '1')));
  test('detects a region conflict', () => assert.isFalse(solver.checkRegionPlacement(at(10), 0, 0, '1')));
  test('accepts a solved board', () => assert.strictEqual(solver.solve(solution), solution));
  test('rejects a puzzle that cannot be solved', () => {
    const blocked = '12345678.' + '.'.repeat(26) + '9' + '.'.repeat(45);
    assert.deepEqual(solver.solve(blocked), { error: 'Puzzle cannot be solved' });
  });
  test('returns the expected solution for an incomplete puzzle', () => assert.strictEqual(solver.solve(puzzle), solution));
});
