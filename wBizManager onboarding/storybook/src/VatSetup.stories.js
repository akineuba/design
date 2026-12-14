import { mountFlow } from './player.js';

// One story per scene: each opens on the scene before it and plays the change in.
export default {
  title: 'VAT setup',
  parameters: { docs: { disable: true } },
};

export const Step3 = {
  name: '1. Step 3',
  render: () => mountFlow('vat', 0, { playIn: true }),
};

export const Steps1To3Done = {
  name: '2. Steps 1–3 done',
  render: () => mountFlow('vat', 1, { playIn: true }),
};

export const Settings = {
  name: '3. Settings',
  render: () => mountFlow('vat', 2, { playIn: true }),
};

export const NewTax = {
  name: '4. New tax',
  render: () => mountFlow('vat', 3, { playIn: true }),
};

export const Saved = {
  name: '5. Saved',
  render: () => mountFlow('vat', 4, { playIn: true }),
};

export const BackInAccounting = {
  name: '6. Back in Accounting',
  render: () => mountFlow('vat', 5, { playIn: true }),
};

export const GroupPlaced = {
  name: '7. Group placed',
  render: () => mountFlow('vat', 6, { playIn: true }),
};

export const Autoplay = {
  name: 'Autoplay',
  render: () => mountFlow('vat', 0, { autoplay: true }),
};
