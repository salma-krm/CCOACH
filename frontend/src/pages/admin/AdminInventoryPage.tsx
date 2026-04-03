import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminMarketplaceService } from '@/services/admin-marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Package, Pencil, AlertTriangle, History, ArrowUp, ArrowDown } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { MOVEMENT_TYPE_LABELS } from '@/lib/constants';
import type { InventoryResponse, InventoryMovementResponse } from '@/types/marketplace';

export function AdminInventoryPage() {
  const qc = useQueryClient();
  const [showLowStockOnly, setShowLowStockOnly] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryResponse | null>(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [editThreshold, setEditThreshold] = useState('');

  const [movementDialogOpen, setMovementDialogOpen] = useState(false);
  const [movementProductId, setMovementProductId] = useState<number | null>(null);
  const [movementProductName, setMovementProductName] = useState('');

  const { data: inventory = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'marketplace', 'inventory'],
    queryFn: adminMarketplaceService.getInventory,
  });

  const { data: movements = [], isLoading: movementsLoading } = useQuery({
    queryKey: ['admin', 'marketplace', 'inventory', movementProductId, 'movements'],
    queryFn: () => adminMarketplaceService.getInventoryMovements(movementProductId!),
    enabled: !!movementProductId && movementDialogOpen,
  });

  const updateMutation = useMutation({
    mutationFn: ({ productId, quantity, threshold }: { productId: number; quantity: number; threshold?: number }) =>
      adminMarketplaceService.updateInventory(productId, {
        quantity,
        lowStockThreshold: threshold,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'inventory'] });
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'stats'] });
      toast.success('Stock mis à jour avec succès');
      setEditDialogOpen(false);
      setEditingItem(null);
    },
    onError: () => toast.error('Échec de la mise à jour du stock'),
  });

  const openEditDialog = (item: InventoryResponse) => {
    setEditingItem(item);
    setEditQuantity(String(item.quantity));
    setEditThreshold(String(item.lowStockThreshold));
    setEditDialogOpen(true);
  };

  const openMovementDialog = (item: InventoryResponse) => {
    setMovementProductId(item.productId);
    setMovementProductName(item.productName);
    setMovementDialogOpen(true);
  };

  const handleUpdate = () => {
    if (!editingItem) return;
    const quantity = parseInt(editQuantity, 10);
    const threshold = parseInt(editThreshold, 10);
    if (isNaN(quantity) || quantity < 0) {
      toast.error('Veuillez entrer une quantité valide');
      return;
    }
    updateMutation.mutate({
      productId: editingItem.productId,
      quantity,
      threshold: isNaN(threshold) ? undefined : threshold,
    });
  };

  const displayedInventory = showLowStockOnly
    ? inventory.filter((item) => item.lowStock)
    : inventory;

  if (isLoading)
    return (
      <>
        <PageHeader title="Gestion des stocks" />
        <TableSkeleton />
      </>
    );

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Gestion des stocks" description={`${inventory.length} produits`} />

      <div className="flex items-center gap-3 mb-6">
        <Button
          variant={showLowStockOnly ? 'default' : 'outline'}
          size="sm"
          onClick={() => setShowLowStockOnly(!showLowStockOnly)}
        >
          <AlertTriangle className="h-4 w-4 mr-2" />
          {showLowStockOnly ? 'Stock faible affiché' : 'Afficher stock faible uniquement'}
        </Button>
      </div>

      {displayedInventory.length === 0 ? (
        <EmptyState
          icon={Package}
          title={showLowStockOnly ? 'Aucun article en stock faible' : 'Aucun article en stock'}
          description={
            showLowStockOnly
              ? 'Tous les produits ont des niveaux de stock suffisants.'
              : 'Les articles en stock apparaîtront ici.'
          }
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produit</TableHead>
                <TableHead className="text-right">Quantité</TableHead>
                <TableHead className="text-right">Réservé</TableHead>
                <TableHead className="text-right">Disponible</TableHead>
                <TableHead className="text-right">Seuil</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayedInventory.map((item) => {
                const isOutOfStock = item.availableQuantity <= 0;
                return (
                  <TableRow
                    key={item.id}
                    className={cn(isOutOfStock && 'bg-red-500/5')}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {item.productImageUrl ? (
                            <img src={item.productImageUrl} alt={item.productName} className="h-full w-full object-cover" />
                          ) : (
                            <Package className="h-4 w-4 text-muted-foreground/40" />
                          )}
                        </div>
                        <span className="font-medium">{item.productName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{item.quantity}</TableCell>
                    <TableCell className="text-right">
                      {item.reservedQuantity > 0 ? (
                        <span className="text-amber-500">{item.reservedQuantity}</span>
                      ) : (
                        item.reservedQuantity
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className={cn(isOutOfStock && 'text-red-500 font-semibold')}>
                        {item.availableQuantity}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">{item.lowStockThreshold}</TableCell>
                    <TableCell>
                      {isOutOfStock ? (
                        <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20">
                          Rupture
                        </Badge>
                      ) : item.lowStock ? (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                          Stock faible
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                          En stock
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(item)}>
                          <Pencil className="h-3 w-3 mr-1" /> Modifier
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openMovementDialog(item)}>
                          <History className="h-3 w-3 mr-1" /> Historique
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {/* Edit Stock Dialog */}
          <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Modifier le stock - {editingItem?.productName}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <Label>Quantité</Label>
                  <Input
                    className="mt-1.5"
                    type="number"
                    min={0}
                    value={editQuantity}
                    onChange={(e) => setEditQuantity(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Seuil de stock faible</Label>
                  <Input
                    className="mt-1.5"
                    type="number"
                    min={0}
                    value={editThreshold}
                    onChange={(e) => setEditThreshold(e.target.value)}
                  />
                </div>
                <Button className="w-full" disabled={updateMutation.isPending} onClick={handleUpdate}>
                  {updateMutation.isPending ? 'Mise à jour...' : 'Mettre à jour le stock'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Movement History Dialog */}
          <Dialog open={movementDialogOpen} onOpenChange={(open) => {
            setMovementDialogOpen(open);
            if (!open) setMovementProductId(null);
          }}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  Historique des mouvements - {movementProductName}
                </DialogTitle>
              </DialogHeader>
              <div className="pt-4 max-h-[60vh] overflow-y-auto">
                {movementsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : movements.length === 0 ? (
                  <EmptyState
                    icon={History}
                    title="Aucun mouvement"
                    description="Aucun mouvement de stock enregistré pour ce produit."
                  />
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead className="text-right">Quantité</TableHead>
                        <TableHead className="text-right">Stock avant</TableHead>
                        <TableHead className="text-right">Stock après</TableHead>
                        <TableHead className="text-right">Réservé avant</TableHead>
                        <TableHead className="text-right">Réservé après</TableHead>
                        <TableHead>Raison</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {movements.map((m) => {
                        const typeInfo = MOVEMENT_TYPE_LABELS[m.movementType];
                        const isIncrease = m.quantityAfter > m.quantityBefore;
                        return (
                          <TableRow key={m.id}>
                            <TableCell>
                              {typeInfo ? (
                                <Badge variant="outline" className={typeInfo.color}>
                                  {typeInfo.label}
                                </Badge>
                              ) : (
                                <span className="text-sm">{m.movementType}</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <span className={cn(
                                'flex items-center justify-end gap-1 font-medium',
                                isIncrease ? 'text-green-500' : 'text-red-500'
                              )}>
                                {isIncrease ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                                {m.quantity}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">{m.quantityBefore}</TableCell>
                            <TableCell className="text-right">{m.quantityAfter}</TableCell>
                            <TableCell className="text-right">{m.reservedBefore}</TableCell>
                            <TableCell className="text-right">{m.reservedAfter}</TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                              {m.reason || '-'}
                            </TableCell>
                            <TableCell className="text-sm whitespace-nowrap">
                              {new Date(m.createdAt).toLocaleString('fr-FR')}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
