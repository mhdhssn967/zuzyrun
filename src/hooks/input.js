// tiny input queue consumed by the Player each frame
export const input = { queue: [] };
export const push = (a) => { if (input.queue.length < 3) input.queue.push(a); };
