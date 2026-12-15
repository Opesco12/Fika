import { Redirect } from 'expo-router';

/**
 * The Send tab never shows a screen: its tab press is intercepted in `(tabs)/_layout.tsx` and pushes the send flow.
 * This route only catches a direct link to `/send` and forwards it.
 */
const SendTabRoute = () => <Redirect href="/send/amount" />;

export default SendTabRoute;
