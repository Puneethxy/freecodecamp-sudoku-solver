const SIZE = 9;
const ALL_DIGITS = (1 << SIZE) - 1;
const regionOf = (row, column) => Math.floor(row / 3) * 3 + Math.floor(column / 3);

class SudokuSolver {
  validate(puzzleString) {
    if (typeof puzzleString !== 'string' || /[^1-9.]/.test(puzzleString)) {
      return { error: 'Invalid characters in puzzle' };
    }
    if (puzzleString.length !== SIZE * SIZE) {
      return { error: 'Expected puzzle to be 81 characters long' };
    }
    return true;
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const digit = String(value);
    for (let c = 0; c < SIZE; c++) {
      if (c !== column && puzzleString[row * SIZE + c] === digit) return false;
    }
    return true;
  }

  checkColPlacement(puzzleString, row, column, value) {
    const digit = String(value);
    for (let r = 0; r < SIZE; r++) {
      if (r !== row && puzzleString[r * SIZE + column] === digit) return false;
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const digit = String(value);
    const startRow = row - row % 3;
    const startColumn = column - column % 3;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startColumn; c < startColumn + 3; c++) {
        if ((r !== row || c !== column) && puzzleString[r * SIZE + c] === digit) return false;
      }
    }
    return true;
  }

  solve(puzzleString) {
    const validation = this.validate(puzzleString);
    if (validation !== true) return validation;

    const board = puzzleString.split('');
    const rows = Array(SIZE).fill(0);
    const columns = Array(SIZE).fill(0);
    const regions = Array(SIZE).fill(0);
    const unsolvable = { error: 'Puzzle cannot be solved' };

    for (let index = 0; index < board.length; index++) {
      if (board[index] === '.') continue;
      const row = Math.floor(index / SIZE);
      const column = index % SIZE;
      const region = regionOf(row, column);
      const bit = 1 << (Number(board[index]) - 1);
      if ((rows[row] | columns[column] | regions[region]) & bit) return unsolvable;
      rows[row] |= bit;
      columns[column] |= bit;
      regions[region] |= bit;
    }

    function search() {
      let chosen = -1;
      let choices = 0;
      let fewest = SIZE + 1;

      // Pick the empty cell with the fewest candidates to prune dead ends early.
      for (let index = 0; index < board.length; index++) {
        if (board[index] !== '.') continue;
        const row = Math.floor(index / SIZE);
        const column = index % SIZE;
        const available = ALL_DIGITS & ~(rows[row] | columns[column] | regions[regionOf(row, column)]);
        if (!available) return false;
        let count = 0;
        for (let bits = available; bits; bits &= bits - 1) count++;
        if (count < fewest) {
          chosen = index;
          choices = available;
          fewest = count;
          if (count === 1) break;
        }
      }
      if (chosen === -1) return true;

      const row = Math.floor(chosen / SIZE);
      const column = chosen % SIZE;
      const region = regionOf(row, column);
      for (let bits = choices; bits; bits &= bits - 1) {
        const bit = bits & -bits;
        board[chosen] = String(32 - Math.clz32(bit));
        rows[row] |= bit;
        columns[column] |= bit;
        regions[region] |= bit;
        if (search()) return true;
        rows[row] &= ~bit;
        columns[column] &= ~bit;
        regions[region] &= ~bit;
        board[chosen] = '.';
      }
      return false;
    }

    return search() ? board.join('') : unsolvable;
  }
}

module.exports = SudokuSolver;
