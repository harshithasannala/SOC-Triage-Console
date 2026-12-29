import type { Meta, StoryObj } from '@storybook/react-vite';
import { BackButton } from './BackButton';
import { Button } from './Button';
import { PageHeader } from './PageHeader';
import { SeverityBadge } from './SeverityBadge';

const meta: Meta<typeof PageHeader> = {
  title: 'Components/PageHeader',
  component: PageHeader,
  args: { title: 'Alert queue', context: '115 alerts in this view' },
};
export default meta;

export const Default: StoryObj<typeof PageHeader> = {};
export const AlertHeader: StoryObj<typeof PageHeader> = {
  args: {
    title: 'LSASS memory read on SRV-DC01',
    context: <SeverityBadge severity="critical" />,
    actions: (
      <Button variant="primary" shortcut="c">
        Close alert
      </Button>
    ),
  },
};
export const WithBack: StoryObj<typeof PageHeader> = {
  args: { title: 'Phishing link clicked', back: <BackButton onClick={() => {}} />, context: <SeverityBadge severity="medium" /> },
};
