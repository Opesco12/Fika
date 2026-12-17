import {
  EmptyState,
  ErrorState,
  Icon,
  OfflineBanner,
  Screen,
  Skeleton,
} from "@/components/ui";
import { useSendDraftStore } from "@/features/send";
import { useNetworkStatus } from "@/hooks";
import type { Recipient } from "@/lib/api";
import { border, color, radius, size, space, text } from "@/theme";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRecipientsQuery } from "../api";
import { AddRecipientCard, RecipientRow } from "../components";
import { filterRecipients } from "../format";

export const RecipientsScreen = () => {
  const router = useRouter();
  const { isOffline } = useNetworkStatus();
  const setRecipient = useSendDraftStore((state) => state.setRecipient);
  const recipients = useRecipientsQuery();
  const [search, setSearch] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const filtered = useMemo(
    () => (recipients.data ? filterRecipients(recipients.data, search) : []),
    [recipients.data, search],
  );

  const handleSelect = (recipient: Recipient) => {
    setRecipient(recipient);
    router.navigate("/send/amount");
  };

  const handleAddNew = () => {
    router.push("/send/add-recipient");
  };

  const renderList = () => {
    if (recipients.isError && !recipients.data) {
      return (
        <ErrorState
          title="We couldn’t load your recipients"
          description="Check your connection and try again."
          onRetry={() => void recipients.refetch()}
        />
      );
    }

    if (!recipients.data) {
      return (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SAVED RECIPIENTS</Text>
          <View style={styles.skeletons}>
            <Skeleton
              height={size.rowMinHeight}
              accessibilityLabel="Loading saved recipients"
            />
            <Skeleton
              height={size.rowMinHeight}
              accessibilityLabel="Loading saved recipients"
            />
            <Skeleton
              height={size.rowMinHeight}
              accessibilityLabel="Loading saved recipients"
            />
          </View>
        </View>
      );
    }

    if (recipients.data.length === 0) {
      return (
        <EmptyState
          title="No saved recipients yet"
          description="Add a bank account or mobile money number to start sending money."
          action={{ label: "Add a new recipient", onPress: handleAddNew }}
        />
      );
    }

    if (filtered.length === 0) {
      return (
        <EmptyState
          title="No matching recipients"
          description={`No one matched “${search.trim()}”. Check the spelling or add a new recipient.`}
          action={{ label: "Clear search", onPress: () => setSearch("") }}
        />
      );
    }

    return (
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>SAVED RECIPIENTS</Text>
        <View style={styles.list}>
          {filtered.map((recipient) => (
            <RecipientRow
              key={recipient.id}
              recipient={recipient}
              onPress={handleSelect}
            />
          ))}
        </View>
      </View>
    );
  };

  return (
    <Screen
      title="Send to"
      onBack={() => router.back()}
    >
      {isOffline ? <OfflineBanner /> : null}

      <View
        style={[styles.searchField, isSearchFocused && styles.searchFocused]}
      >
        <Icon
          name="search"
          size={size.icon.md}
          color={color.text.secondary}
        />
        <TextInput
          value={search}
          onChangeText={setSearch}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          placeholder="Search name or number"
          placeholderTextColor={color.text.secondary}
          accessibilityLabel="Search recipients"
          returnKeyType="search"
          autoCorrect={false}
          style={styles.searchInput}
        />
        {search.length > 0 ? (
          <Pressable
            onPress={() => setSearch("")}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.pressed,
            ]}
          >
            <Icon
              name="close"
              size={size.icon.sm}
              color={color.text.secondary}
            />
          </Pressable>
        ) : null}
      </View>

      <AddRecipientCard onPress={handleAddNew} />

      {renderList()}
    </Screen>
  );
};

const styles = StyleSheet.create({
  searchField: {
    minHeight: size.touchMin + space.xs,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    paddingLeft: space.md,
    paddingRight: space.xs,
    borderRadius: radius.default,
    borderWidth: border.focus,
    borderColor: color.surface.card,
    backgroundColor: color.surface.card,
  },
  searchFocused: {
    borderColor: color.border.strong,
  },
  searchInput: {
    ...text.body,
    flex: 1,
    minWidth: 0,
    color: color.text.primary,
    paddingVertical: space.sm,
  },
  clearButton: {
    width: size.touchMin,
    height: size.touchMin,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    gap: space.xs,
  },
  sectionLabel: {
    ...text.sectionLabel,
    color: color.text.secondary,
    marginTop: space.xs,
    marginBottom: space.xs,
  },
  list: {
    gap: space.xs,
  },
  skeletons: {
    gap: space.md,
  },
  pressed: {
    opacity: 0.72,
  },
});
