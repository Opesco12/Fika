import { Icon, IconButton, Sheet } from "@/components/ui";
import { border, color, radius, size, space, text } from "@/theme";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { CountryOption } from "../countries";
import { CountryFlag } from "./CountryFlag";

export type CountryPickerSheetProps = {
  visible: boolean;
  selectedCountry: CountryOption["code"];
  countries: readonly CountryOption[];
  onSelect: (country: CountryOption) => void;
  onClose: () => void;
  title?: string;
};

export const CountryPickerSheet = ({
  visible,
  selectedCountry,
  countries,
  onSelect,
  onClose,
  title = "Choose your country",
}: CountryPickerSheetProps) => {
  const [search, setSearch] = useState("");
  const filteredCountries = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return countries;
    return countries.filter((country) =>
      `${country.name} ${country.code} ${country.dialCode}`
        .toLocaleLowerCase()
        .includes(query),
    );
  }, [countries, search]);

  const handleClose = () => {
    setSearch("");
    onClose();
  };

  const handleSelect = (country: CountryOption) => {
    setSearch("");
    onSelect(country);
  };

  return (
    <Sheet
      visible={visible}
      onClose={handleClose}
    >
      <View style={styles.header}>
        <Text
          accessibilityRole="header"
          style={[text.headerTitle, styles.title]}
        >
          {title}
        </Text>
        <IconButton
          icon="close"
          accessibilityLabel="Close country picker"
          onPress={handleClose}
        />
      </View>

      <View style={styles.searchField}>
        <Icon
          name="search"
          color={color.text.secondary}
        />
        <BottomSheetTextInput
          accessibilityLabel="Search countries"
          placeholder="Search countries"
          placeholderTextColor={color.text.secondary}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
          returnKeyType="search"
          style={[text.body, styles.searchInput]}
        />
      </View>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Available countries"
        style={styles.list}
      >
        {filteredCountries.length > 0 ? (
          filteredCountries.map((country, index) => {
            const selected = country.code === selectedCountry;
            return (
              <Pressable
                key={country.code}
                onPress={() => handleSelect(country)}
                accessibilityRole="radio"
                accessibilityLabel={`${country.name}, ${country.dialCode}`}
                accessibilityState={{ selected }}
                style={({ pressed }) => [
                  styles.countryRow,
                  pressed && styles.pressed,
                  index > 0 && styles.divided,
                ]}
              >
                <CountryFlag country={country.code} />
                <View style={styles.countryCopy}>
                  <Text style={[text.rowTitle, styles.countryName]}>
                    {country.name}
                  </Text>
                  <Text style={[text.caption, styles.subtitle]}>
                    {country.subtitle}
                  </Text>
                </View>
                <Text style={[text.label, styles.dialCode]}>
                  {country.dialCode}
                </Text>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected ? (
                    <Icon
                      name="success"
                      size={size.icon.sm}
                      color={color.text.onDark}
                      variant="Bold"
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })
        ) : (
          <Text style={[text.body, styles.empty]}>No countries found.</Text>
        )}
      </View>
      <Text style={[text.caption, styles.note]}>
        More African countries are coming soon.
      </Text>
    </Sheet>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space.md,
  },
  title: { color: color.text.primary, flex: 1 },
  searchField: {
    minHeight: size.input,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    borderWidth: border.hairline,
    borderColor: color.border.default,
    borderRadius: radius.default,
    backgroundColor: color.bg.app,
    paddingHorizontal: space.md,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    color: color.text.primary,
    paddingVertical: space.sm,
  },
  list: { flexShrink: 1 },
  countryRow: {
    minHeight: size.rowMinHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: space.md,
    paddingVertical: space.sm,
  },
  divided: {
    borderTopWidth: border.hairline,
    borderTopColor: color.border.divider,
  },
  countryCopy: { flex: 1, minWidth: 0, gap: space.xxs },
  countryName: { color: color.text.primary },
  subtitle: { color: color.text.secondary },
  dialCode: { color: color.text.primary },
  radio: {
    width: size.iconButton / 2,
    height: size.iconButton / 2,
    borderRadius: radius.full,
    borderWidth: border.focus,
    borderColor: color.border.pending,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: {
    backgroundColor: color.button.primaryBg,
    borderColor: color.button.primaryBg,
  },
  note: { color: color.text.secondary, paddingTop: space.xs },
  empty: { color: color.text.secondary, paddingVertical: space.lg },
  pressed: { opacity: 0.72 },
});
