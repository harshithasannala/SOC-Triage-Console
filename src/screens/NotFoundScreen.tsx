import { Link } from 'react-router-dom';
import { PageHeader } from '../components/PageHeader';
import { EmptyState } from '../components/StateMessage';
import { useScreenTitle } from './useScreenTitle';

export function NotFoundScreen() {
  useScreenTitle('Page not found');
  return (
    <>
      <PageHeader title="Page not found" />
      <EmptyState title="There is nothing at this address" action={<Link to="/alerts">Go to the alert queue</Link>}>
        The link may be incomplete or out of date.
      </EmptyState>
    </>
  );
}
