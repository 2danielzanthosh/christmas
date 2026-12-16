/**
 * @christmas/shared
 *
 * Reusable types, constants, and utilities for the Christmas Arcade monorepo.
 *
 * This package is a workspace member intended to hold code shared between
 * apps/web and any future applications. Existing apps/web code continues to
 * use its own local @/ aliases; this package is available for future shared
 * code without introducing broken imports.
 */

export const PACKAGE_NAME = '@christmas/shared';
export const PACKAGE_VERSION = '0.1.0';

export interface ChristmasTheme {
  red: string;
  darkRed: string;
  green: string;
  darkGreen: string;
  gold: string;
  lightGold: string;
  white: string;
  snow: string;
  dark: string;
}

export const CHRISTMAS_THEME: ChristmasTheme = {
  red: '#DC2626',
  darkRed: '#991B1B',
  green: '#16A34A',
  darkGreen: '#14532D',
  gold: '#F59E0B',
  lightGold: '#FBBF24',
  white: '#FFFFFF',
  snow: '#F8FAFC',
  dark: '#1F2937',
};
