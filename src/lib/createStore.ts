import { useSyncExternalStore } from 'react';

/**
 * 아주 작은 전역 상태 저장소
 * 사용: const counter = createStore({ count: 0 });
 *       counter.set((s) => ({ ...s, count: s.count + 1 }));
 *       const count = counter.useSelector((s) => s.count);
 * selector 안에서 새 객체를 만들지 말고 저장된 값을 그대로 꺼낸다 (매번 다시 그려짐)
 */
export function createStore<T>(initial: T) {
  let state = initial;
  const listeners = new Set<() => void>();

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    get: () => state,
    set(update: (prev: T) => T) {
      state = update(state);
      listeners.forEach((listener) => listener());
    },
    useSelector<S>(selector: (state: T) => S) {
      return useSyncExternalStore(
        subscribe,
        () => selector(state),
        () => selector(state),
      );
    },
  };
}
