import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

interface BrandLogoProps {
  variant?: 'stacked' | 'horizontal' | 'icon';
  width?: number;
  height?: number;
  style?: StyleProp<ImageStyle>;
}

export function BrandLogo({ variant = 'horizontal', width, height, style }: BrandLogoProps) {
  const source =
    variant === 'stacked'
      ? require('../../assets/logo/logo.png')
      : variant === 'icon'
      ? require('../../assets/logo/logo-icon.png')
      : require('../../assets/logo/logo-horizontal.png');

  const defaultW = variant === 'icon' ? 48 : variant === 'stacked' ? 160 : 170;
  const defaultH = variant === 'icon' ? 48 : variant === 'stacked' ? 110 : 48;

  return (
    <Image
      source={source}
      style={[{ width: width ?? defaultW, height: height ?? defaultH }, style]}
      resizeMode="contain"
    />
  );
}
