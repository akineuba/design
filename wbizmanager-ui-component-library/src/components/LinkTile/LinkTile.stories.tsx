import type { Meta, StoryObj } from '@storybook/react';
import { LinkTile } from './LinkTile';
import { Grid } from '../Grid/Grid';
import { BriefcaseIcon, ClockIcon, UsersIcon } from '../../icons';

const meta = { title: 'Components/Actions/LinkTile', component: LinkTile, parameters: { layout: 'padded' }, args: { icon: <UsersIcon />, title: 'Employee records', description: 'Profiles, contracts, supervisors and documents' } } satisfies Meta<typeof LinkTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: (a) => <div className="max-w-list"><LinkTile {...a} /></div> };
export const InAGrid: Story = {
  name: 'In a Grid (module hub)',
  render: () => (
    <Grid cols="3">
      <LinkTile icon={<BriefcaseIcon />} title="Recruitment" description="Job postings, candidates, interviews and offer letters" />
      <LinkTile icon={<UsersIcon />} title="Employee records" description="Profiles, contracts, supervisors and documents" />
      <LinkTile icon={<ClockIcon />} title="Attendance" description="Clock-ins, geofences, overrides and team analytics" />
    </Grid>
  ),
};
