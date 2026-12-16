import { mountFlow } from './player.js';

// Import an item list, match its columns and fix the rows that fail, all in one side panel.
// Prototype: click through the flow in the screen (guide tips, highlighted actions, or the
// arrow keys). Autoplay: the flow plays itself and loops until you click in the screen.
export default {
  title: 'Import∕bulk upload setup/Inventory items', // ∕ is a look-alike slash: a plain / would nest the group
  id: 'import-bulk-upload-setup-inventory-items',
  parameters: { docs: { disable: true } },
};

export const Prototype = { name: 'Prototype', render: () => mountFlow('inv', 0) };
export const Autoplay = { name: 'Autoplay', render: () => mountFlow('inv', 0, { autoplay: true }) };
