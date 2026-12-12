import { useTheme } from '../context/ThemeContext';

export interface ChartTheme {
  isLight: boolean;
  gridColor: string;
  axisColor: string;
  tickColor: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
  tooltipMuted: string;
  primaryStroke: string;
  primaryFill: string;
  secondaryStroke: string;
  accentStroke: string;
  referenceStroke: string;
  warningStroke: string;
  dangerStroke: string;
  seriesPalette: string[];
}

export function useChartTheme(): ChartTheme {
  const { isLight } = useTheme();

  if (isLight) {
    return {
      isLight: true,
      gridColor: '#DCE5EB',
      axisColor: '#B8CAD7',
      tickColor: '#4E6275',
      tooltipBg: '#FFFFFF',
      tooltipBorder: '#D7E2EA',
      tooltipText: '#193044',
      tooltipMuted: '#627487',
      primaryStroke: '#174A68',
      primaryFill: '#287CA5',
      secondaryStroke: '#287CA5',
      accentStroke: '#16A6A0',
      referenceStroke: '#0D9488',
      warningStroke: '#D97706',
      dangerStroke: '#DC2626',
      seriesPalette: ['#174A68', '#16A6A0', '#287CA5', '#D97706', '#7C3AED', '#DC2626'],
    };
  }

  return {
    isLight: false,
    gridColor: '#2B4157',
    axisColor: '#3B5773',
    tickColor: '#B4C2D0',
    tooltipBg: '#192A3A',
    tooltipBorder: '#3B5773',
    tooltipText: '#F1F5F9',
    tooltipMuted: '#B4C2D0',
    primaryStroke: '#62B8E4',
    primaryFill: '#4BA3D0',
    secondaryStroke: '#93C5FD',
    accentStroke: '#2DD4BF',
    referenceStroke: '#34D399',
    warningStroke: '#FBBF24',
    dangerStroke: '#F87171',
    seriesPalette: ['#62B8E4', '#2DD4BF', '#FBBF24', '#A78BFA', '#34D399', '#F87171'],
  };
}
