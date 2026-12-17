import type { Meta, StoryObj } from '@storybook/react';
import { GeofenceMap, LocationAccuracy } from './GeofenceMap';
import { Card } from '../Card/Card';

const meta = { title: 'Components/Data display/GeofenceMap', component: GeofenceMap, parameters: { layout: 'padded' }, args: { site: 'Lagos HQ', status: 'inside', person: { name: 'Folake Adebayo', time: '07:58' } } } satisfies Meta<typeof GeofenceMap>;
export default meta;
type Story = StoryObj<typeof meta>;

const frame = (children: JSX.Element) => <Card padding="none" className="w-[380px] overflow-hidden">{children}</Card>;

export const Inside: Story = { render: (a) => frame(<GeofenceMap {...a} />) };
export const Outside: Story = { render: (a) => frame(<GeofenceMap {...a} status="outside" distance="240 m away" />) };
export const Remote: Story = { name: 'Remote (Home)', render: (a) => frame(<GeofenceMap {...a} site="Home" status="remote" />) };

/** The full location card from the check-in page: map on top, accuracy and address below. */
export const WithAccuracy: Story = {
  name: 'With accuracy',
  render: (a) => frame(
    <>
      <GeofenceMap {...a} />
      <LocationAccuracy className="p-4" metres={35} meta="Best of 4 · just now" address="Oduwobi Street, Ilupeju, Mushin, Lagos State, Nigeria" coords="6.549790, 3.360002" />
    </>,
  ),
};
