import { mountFlow } from './player.js';

// Answers to one question add or remove steps. Tick and untick them in the first step to see the checklist change.
// Prototype: click through the flow in the screen (guide tips, highlighted actions, or the
// arrow keys). Autoplay: the flow plays itself and loops until you click in the screen.
export default {
  title: 'Branching setup/Payroll',
  parameters: { docs: { disable: true } },
};

export const Prototype = { name: 'Prototype', render: () => mountFlow('pay', 0) };
export const Autoplay = { name: 'Autoplay', render: () => mountFlow('pay', 0, { autoplay: true }) };
