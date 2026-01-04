import { useState, useEffect, useCallback } from 'react';
import { wizProtocol, WizBulb } from '../services/wizProtocol';

export function useWizBulbs() {
  const [bulbs, setBulbs] = useState<WizBulb[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const discover = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // Discover bulbs on local network
      const discovered = await wizProtocol.discover('255.255.255.255');

      // Get current state for each bulb
      const bulbsWithState = await Promise.all(
        discovered.map(async (bulb) => {
          const state = await wizProtocol.getState(bulb.ip);
          return state || bulb;
        })
      );

      setBulbs(bulbsWithState);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to discover bulbs');
    } finally {
      setLoading(false);
    }
  }, []);

  const toggle = useCallback(async (ip: string) => {
    const bulb = bulbs.find((b) => b.ip === ip);
    if (!bulb) return;

    const newState = !bulb.state;

    // Optimistic update
    setBulbs((prev) =>
      prev.map((b) => (b.ip === ip ? { ...b, state: newState } : b))
    );

    const success = await wizProtocol.setState(ip, newState);

    if (!success) {
      // Revert on failure
      setBulbs((prev) =>
        prev.map((b) => (b.ip === ip ? { ...b, state: !newState } : b))
      );
    }
  }, [bulbs]);

  const toggleAll = useCallback(async (state: boolean) => {
    // Optimistic update
    setBulbs((prev) => prev.map((b) => ({ ...b, state })));

    // Send commands to all bulbs
    await Promise.all(bulbs.map((bulb) => wizProtocol.setState(bulb.ip, state)));
  }, [bulbs]);

  useEffect(() => {
    discover();
  }, [discover]);

  return {
    bulbs,
    loading,
    error,
    discover,
    toggle,
    toggleAll,
  };
}
