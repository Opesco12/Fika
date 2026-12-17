import * as Crypto from "expo-crypto";
import { createSendDraftStore } from "./sendDraftStoreCore";

export const useSendDraftStore = createSendDraftStore(() =>
  Crypto.randomUUID(),
);
