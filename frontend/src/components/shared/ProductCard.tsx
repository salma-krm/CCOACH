import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Package } from 'lucide-react';
import { StockIndicator } from '@/components/marketplace/StockIndicator';
import type { ProductResponse } from '@/types';

interface ProductCardProps {
  product: ProductResponse;
  onAddToCart: (product: ProductResponse) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const isOutOfStock = product.availableQuantity !== undefined && product.availableQuantity <= 0;

  return (
    <Card className="bg-card border-border hover:border-primary/30 transition-all overflow-hidden">
      <div className="relative aspect-square bg-muted flex items-center justify-center">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <Package className="h-16 w-16 text-muted-foreground/40" />
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-semibold text-sm bg-red-500 px-3 py-1 rounded-full">
              Rupture de stock
            </span>
          </div>
        )}
      </div>
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-semibold text-sm line-clamp-1">{product.name}</h3>
          {product.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
              {product.description}
            </p>
          )}
          {product.categoryName && (
            <p className="text-xs text-primary mt-1">{product.categoryName}</p>
          )}
        </div>
        {product.availableQuantity !== undefined && (
          <StockIndicator
            availableQuantity={product.availableQuantity}
            lowStockThreshold={product.lowStockThreshold}
          />
        )}
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold">{product.price.toFixed(2)} DH</span>
          <Button
            size="sm"
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
          >
            <ShoppingCart className="h-4 w-4 mr-1" />
            {isOutOfStock ? 'Indisponible' : 'Ajouter'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
