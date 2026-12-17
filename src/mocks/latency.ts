import { getMockScenarios } from './scenarios';

export const waitForMockLatency = async (): Promise<void> => {
  const { slowNetwork } = getMockScenarios();
  const minimum = slowNetwork ? 1800 : 300;
  const maximum = slowNetwork ? 3200 : 1200;
  const delay = minimum + Math.floor(Math.random() * (maximum - minimum + 1));
  await new Promise<void>((resolve) => setTimeout(resolve, delay));
};

export const waitForMockTimeout = async (): Promise<void> => {
  await new Promise<void>((resolve) => setTimeout(resolve, 5000));
};
