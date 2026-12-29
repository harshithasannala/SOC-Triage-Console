import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SEVERITIES } from '../../shared/types';
import { setShortcutsEnabled, useShortcuts } from '../../src/app/shortcuts';
import { BarChart } from '../../src/components/BarChart';
import { Button } from '../../src/components/Button';
import { Checkbox } from '../../src/components/Checkbox';
import { TextField } from '../../src/components/Field';
import { FilterGroup } from '../../src/components/FilterGroup';
import { Pagination, visiblePages } from '../../src/components/Pagination';
import { SeverityBadge } from '../../src/components/SeverityBadge';
import { ErrorState } from '../../src/components/StateMessage';
import { ToastProvider, useToast } from '../../src/components/Toast';
import { severityLabels } from '../../src/labels';

describe('Button', () => {
  it('announces its shortcut without adding it to the name', () => {
    render(<Button shortcut="a">Assign to me</Button>);
    expect(screen.getByRole('button', { name: 'Assign to me' })).toHaveAttribute('aria-keyshortcuts', 'a');
  });
});

describe('SeverityBadge', () => {
  it('shows a different number of bars and a word for each level', () => {
    const filled = SEVERITIES.map((severity) => {
      const { container, unmount } = render(<SeverityBadge severity={severity} />);
      expect(container).toHaveTextContent(severityLabels[severity]);
      const count = container.querySelectorAll('rect[fill="currentColor"]').length;
      unmount();
      return count;
    });
    expect(filled).toEqual([4, 3, 2, 1, 0]);
  });
});

describe('TextField', () => {
  it('connects the hint and the error to the input', () => {
    render(<TextField label="Case title" hint="Up to 120 characters." error="Enter a title for the case." />);
    const input = screen.getByRole('textbox', { name: 'Case title' });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Up to 120 characters. Enter a title for the case.');
  });
});

describe('Checkbox', () => {
  it('can be partly checked', () => {
    render(<Checkbox label="Select all" indeterminate readOnly checked={false} />);
    expect(screen.getByRole('checkbox', { name: 'Select all' })).toBePartiallyChecked();
  });
});

describe('FilterGroup', () => {
  it('adds and removes values', async () => {
    const onChange = vi.fn();
    const options = [
      { value: 'high', label: 'High' },
      { value: 'low', label: 'Low' },
    ];
    render(<FilterGroup label="Severity" options={options} selected={['high']} onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'High', pressed: true })).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Low' }));
    await userEvent.click(screen.getByRole('button', { name: 'High' }));
    expect(onChange.mock.calls).toEqual([[['high', 'low']], [[]]]);
  });
});

describe('Pagination', () => {
  it('shows the range, marks the current page and opens the page that is clicked', async () => {
    const onChange = vi.fn();
    render(<Pagination page={5} pageSize={25} total={115} noun="alerts" onChange={onChange} />);
    expect(screen.getByText('101 to 115 of 115 alerts')).toBeVisible();
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['1', '2', '3', '4', '5']);
    const current = screen.getByRole('button', { name: 'Page 5' });
    expect(current).toHaveAttribute('aria-current', 'page');
    await userEvent.click(current);
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('shows no page numbers when everything fits on one page', () => {
    render(<Pagination page={1} pageSize={25} total={9} noun="alerts" onChange={vi.fn()} />);
    expect(screen.getByText('1 to 9 of 9 alerts')).toBeVisible();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('leaves out pages in long lists, but never the first, the last or the ones around the current page', () => {
    expect(visiblePages(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(visiblePages(4, 20)).toEqual([1, 2, 3, 4, 5, null, 20]);
    expect(visiblePages(5, 20)).toEqual([1, null, 4, 5, 6, null, 20]);
    expect(visiblePages(16, 20)).toEqual([1, null, 15, 16, 17, null, 20]);
    expect(visiblePages(17, 20)).toEqual([1, null, 16, 17, 18, 19, 20]);
    for (let page = 1; page <= 20; page += 1) {
      expect(visiblePages(page, 20)).toHaveLength(7);
      expect(visiblePages(page, 20)).toContain(page);
    }
  });
});

describe('BarChart', () => {
  it('gives screen readers the numbers as a table', () => {
    const bars = [
      { label: '09:00', value: 7 },
      { label: '10:00', value: 0 },
    ];
    render(<BarChart caption="Alerts per hour" headings={['Hour', 'Alerts']} bars={bars} />);
    expect(screen.getByRole('table', { name: 'Alerts per hour' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: '09:00 7' })).toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('is announced and can be retried', async () => {
    const onRetry = vi.fn();
    render(<ErrorState title="Cases could not be loaded" message="Try later." onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Cases could not be loaded');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledOnce();
  });
});

describe('Toast', () => {
  function Trigger({ tone }: { tone: 'success' | 'danger' }) {
    const showToast = useToast();
    return <button onClick={() => showToast('Result', tone)}>Show</button>;
  }

  it.each([
    ['success', false],
    ['danger', true],
  ] as const)('a %s message is still shown after 10 seconds: %s', (tone, isShown) => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger tone={tone} />
      </ToastProvider>,
    );
    act(() => screen.getByText('Show').click());
    expect(screen.getByRole('status')).toHaveTextContent('Result');
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.queryByText('Result') !== null).toBe(isShown);
    vi.useRealTimers();
  });
});

describe('Toast with Undo', () => {
  function Trigger({ onUndo }: { onUndo: () => void }) {
    const showToast = useToast();
    return <button onClick={() => showToast('Closed', 'success', onUndo)}>Show</button>;
  }

  it('waits while it has the focus, then goes away', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger onUndo={vi.fn()} />
      </ToastProvider>,
    );
    act(() => screen.getByText('Show').click());
    act(() => vi.advanceTimersByTime(9_000));
    act(() => screen.getByRole('button', { name: /^Undo/ }).focus());
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText('Closed')).toBeInTheDocument();
    act(() => (document.activeElement as HTMLElement).blur());
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.queryByText('Closed')).toBeNull();
    vi.useRealTimers();
  });

  it('runs once, by key', async () => {
    const onUndo = vi.fn();
    render(
      <ToastProvider>
        <Trigger onUndo={onUndo} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByText('Show'));
    await userEvent.keyboard('uu');
    expect(onUndo).toHaveBeenCalledOnce();
  });
});

describe('useShortcuts', () => {
  function Screen({ onAssign }: { onAssign: () => void }) {
    useShortcuts({ a: onAssign });
    return <input aria-label="Search" />;
  }

  it('runs on its key, but not while typing, with Ctrl or when turned off', async () => {
    const onAssign = vi.fn();
    render(<Screen onAssign={onAssign} />);
    await userEvent.keyboard('a');
    expect(onAssign).toHaveBeenCalledTimes(1);
    await userEvent.keyboard('{Control>}a{/Control}');
    await userEvent.type(screen.getByRole('textbox'), 'a');
    act(() => (document.activeElement as HTMLElement).blur());
    act(() => setShortcutsEnabled(false));
    await userEvent.keyboard('a');
    expect(onAssign).toHaveBeenCalledTimes(1);
  });
});
