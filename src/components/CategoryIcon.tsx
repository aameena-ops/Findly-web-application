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

export function getCategoryIconComponent(category: string) {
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

interface CategoryIconProps {
  category: string;
  className?: string;
}

export function CategoryIcon({ category, className = 'w-4 h-4' }: CategoryIconProps) {
  const Icon = getCategoryIconComponent(category);
  return <Icon className={className} aria-hidden="true" />;
}
