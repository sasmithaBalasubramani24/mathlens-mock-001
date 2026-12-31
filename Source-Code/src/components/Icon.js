import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/theme';

export default function Icon({
  name,
  size = 22,
  color = colors.textPrimary,
  ...props
}) {
  return <Ionicons name={name} size={size} color={color} {...props} />;
}
