import { ErrorState, OfflineBanner, Screen } from "@/components/ui";
import { useSendDraftStore } from "@/features/send";
import { useRecentTransfersQuery } from "@/features/transfers";
import { useRatesQuery, useWalletsQuery } from "@/features/wallet";
import { useNetworkStatus, useNow } from "@/hooks";
import type { Transfer } from "@/lib/api";
import { usePreferencesStore } from "@/lib/preferences";
import { useProfileStore } from "@/lib/profile/profileStore";
import { getFirstName, getInitials, greetingFor } from "@/lib/utils";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  BalanceCard,
  HomeHeader,
  HomeSkeleton,
  NoTransfersCard,
  QuickActions,
  RatesCard,
  RecentTransfers,
  type QuickAction,
} from "../components";
import { getHomeMode, splitHomeWallets } from "../homeMode";

export const HomeScreen = () => {
  const router = useRouter();
  const now = useNow();
  const { isOffline } = useNetworkStatus();
  const firstName = useProfileStore((state) => state.firstName);
  const lastName = useProfileStore((state) => state.lastName);
  const hideBalances = usePreferencesStore((state) => state.hideBalances);
  const toggleHideBalances = usePreferencesStore(
    (state) => state.toggleHideBalances,
  );
  const wallets = useWalletsQuery();
  const rates = useRatesQuery("NGN");
  const transfers = useRecentTransfersQuery();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const displayName = getFirstName(firstName);
  const initials = getInitials([firstName, lastName].filter(Boolean).join(" "));
  // Wait for both so the first-time layout never flashes in after the regular one (or the reverse).
  const transfersSettled = transfers.data !== undefined || transfers.isError;
  const mode =
    wallets.data && transfers.data
      ? getHomeMode(wallets.data, transfers.data)
      : "regular";
  const isFirstTime = mode === "firstTime";

  const goToAddMoney = () => router.push("/wallet/add");
  const openTransfer = (transfer: Transfer) =>
    router.push({ pathname: "/transfers/[id]", params: { id: transfer.id } });
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.allSettled([
      wallets.refetch(),
      rates.refetch(),
      transfers.refetch(),
    ]);
    setIsRefreshing(false);
  };

  const quickActions: QuickAction[] = [
    {
      key: "send",
      label: "Send",
      icon: "sendMoney",
      primary: true,
      onPress: () => {
        useSendDraftStore.getState().startFlow();
        router.push("/send/amount");
      },
      disabled: isOffline,
      accessibilityHint: isOffline
        ? "Sending is paused until you reconnect"
        : undefined,
    },
    { key: "add", label: "Add money", icon: "addMoney", onPress: goToAddMoney },
    {
      key: "convert",
      label: "Convert",
      icon: "convertMoney",
      onPress: () => router.push("/wallet/convert"),
    },
    {
      key: "request",
      label: "Request",
      icon: "requestMoney",
      onPress: () => router.push("/wallet/request"),
    },
  ];

  const renderBody = () => {
    if (wallets.isError && !wallets.data) {
      return (
        <ErrorState
          title="We couldn’t load your wallets"
          description="Check your connection and try again. Your money is safe."
          onRetry={() => void wallets.refetch()}
        />
      );
    }
    if (!wallets.data || !transfersSettled) return <HomeSkeleton />;

    const { naira, others } = splitHomeWallets(wallets.data);
    if (isFirstTime) {
      return (
        <>
          <BalanceCard
            naira={naira}
            others={others}
            hidden={false}
          />
          <NoTransfersCard onAddMoney={goToAddMoney} />
        </>
      );
    }

    return (
      <>
        <BalanceCard
          naira={naira}
          others={others}
          hidden={hideBalances}
          onToggleHidden={toggleHideBalances}
        />
        <QuickActions actions={quickActions} />
        <RatesCard
          rates={rates.data}
          updatedAt={rates.dataUpdatedAt}
          now={now}
          isLoading={rates.isPending}
          isError={rates.isError}
          onRetry={() => void rates.refetch()}
        />
        <RecentTransfers
          transfers={transfers.data}
          now={now}
          isLoading={transfers.isPending}
          isError={transfers.isError}
          onRetry={() => void transfers.refetch()}
          onSeeAll={() => router.navigate("/activity")}
          onOpenTransfer={openTransfer}
          empty={<NoTransfersCard onAddMoney={goToAddMoney} />}
        />
      </>
    );
  };

  return (
    <Screen
      refreshing={isRefreshing}
      onRefresh={() => void handleRefresh()}
    >
      {isOffline ? <OfflineBanner /> : null}
      <HomeHeader
        greeting={isFirstTime ? "Welcome to Fika" : greetingFor(now)}
        firstName={displayName}
        initials={initials}
        onNotifications={
          isFirstTime ? undefined : () => router.push("/notifications")
        }
      />
      {renderBody()}
    </Screen>
  );
};
