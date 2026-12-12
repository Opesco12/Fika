import { Button, FormTextField, Icon, Screen } from "@/components/ui";
import { color, radius, size, space, text } from "@/theme";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useStartSignUp } from "../api";
import { CountryFlag } from "../components/CountryFlag";
import { CountryPickerSheet } from "../components/CountryPickerSheet";
import { getCountryOption, onboardingCountries } from "../countries";
import { signUpSchema, type SignUpValues } from "../schemas/signUpSchema";
import { preferences } from "@/lib/storage/preferences";
import { setOnboardingStep } from "@/lib/auth";

const initialValues: SignUpValues = {
  acceptedTerms: false,
  country: "NG",
  phone: "",
};

export const SignUpScreen = () => {
  const router = useRouter();
  const startSignUp = useStartSignUp();
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);

  useEffect(() => {
    void setOnboardingStep("sign-up");
  }, []);

  const handleSubmit = async (values: SignUpValues) => {
    startSignUp.reset();
    const country = getCountryOption(values.country);
    const nationalNumber = values.phone.replace(/\D/g, "");

    try {
      const challenge = await startSignUp.mutateAsync({
        country: values.country,
        phone: `${country.dialCode}${nationalNumber}`,
      });
      const displayPhone = `${country.dialCode} ${nationalNumber.replace(/(\d{3})(?=\d)/g, "$1 ")}`;
      preferences.set("pendingSignup", {
        country: values.country,
        phone: `${country.dialCode}${nationalNumber}`,
        displayPhone,
      });
      await setOnboardingStep("verify");
      router.push({
        pathname: "/(onboarding)/verify",
        params: {
          phone: displayPhone,
          expiresAt: String(challenge.expiresAt),
          resendAvailableAt: String(challenge.resendAvailableAt),
        },
      });
    } catch {
      // The mutation error is shown inline below.
    }
  };

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(onboarding)/welcome");
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={signUpSchema}
      onSubmit={handleSubmit}
    >
      {({
        handleSubmit: submit,
        isSubmitting,
        setFieldValue,
        setFieldTouched,
        values,
        errors,
        submitCount,
      }) => {
        const selectedCountry = getCountryOption(values.country);

        const handleCountrySelect = (
          country: (typeof onboardingCountries)[number],
        ) => {
          void setFieldValue("country", country.code);
          void setFieldValue("phone", "");
          void setFieldTouched("phone", false);
          startSignUp.reset();
          setCountryPickerVisible(false);
        };

        return (
          <>
            <Screen
              onBack={handleBack}
              footer={
                <>
                  {startSignUp.isError ? (
                    <Text
                      accessibilityRole="alert"
                      style={[text.caption, styles.error]}
                    >
                      We couldn’t send a code. Check the number and try again.
                    </Text>
                  ) : null}
                  <Pressable
                    onPress={() => {
                      void setFieldValue(
                        "acceptedTerms",
                        !values.acceptedTerms,
                      );
                      void setFieldTouched("acceptedTerms", true);
                    }}
                    accessibilityRole="checkbox"
                    accessibilityLabel="I agree to Fika’s Terms and Privacy Policy"
                    accessibilityState={{ checked: values.acceptedTerms }}
                    style={({ pressed }) => [
                      styles.legalRow,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.checkbox,
                        values.acceptedTerms && styles.checkboxChecked,
                      ]}
                    >
                      {values.acceptedTerms ? (
                        <Icon
                          name="success"
                          size={size.icon.sm}
                          color={color.button.primaryFg}
                          variant="Bold"
                        />
                      ) : null}
                    </View>
                    <Text style={[text.caption, styles.legal]}>
                      By continuing, you agree to Fika’s Terms and Privacy
                      Policy.
                    </Text>
                  </Pressable>
                  {submitCount > 0 && errors.acceptedTerms ? (
                    <Text
                      accessibilityRole="alert"
                      style={[text.caption, styles.error]}
                    >
                      {errors.acceptedTerms}
                    </Text>
                  ) : null}
                  <Button
                    label="Send code"
                    onPress={() => submit()}
                    loading={isSubmitting || startSignUp.isPending}
                    accessibilityHint="We’ll text a verification code to this number."
                  />
                </>
              }
            >
              <View style={styles.content}>
                <View style={styles.intro}>
                  <Text
                    accessibilityRole="header"
                    style={[text.title, styles.title]}
                  >
                    Create your account
                  </Text>
                  <Text style={[text.body, styles.description]}>
                    We’ll text you a code to confirm your number.
                  </Text>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[text.label, styles.fieldLabel]}>Country</Text>
                  <Pressable
                    onPress={() => setCountryPickerVisible(true)}
                    accessibilityRole="button"
                    accessibilityLabel={`Country, ${selectedCountry.name}`}
                    accessibilityHint="Opens the country picker."
                    style={({ pressed }) => [
                      styles.countryButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.countryInfo}>
                      <CountryFlag
                        country={selectedCountry.code}
                        sizePx={size.iconButton - space.md}
                      />
                      <Text style={[text.body, styles.countryName]}>
                        {selectedCountry.name}
                      </Text>
                    </View>
                    <Icon
                      name="chevronDown"
                      color={color.text.secondary}
                    />
                  </Pressable>
                </View>

                <FormTextField
                  name="phone"
                  label="Phone number"
                  leadingAccessory={
                    <Text style={[text.body, styles.dialCode]}>
                      {selectedCountry.dialCode}
                    </Text>
                  }
                  keyboardType="phone-pad"
                  textContentType="telephoneNumber"
                  autoComplete="tel-national"
                  returnKeyType="done"
                  placeholder={selectedCountry.phoneExample}
                  accessibilityHint={`Enter ${selectedCountry.name} mobile number without the country code.`}
                />

                <Text style={[text.caption, styles.helper]}>
                  You can send from Nigeria to Ghana, Kenya and South Africa.
                  More countries are on the way.
                </Text>
              </View>
            </Screen>
            <CountryPickerSheet
              visible={countryPickerVisible}
              selectedCountry={values.country}
              countries={onboardingCountries}
              onSelect={handleCountrySelect}
              onClose={() => setCountryPickerVisible(false)}
            />
          </>
        );
      }}
    </Formik>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1, gap: space.xxl },
  intro: { gap: space.xs },
  title: { color: color.text.primary },
  description: { color: color.text.secondary },
  fieldGroup: { gap: space.xs },
  fieldLabel: { color: color.text.secondary },
  countryButton: {
    minHeight: size.input,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: color.border.default,
    borderRadius: radius.default,
    backgroundColor: color.surface.card,
    paddingHorizontal: space.md,
  },
  countryInfo: { flexDirection: "row", alignItems: "center", gap: space.md },
  countryName: { color: color.text.primary },
  dialCode: { color: color.text.primary },
  helper: { color: color.text.secondary },
  legalRow: {
    minHeight: size.touchMin,
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
  },
  checkbox: {
    width: size.iconButton / 2,
    height: size.iconButton / 2,
    borderRadius: radius.default,
    borderWidth: 1,
    borderColor: color.border.pending,
    backgroundColor: color.surface.card,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    borderColor: color.button.primaryBg,
    backgroundColor: color.button.primaryBg,
  },
  legal: { color: color.text.secondary, flex: 1 },
  error: { color: color.text.danger },
  pressed: { opacity: 0.76 },
});
