import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
import { ShoppingBag } from 'lucide-react';

export function ClientOrdersPage() {
  const navigate = useNavigate();

  const { data: orders = [], isLoading, error, refetch } = useQuery({
    queryKey: ['client', 'orders'],
    queryFn: marketplaceService.getOrders,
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
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
