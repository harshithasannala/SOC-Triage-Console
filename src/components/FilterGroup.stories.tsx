import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { SEVERITIES, type Severity } from '../../shared/types';
import { severityLabels } from '../labels';
import { FilterGroup } from './FilterGroup';

const meta: Meta<typeof FilterGroup> = { title: 'Components/FilterGroup', component: FilterGroup };
export default meta;

function SeverityFilter() {
  const [selected, setSelected] = useState<Severity[]>(['critical', 'high']);
  return (
    <FilterGroup
      label="Severity"
      options={SEVERITIES.map((value) => ({ value, label: severityLabels[value] }))}
      selected={selected}
      onChange={setSelected}
    />
  );
}

export const Severities: StoryObj = { render: () => <SeverityFilter /> };
