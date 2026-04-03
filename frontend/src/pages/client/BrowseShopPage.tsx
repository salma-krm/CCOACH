import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { marketplaceService } from '@/services/marketplace.service';
import { categoryService } from '@/services/category.service';
import { useCartStore } from '@/stores/cart.store';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
import { ProductCard } from '@/components/shared/ProductCard';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { CartDrawer } from '@/pages/client/CartDrawer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ShoppingCart, Package, SlidersHorizontal } from 'lucide-react';
import { toast } from 'sonner';
import type { ProductResponse } from '@/types';

export function BrowseShopPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const { addItem, totalItems } = useCartStore();

  const { data: products = [], isLoading, error, refetch } = useQuery({
    queryKey: ['marketplace', 'products'],
    queryFn: marketplaceService.browseProducts,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll,
  });

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: String(c.id), label: c.name })),
    [categories]
  );

  const stockOptions = [
    { value: 'in_stock', label: 'En stock' },
    { value: 'low_stock', label: 'Stock limité' },
    { value: 'out_of_stock', label: 'Rupture de stock' },
  ];

  const filtered = useMemo(() => {
    return products
      .filter((p) => p.active)
      .filter((p) => !search || p.name.toLowerCase().includes(search.toLowerCase()))
      .filter((p) => categoryFilter === 'all' || String(p.categoryId) === categoryFilter)
      .filter((p) => {
        if (stockFilter === 'all') return true;
        const qty = p.availableQuantity ?? 0;
        const threshold = p.lowStockThreshold ?? 5;
        if (stockFilter === 'in_stock') return qty > threshold;
        if (stockFilter === 'low_stock') return qty > 0 && qty <= threshold;
        if (stockFilter === 'out_of_stock') return qty <= 0;
        return true;
      })
      .filter((p) => {
        const min = minPrice ? parseFloat(minPrice) : 0;
        const max = maxPrice ? parseFloat(maxPrice) : Infinity;
        return p.price >= min && p.price <= max;
      });
  }, [products, search, categoryFilter, stockFilter, minPrice, maxPrice]);

  const handleAddToCart = (product: ProductResponse) => {
    if (product.availableQuantity !== undefined && product.availableQuantity <= 0) {
      toast.error('Ce produit est en rupture de stock');
      return;
    }
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    toast.success(`${product.name} ajouté au panier`);
  };

  const itemCount = totalItems();

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Boutique"
        description="Parcourez notre collection de produits"
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filtres
            </Button>
            <Button variant="outline" className="relative" onClick={() => setCartOpen(true)}>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Panier
              {itemCount > 0 && (
                <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs">
                  {itemCount}
                </Badge>
              )}
            </Button>
          </div>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher des produits..."
        filters={[
          {
            value: categoryFilter,
            onChange: setCategoryFilter,
            options: categoryOptions,
            placeholder: 'Catégorie',
          },
          {
            value: stockFilter,
            onChange: setStockFilter,
            options: stockOptions,
            placeholder: 'Disponibilité',
          },
        ]}
      />

      {showFilters && (
        <div className="flex items-end gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
          <div className="space-y-1.5">
            <Label className="text-xs">Prix min (DH)</Label>
            <Input
              type="number"
              min={0}
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-28 h-9"
            />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Prix max (DH)</Label>
            <Input
              type="number"
              min={0}
              placeholder="∞"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-28 h-9"
            />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setMinPrice('');
              setMaxPrice('');
              setStockFilter('all');
              setCategoryFilter('all');
            }}
          >
            Réinitialiser
          </Button>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Aucun produit trouvé"
          description="Essayez de modifier votre recherche ou filtre"
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}

      {itemCount > 0 && (
        <Button
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg lg:hidden"
          onClick={() => setCartOpen(true)}
        >
          <ShoppingCart className="h-6 w-6" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">
            {itemCount}
          </Badge>
        </Button>
      )}

      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
