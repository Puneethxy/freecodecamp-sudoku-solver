const chai = require('chai');
const chaiHttp = require('chai-http');
const server = require('../server');
const { assert } = chai;

chai.use(chaiHttp);
const puzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
const solution = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';
const empty = '.'.repeat(81);
const boardWith = (...cells) => Array.from(empty, (cell, index) => cells.includes(index) ? '1' : cell).join('');

async function post(route, data) {
  const res = await chai.request(server).post('/api/' + route).type('form').send(data);
  assert.strictEqual(res.status, 200);
  return res.body;
}
const solve = data => post('solve', data);
const check = (data = {}) => post('check', { puzzle: empty, coordinate: 'A1', value: '1', ...data });

suite('Functional Tests', function () {
  test('solves a valid puzzle', async () => assert.deepEqual(await solve({ puzzle }), { solution }));
  test('requires a puzzle to solve', async () => assert.deepEqual(await solve({}), { error: 'Required field missing' }));
  test('rejects invalid characters on solve', async () => assert.deepEqual(await solve({ puzzle: 'x' + empty.slice(1) }), { error: 'Invalid characters in puzzle' }));
  test('rejects incorrect length on solve', async () => assert.deepEqual(await solve({ puzzle: '.' }), { error: 'Expected puzzle to be 81 characters long' }));
  test('rejects an unsolvable puzzle', async () => assert.deepEqual(await solve({ puzzle: '11' + empty.slice(2) }), { error: 'Puzzle cannot be solved' }));
  test('accepts a placement when all fields are present', async () => {
    assert.deepEqual(await check(), { valid: true });
    assert.deepEqual(await check({ puzzle: boardWith(0) }), { valid: true });
  });
  test('returns a single placement conflict', async () => assert.deepEqual(await check({ puzzle: boardWith(3) }), { valid: false, conflict: ['row'] }));
  test('returns multiple placement conflicts', async () => assert.deepEqual(await check({ puzzle: boardWith(3, 27) }), { valid: false, conflict: ['row', 'column'] }));
  test('returns all three placement conflicts', async () => assert.deepEqual(await check({ puzzle: boardWith(3, 10, 27) }), { valid: false, conflict: ['row', 'column', 'region'] }));
  test('requires all placement fields', async () => assert.deepEqual(await post('check', { puzzle: empty, coordinate: 'A1' }), { error: 'Required field(s) missing' }));
  test('rejects invalid characters on check', async () => assert.deepEqual(await check({ puzzle: 'x' + empty.slice(1) }), { error: 'Invalid characters in puzzle' }));
  test('rejects incorrect length on check', async () => assert.deepEqual(await check({ puzzle: '.' }), { error: 'Expected puzzle to be 81 characters long' }));
  test('rejects an invalid coordinate', async () => assert.deepEqual(await check({ coordinate: 'J1' }), { error: 'Invalid coordinate' }));
  test('rejects an invalid value', async () => assert.deepEqual(await check({ value: '0' }), { error: 'Invalid value' }));
});
