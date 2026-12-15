import { mountFlow } from './player.js';

// Prototype: click through the flow in the screen (guide tips, highlighted actions, or the
// arrow keys). Autoplay: the flow plays itself and loops until you click in the screen.
export default {
  title: 'Regular setup/Accounting',
  parameters: { docs: { disable: true } },
};

export const Prototype = {
  name: 'Prototype',
  render: () => mountFlow('acc', 0),
};

export const Autoplay = {
  name: 'Autoplay',
  render: () => mountFlow('acc', 0, { autoplay: true }),
};
