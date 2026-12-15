import '../src/generated/wbiz-library.css';
import '../src/generated/onboarding.css';
import '../src/generated/flows.css';
import './sb.css';

export default {
  parameters: {
    layout: 'fullscreen',
    options: { storySort: { order: ['First login', 'Regular setup', 'Leave and return setup', 'Import and fix setup', 'Branching setup', 'Waiting on others setup', 'Read me'] } },
  },
};
