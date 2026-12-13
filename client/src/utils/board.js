export function findCardStatus(board, id) {
  return Object.keys(board).find((status) => board[status].items.some((item) => item.id === id)) ?? null;
}

export function moveCard(board, id, toStatus, changes = {}) {
  const fromStatus = findCardStatus(board, id);
  if (!fromStatus || !board[toStatus] || fromStatus === toStatus) return board;

  const card = board[fromStatus].items.find((item) => item.id === id);
  const moved = { ...card, ...changes, status: toStatus };
  return {
    ...board,
    [fromStatus]: {
      items: board[fromStatus].items.filter((item) => item.id !== id),
      total: board[fromStatus].total - 1,
    },
    [toStatus]: { items: [moved, ...board[toStatus].items], total: board[toStatus].total + 1 },
  };
}

export function replaceCard(board, updated) {
  const status = findCardStatus(board, updated.id);
  if (!status) return board;
  const items = board[status].items.map((item) => (item.id === updated.id ? { ...item, ...updated } : item));
  return { ...board, [status]: { ...board[status], items } };
}
