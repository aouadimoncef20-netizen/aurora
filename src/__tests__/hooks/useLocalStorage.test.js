import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('returns initial value when key not in storage', () => {
    const { result } = renderHook(() => useLocalStorage('test_key', 'default'));
    expect(result.current[0]).toBe('default');
  });

  test('stores and retrieves values', () => {
    const { result } = renderHook(() => useLocalStorage('test_key', []));
    act(() => { result.current[1](['item1']); });
    expect(result.current[0]).toEqual(['item1']);
  });

  test('persists to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('persist_test', 'value'));
    act(() => { result.current[1]('new_value'); });
    expect(localStorage.getItem('persist_test')).toBe('"new_value"');
  });
});
