import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination } from './Pagination';

const meta: Meta<typeof Pagination> = { title: 'Components/Pagination', component: Pagination };
export default meta;

function QueuePages() {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pageSize={25} total={500} noun="alerts" onChange={setPage} />;
}

export const Pages: StoryObj = { render: () => <QueuePages /> };
