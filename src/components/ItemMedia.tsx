import { useState } from 'react';
import {
  Backpack,
  BookOpen,
  CreditCard,
  CupSoda,
  KeyRound,
  Laptop,
  Package,
  Shirt,
} from 'lucide-react';
import { isSafeImageUrl } from '../lib/imageUtils.ts';

interface ItemMediaProps {
  imageUrl?: string;
  title: string;
  category: string;
  className?: string;
}

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Electronics':
      return Laptop;
    case 'Bags & Backpacks':
      return Backpack;
    case 'Wallets & IDs':
      return CreditCard;
    case 'Keys & Access Cards':
      return KeyRound;
    case 'Water Bottles & Gear':
      return CupSoda;
    case 'Books & Notes':
      return BookOpen;
    case 'Apparel & Accessories':
      return Shirt;
    default:
      return Package;
  }
}

export function ItemMedia({ imageUrl, title, category, className = 'aspect-[4/3]' }: ItemMediaProps) {
  const [failed, setFailed] = useState(false);
  const Icon = getCategoryIcon(category);

  if (imageUrl && isSafeImageUrl(imageUrl) && !failed) {
    return (
      <div className={`relative overflow-hidden bg-linen-soft ${className}`}>
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-espresso/5"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-linen-soft flex flex-col items-center justify-center p-4 text-center border-b border-stone-light ${className}`}
    >
      <div className="w-11 h-11 rounded-xl bg-white border border-stone-light flex items-center justify-center text-espresso mb-2">
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-xs font-medium text-espresso-muted max-w-[180px] truncate">{category}</span>
    </div>
  );
}
