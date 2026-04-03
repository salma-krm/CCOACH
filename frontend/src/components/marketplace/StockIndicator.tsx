import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StockIndicatorProps {
  availableQuantity: number;
  lowStockThreshold?: number;
  showQuantity?: boolean;
  className?: string;
}

export function StockIndicator({
  availableQuantity,
  lowStockThreshold = 5,
  showQuantity = true,
  className,
}: StockIndicatorProps) {
  if (availableQuantity <= 0) {
    return (
      <div className={cn('flex items-center gap-1.5 text-red-500', className)}>
        <XCircle className="h-4 w-4" />
        <span className="text-xs font-medium">Rupture de stock</span>
      </div>
    );
  }

  if (availableQuantity <= lowStockThreshold) {
    return (
      <div className={cn('flex items-center gap-1.5 text-amber-500', className)}>
        <AlertTriangle className="h-4 w-4" />
        <span className="text-xs font-medium">
          {showQuantity ? `Plus que ${availableQuantity} en stock` : 'Stock limité'}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-1.5 text-green-500', className)}>
      <CheckCircle2 className="h-4 w-4" />
      <span className="text-xs font-medium">En stock</span>
    </div>
  );
}
