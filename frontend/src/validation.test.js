import { describe, expect, test } from 'vitest';
import { validateRegistration, requiredFields } from './validation';

describe('validateRegistration', () => {
  test('accepts a valid form', () => {
    expect(
      validateRegistration({ name: 'Ali', email: 'ali@example.com', password: 'Secret123', confirmPassword: 'Secret123' })
    ).toEqual({});
  });

  test('flags each invalid field', () => {
    const errors = validateRegistration({ name: ' ', email: 'ali', password: 'abc', confirmPassword: 'abd' });
    expect(Object.keys(errors).sort()).toEqual(['confirmPassword', 'email', 'name', 'password']);
  });
});

describe('requiredFields', () => {
  test('names every empty required field', () => {
    expect(requiredFields({ a: 'x', b: '' }, [['a', 'A'], ['b', 'B']])).toEqual({ b: 'B is required' });
  });
});
