import { PlaceholderScreen } from '@/features/placeholders/PlaceholderScreen';
import { screenCatalog } from '@/features/placeholders/screenCatalog';
import { useProfileStore } from '@/lib/profile/profileStore';

const HomeRoute = () => {
  const userName = useProfileStore((state) => state.firstName);
  return <PlaceholderScreen {...screenCatalog.home} userName={userName} />;
};

export default HomeRoute;
