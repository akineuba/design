import { mountFlow } from './player.js';

// One story per scene: each opens on the scene before it and plays the change in.
export default {
  title: 'Accounting setup',
  parameters: { docs: { disable: true } },
};

export const FirstVisit = {
  name: '1. First visit',
  render: () => mountFlow('acc', 0, { playIn: true }),
};

export const StarterChart = {
  name: '2. Starter chart',
  render: () => mountFlow('acc', 1, { playIn: true }),
};

export const Mapping = {
  name: '3. Mapping',
  render: () => mountFlow('acc', 2, { playIn: true }),
};

export const GroupPlaced = {
  name: '4. Group placed',
  render: () => mountFlow('acc', 3, { playIn: true }),
};

export const Complete = {
  name: '5. Complete',
  render: () => mountFlow('acc', 4, { playIn: true }),
};

export const Autoplay = {
  name: 'Autoplay',
  render: () => mountFlow('acc', 0, { autoplay: true }),
};
