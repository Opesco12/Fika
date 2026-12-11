import { StyleSheet, View } from 'react-native';
import Svg, { Path, Polygon, Rect } from 'react-native-svg';
import type { OnboardingCountry } from '@/lib/api/types';
import { border, color, palette, radius, size } from '@/theme';

export type CountryFlagProps = {
  country: OnboardingCountry;
  sizePx?: number;
};

export const CountryFlag = ({ country, sizePx = size.avatar }: CountryFlagProps) => (
  <View accessible={false} style={[styles.flag, { width: sizePx, height: sizePx }]}>
    <Svg width="100%" height="100%" viewBox="0 0 48 48">
      {country === 'NG' ? (
        <>
          <Rect width="16" height="48" fill={color.flag.nigeriaGreen} />
          <Rect x="16" width="16" height="48" fill={palette.white} />
          <Rect x="32" width="16" height="48" fill={color.flag.nigeriaGreen} />
        </>
      ) : null}
      {country === 'GH' ? (
        <>
          <Rect width="48" height="16" fill={color.flag.ghanaRed} />
          <Rect y="16" width="48" height="16" fill={color.flag.ghanaYellow} />
          <Rect y="32" width="48" height="16" fill={color.flag.ghanaGreen} />
          <Polygon points="24,18 25.8,22.5 30.5,22.8 26.9,25.8 28.1,30.4 24,27.8 19.9,30.4 21.1,25.8 17.5,22.8 22.2,22.5" fill={palette.night} />
        </>
      ) : null}
      {country === 'KE' ? (
        <>
          <Rect width="48" height="12" fill={palette.night} />
          <Rect y="12" width="48" height="4" fill={palette.white} />
          <Rect y="16" width="48" height="16" fill={color.flag.kenyaRed} />
          <Rect y="32" width="48" height="4" fill={palette.white} />
          <Rect y="36" width="48" height="12" fill={color.flag.kenyaGreen} />
          <Path d="M24 13 C17 18 17 30 24 35 C31 30 31 18 24 13Z" fill={palette.white} />
          <Path d="M24 15 C20 19 20 29 24 33 C28 29 28 19 24 15Z" fill={color.flag.kenyaRed} />
          <Path d="M24 15 L24 33 M21 19 L27 29 M27 19 L21 29" stroke={palette.white} strokeWidth="1.3" strokeLinecap="round" />
        </>
      ) : null}
      {country === 'ZA' ? (
        <>
          <Rect width="48" height="16" fill={color.flag.southAfricaRed} />
          <Rect y="16" width="48" height="16" fill={palette.white} />
          <Rect y="32" width="48" height="16" fill={color.flag.southAfricaBlue} />
          <Polygon points="0,5 19,21 48,21 48,27 19,27 0,43" fill={color.flag.southAfricaGreen} />
          <Polygon points="0,0 22,21 48,21 48,27 22,27 0,48 0,36 13,24 0,12" fill={color.flag.southAfricaGold} />
          <Polygon points="0,4 18,21 48,21 48,27 18,27 0,44 0,32 9,24 0,16" fill={color.flag.southAfricaGreen} />
          <Polygon points="0,9 14,22 0,22" fill={palette.night} />
        </>
      ) : null}
    </Svg>
  </View>
);

const styles = StyleSheet.create({
  flag: {
    borderRadius: radius.full,
    borderWidth: border.hairline,
    borderColor: color.border.default,
    overflow: 'hidden',
  },
});
