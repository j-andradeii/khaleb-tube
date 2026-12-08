/**
 * Input Formatters
 *
 * Value transforms for `FormInput`'s `format` prop. A new format is a new entry here, not a new prop
 * (open/closed). Return null to reject the keystroke.
 */

export type InputFormatter = (value: string) => string | null;

export const INPUT_FORMATTERS = {
  /** Digits only; any other character rejects the change. */
  integer: (value) => (value === '' || /^\d+$/.test(value) ? value : null),
  /** Digits, spaces, `+` and `-`; other characters are stripped. */
  phone: (value) => value.replace(/[^0-9 +-]/g, ''),
} satisfies Record<string, InputFormatter>;

export type InputFormat = keyof typeof INPUT_FORMATTERS;
