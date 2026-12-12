import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { palette } from './theme';
/**
 * FocusGarden mark: a sprout in a sun ring. Also the refresh motif:
 * the sprout grows taller while a refresh runs. fill is 0 to 1.
 */
export function SproutMark({ size = 44, fill = 0 }: { size?: number; fill?: number }) {
  const level = Math.min(1, Math.max(0, fill));
  const stemTop = 34 - level * 14;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={19} fill={palette.marigoldSoft} stroke={palette.marigold} strokeWidth={2.5} />
        <Path d={'M24 38 C24 ' + (stemTop + 6) + ' 24 ' + (stemTop + 2) + ' 24 ' + stemTop} stroke={palette.forest} strokeWidth={3} strokeLinecap="round" fill="none" />
        <Path d={'M24 ' + (stemTop + 4) + ' C18 ' + stemTop + ' 15 ' + (stemTop - 4) + ' 15 ' + (stemTop - 6) + ' C20 ' + (stemTop - 6) + ' 24 ' + stemTop + ' 24 ' + (stemTop + 4) + ' Z'} fill={palette.forest} opacity={0.55 + level * 0.45} />
        <Path d={'M24 ' + (stemTop + 2) + ' C24 ' + (stemTop - 3) + ' 27 ' + (stemTop - 6) + ' 33 ' + (stemTop - 6) + ' C33 ' + stemTop + ' 29 ' + (stemTop + 3) + ' 24 ' + (stemTop + 2) + ' Z'} fill={palette.forestDeep} opacity={0.55 + level * 0.45} />
        <Circle cx={37} cy={12} r={2.4} fill={palette.marigold} />
      </Svg>
    </View>
  );
}
export const CareCircleMark = SproutMark;
export const MoonMark = SproutMark;
