import { readDbValue, writeDbValue } from './db';

export type MockScenarios = {
  slowNetwork: boolean;
  failNextRequest: boolean;
  timeoutNextRequest: boolean;
  rateChangesMidQuote: boolean;
  accountLookupFails: boolean;
  payoutFails: boolean;
  /** First-time account: an empty Naira wallet and no transfers (Screen 27). */
  newAccount: boolean;
};

const scenarioKey = 'scenarios';
const defaultScenarios: MockScenarios = {
  slowNetwork: false,
  failNextRequest: false,
  timeoutNextRequest: false,
  rateChangesMidQuote: false,
  accountLookupFails: false,
  payoutFails: false,
  newAccount: false,
};

export const getMockScenarios = (): MockScenarios => ({ ...defaultScenarios, ...readDbValue<Partial<MockScenarios>>(scenarioKey) });

export const updateMockScenarios = (patch: Partial<MockScenarios>): MockScenarios => {
  const updated = { ...getMockScenarios(), ...patch };
  writeDbValue(scenarioKey, updated);
  return updated;
};

export const resetMockScenarios = (): void => writeDbValue(scenarioKey, defaultScenarios);

export const consumeScenario = (scenario: 'failNextRequest' | 'timeoutNextRequest'): boolean => {
  const scenarios = getMockScenarios();
  const wasEnabled = scenarios[scenario];
  if (wasEnabled) updateMockScenarios({ [scenario]: false });
  return wasEnabled;
};
