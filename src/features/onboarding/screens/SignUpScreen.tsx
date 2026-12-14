import { Button, FormTextField, Icon, Screen } from "@/components/ui";
import { color, radius, size, space, text } from "@/theme";
import { useRouter } from "expo-router";
import { Formik } from "formik";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useStartEmailVerification } from "../api";
import { CountryFlag } from "../components/CountryFlag";
import { CountryPickerSheet } from "../components/CountryPickerSheet";
import { getCountryOption, onboardingCountries } from "../countries";
import { signUpSchema, type SignUpValues } from "../schemas/signUpSchema";
import { preferences } from "@/lib/storage/preferences";
import { setOnboardingStep } from "@/lib/auth";

const initialValues: SignUpValues = {
  acceptedTerms: false,
  country: "NG",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
};

export const SignUpScreen = () => {
  const router = useRouter();
  const startEmailVerification = useStartEmailVerification();
  const [countryPickerVisible, setCountryPickerVisible] = useState(false);

  useEffect(() => {
    void setOnboardingStep("sign-up");
  }, []);

  const handleSubmit = async (values: SignUpValues) => {
    startEmailVerification.reset();
    const country = getCountryOption(values.country);
    const nationalNumber = values.phone.replace(/\D/g, "");

    try {
      const challenge = await startEmailVerification.mutateAsync({ email: values.email.trim().toLowerCase() });
      const displayPhone = `${country.dialCode} ${nationalNumber.replace(/(\d{3})(?=\d)/g, "$1 ")}`;
      preferences.set("pendingSignup", {
        firstName: values.firstName.trim().replace(/\s+/g, " "),
        lastName: values.lastName.trim().replace(/\s+/g, " "),
        email: values.email.trim().toLowerCase(),
        country: values.country,
        phone: `${country.dialCode}${nationalNumber}`,
        displayPhone,
      });
      await setOnboardingStep("verify-email");
      router.push({
        pathname: "/(onboarding)/verify-email",
        params: {
          email: values.email.trim().toLowerCase(),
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
          startEmailVerification.reset();
          setCountryPickerVisible(false);
        };

        return (
          <>
            <Screen
              onBack={handleBack}
              footer={
                <>
                  {startEmailVerification.isError ? (
                    <Text
                      accessibilityRole="alert"
                      style={[text.caption, styles.error]}
                    >
                      We couldn’t send a verification email. Check the address and try again.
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
                    label="Verify email"
                    onPress={() => submit()}
                    loading={isSubmitting || startEmailVerification.isPending}
                    accessibilityHint="We’ll verify your email, then text a code to your phone."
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
                    We’ll verify your email first, then confirm your phone number.
                  </Text>
                </View>

                <FormTextField
                  name="firstName"
                  label="First name"
                  textContentType="givenName"
                  autoComplete="given-name"
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                  placeholder="First name"
                />

                <FormTextField
                  name="lastName"
                  label="Last name"
                  textContentType="familyName"
                  autoComplete="family-name"
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="next"
                  placeholder="Last name"
                />

                <FormTextField
                  name="email"
                  label="Email address"
                  keyboardType="email-address"
                  textContentType="emailAddress"
                  autoComplete="email"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  placeholder="you@example.com"
                />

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
