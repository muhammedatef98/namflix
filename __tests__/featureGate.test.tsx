// The navigation gate decides, for every card and deep link, whether tapping
// plays the content or routes to the paywall. After ads were removed the rule
// is simply: premium OR free tier → open; otherwise → /premium. These lock in
// that behaviour and the lock-screen attribution the paywall relies on.
import TestRenderer, { act } from 'react-test-renderer';
import { useFeatureGate } from '@/hooks/useFeatureGate';

const mockPush = jest.fn();
let mockIsPremium = false;

jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/contexts/PremiumContext', () => ({ usePremium: () => ({ isPremium: mockIsPremium }) }));

type Gate = ReturnType<typeof useFeatureGate>;

// Render the hook in a throwaway component and hand its value back.
function renderGate(): Gate {
  let gate!: Gate;
  function Harness() {
    gate = useFeatureGate();
    return null;
  }
  act(() => {
    TestRenderer.create(<Harness />);
  });
  return gate;
}

beforeEach(() => {
  mockPush.mockClear();
  mockIsPremium = false;
});

describe('useFeatureGate — free user', () => {
  it('reports free routes as unlocked and premium ones as locked', () => {
    const gate = renderGate();
    expect(gate.isLocked('/breathe')).toBe(false);
    expect(gate.isLocked('/program')).toBe(true);
  });

  it('opens a free route directly', () => {
    const gate = renderGate();
    act(() => gate.open('/breathe'));
    expect(mockPush).toHaveBeenCalledWith('/breathe');
  });

  it('routes a locked route to the paywall with lock-screen attribution', () => {
    const gate = renderGate();
    act(() => gate.open('/program'));
    expect(mockPush).toHaveBeenCalledWith('/premium?source=lock_screen');
  });
});

describe('useFeatureGate — premium user', () => {
  it('treats every route as unlocked and opens it directly', () => {
    mockIsPremium = true;
    const gate = renderGate();
    expect(gate.isLocked('/program')).toBe(false);
    act(() => gate.open('/program'));
    expect(mockPush).toHaveBeenCalledWith('/program');
  });
});
