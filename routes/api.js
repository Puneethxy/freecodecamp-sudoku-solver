'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');
const missing = value => value === undefined || value === null || value === '';

module.exports = function (app) {
  const solver = new SudokuSolver();

  app.route('/api/solve').post((req, res) => {
    const { puzzle } = req.body;
    if (missing(puzzle)) return res.json({ error: 'Required field missing' });
    const solution = solver.solve(puzzle);
    return res.json(typeof solution === 'string' ? { solution } : solution);
  });

  app.route('/api/check').post((req, res) => {
    const { puzzle, coordinate, value } = req.body;
    if ([puzzle, coordinate, value].some(missing)) {
      return res.json({ error: 'Required field(s) missing' });
    }
    const validation = solver.validate(puzzle);
    if (validation !== true) return res.json(validation);
    if (typeof coordinate !== 'string' || !/^[A-I][1-9]$/i.test(coordinate)) {
      return res.json({ error: 'Invalid coordinate' });
    }
    if ((typeof value !== 'string' && typeof value !== 'number') || !/^[1-9]$/.test(value)) {
      return res.json({ error: 'Invalid value' });
    }

    const row = coordinate.toUpperCase().charCodeAt(0) - 65;
    const column = Number(coordinate[1]) - 1;
    const conflict = [];
    if (!solver.checkRowPlacement(puzzle, row, column, value)) conflict.push('row');
    if (!solver.checkColPlacement(puzzle, row, column, value)) conflict.push('column');
    if (!solver.checkRegionPlacement(puzzle, row, column, value)) conflict.push('region');
    return res.json(conflict.length ? { valid: false, conflict } : { valid: true });
  });
};
