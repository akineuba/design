// Draft: not in the Storybook until the design is approved. To show it, move this file back to src/
// and change the import to './player.js'.
import { mountFlow } from '../src/player.js';

// First login, before any module: a welcome, three quick questions, a setup plan built from the
// answers, then Home with the plan waiting. Ticking or unticking a module changes the plan.
// Prototype: click through (Continue, Back, Skip) or use the arrow keys. Autoplay: the flow plays
// itself and loops until you click in the screen.
export default {
  title: 'First login/Welcome',
  parameters: { docs: { disable: true } },
};

export const Prototype = { name: 'Prototype', render: () => mountFlow('wel', 0) };
export const Autoplay = { name: 'Autoplay', render: () => mountFlow('wel', 0, { autoplay: true }) };
