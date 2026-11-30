import type { TeeSize } from '../types/store';

export const SIZE_GUIDE: Record<
  TeeSize,
  { chest: string; length: string; shoulder: string }
> = {
  M: { chest: '44"', length: '28.5"', shoulder: '21.5"' },
  L: { chest: '46"', length: '29.5"', shoulder: '22.5"' },
  XL: { chest: '48"', length: '30.5"', shoulder: '23.5"' },
};
