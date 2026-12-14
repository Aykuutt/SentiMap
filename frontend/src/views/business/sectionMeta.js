import { CircleAlert, CircleCheck, CircleMinus, Sparkles, TriangleAlert } from 'lucide-react';

export const sentimentVerdict = (label) => {
  if (label === 'positive') return { tone: 'positive', icon: CircleCheck, text: 'Ağırlıklı olumlu' };
  if (label === 'negative') return { tone: 'negative', icon: CircleAlert, text: 'Ağırlıklı olumsuz' };
  return { tone: 'caution', icon: CircleMinus, text: 'Karışık' };
};

// Öneri tipi -> öncelik etiketi (renk + ikon + metin birlikte)
export const PRIORITY = {
  danger: { tone: 'negative', icon: CircleAlert, label: 'Öncelikli' },
  warning: { tone: 'caution', icon: TriangleAlert, label: 'Önemli' },
  info: { tone: 'tint', icon: Sparkles, label: 'Fırsat' },
  success: { tone: 'positive', icon: CircleCheck, label: 'Güçlü yön' },
};

export const NAV_ITEMS = [
  { value: 'overview', label: 'Genel bakış' },
  { value: 'reviews', label: 'Yorumlar' },
  { value: 'feedback', label: 'QR geri bildirimi' },
  { value: 'competitors', label: 'Rakipler' },
  { value: 'actions', label: 'Yapılacaklar' },
];
