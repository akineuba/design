import { mountFlow } from './player.js';

// Two steps wait on other people: a line manager, then Finance. Notifications move the checklist on.
// Prototype: click through the flow in the screen (guide tips, highlighted actions, or the
// arrow keys). Autoplay: the flow plays itself and loops until you click in the screen.
export default {
  title: 'Waiting on approval setup/Expense claims',
  parameters: { docs: { disable: true } },
};

export const Prototype = { name: 'Prototype', render: () => mountFlow('exp', 0) };
export const Autoplay = { name: 'Autoplay', render: () => mountFlow('exp', 0, { autoplay: true }) };
