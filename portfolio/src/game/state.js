const modes = new Set(['entry', 'exploring', 'project', 'scanning', 'scan-result', 'menu', 'guide']);

export function createState() {
  let mode = 'entry';
  return {
    getMode() {
      return mode;
    },
    setMode(next) {
      if (modes.has(next)) mode = next;
    },
    canMove() {
      return mode === 'exploring';
    },
  };
}
