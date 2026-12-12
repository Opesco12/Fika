import { Redirect } from 'expo-router';
import { useSessionStore } from '@/lib/auth';
import { preferences } from '@/lib/storage/preferences';

const onboardingRoutes = {
  welcome: '/(onboarding)/welcome',
  'sign-up': '/(onboarding)/sign-up',
  verify: '/(onboarding)/verify',
  'create-pin': '/(onboarding)/create-pin',
  biometrics: '/(onboarding)/biometrics',
  complete: '/(tabs)/home',
} as const;

const IndexRoute = () => {
  const status = useSessionStore((state) => state.status);
  const onboardingStep = useSessionStore((state) => state.onboardingStep);

  if (status === 'loading') return null;
  if (status === 'locked') return <Redirect href="/unlock" />;
  if (status === 'unlocked' && onboardingStep === 'complete') return <Redirect href="/(tabs)/home" />;

  if (onboardingStep === 'verify' && preferences.get('pendingSignup')) {
    const signup = preferences.get('pendingSignup');
    if (signup) {
      return <Redirect href={{ pathname: '/(onboarding)/verify', params: { phone: signup.displayPhone, resume: '1' } }} />;
    }
  }

  if (onboardingStep === 'verify') return <Redirect href="/(onboarding)/sign-up" />;

  return <Redirect href={onboardingRoutes[onboardingStep === 'complete' ? 'welcome' : onboardingStep]} />;
};

export default IndexRoute;
