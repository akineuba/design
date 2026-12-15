import { mountFlow } from './player.js';

// Prototype: click through the flow in the screen (guide tips, highlighted actions, or the
// arrow keys). Autoplay: the flow plays itself and loops until you click in the screen.
export default {
  title: 'Leave and return setup/VAT',
  parameters: { docs: { disable: true } },
};

export const Prototype = {
  name: 'Prototype',
  render: () => mountFlow('vat', 0),
};

export const Autoplay = {
  name: 'Autoplay',
  render: () => mountFlow('vat', 0, { autoplay: true }),
};
