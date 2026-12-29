import { useEffect, useRef, type ComponentProps } from 'react';
import styles from './Checkbox.module.css';

export interface CheckboxProps extends Omit<ComponentProps<'input'>, 'type'> {
  label: string;
  /** Hides the label visually. Screen readers still announce it. */
  hideLabel?: boolean;
  /** Some, but not all, of the items this checkbox stands for are selected. */
  indeterminate?: boolean;
}

export function Checkbox({ label, hideLabel = false, indeterminate = false, ...props }: CheckboxProps) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (input.current) input.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={styles.label}>
      <input ref={input} type="checkbox" className={styles.input} {...props} />
      <span className={hideLabel ? 'visually-hidden' : undefined}>{label}</span>
    </label>
  );
}
