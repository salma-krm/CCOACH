import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { marketplaceService } from '@/services/marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import { ShoppingBag, XCircle } from 'lucide-react';

export function ClientOrdersPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: orders = [], isLoading, error, refetch } = useQuery({
    queryKey: ['client', 'orders'],
    queryFn: marketplaceService.getOrders,
  });

  const cancelMutation = useMutation({
    mutationFn: (orderId: number) => marketplaceService.cancelOrder(orderId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['client', 'orders'] });
      toast.success('Commande annulée avec succès');
    },
    onError: (e: any) => {
      toast.error(e.response?.data?.message || "Échec de l'annulation de la commande");
    },
  });

  if (isLoading) return <TableSkeleton rows={6} />;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Mes Commandes"
        description="Suivez et gérez vos commandes"
        action={
          <Button variant="outline" onClick={() => navigate('/client/shop')}>
            <ShoppingBag className="h-4 w-4 mr-2" />
            Continuer les achats
          </Button>
        }
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Aucune commande"
          description="Votre historique de commandes apparaîtra ici après votre premier achat"
          action={
            <Button variant="outline" onClick={() => navigate('/client/shop')}>
              Parcourir la boutique
            </Button>
          }
        />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>N° Commande</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Total</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow
                  key={order.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => navigate(`/client/orders/${order.id}`)}
                >
                  <TableCell className="font-medium">#{order.id}</TableCell>
                  <TableCell>
                    {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="font-semibold">
                    {order.totalAmount.toFixed(2)} DH
                  </TableCell>
                  <TableCell className="text-right">
                    {order.status === 'PENDING' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation();
                          cancelMutation.mutate(order.id);
                        }}
                        disabled={cancelMutation.isPending}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Annuler
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
