import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { adminMarketplaceService } from '@/services/admin-marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ShoppingCart } from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import type { OrderStatus } from '@/types/marketplace';

const ORDER_STATUS_OPTIONS = Object.entries(ORDER_STATUS_LABELS).map(([value, { label }]) => ({
  value,
  label,
}));

export function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const { data: orders = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'marketplace', 'orders', statusFilter],
    queryFn: () =>
      adminMarketplaceService.getAllOrders(
        statusFilter !== 'all' ? (statusFilter as OrderStatus) : undefined
      ),
  });

  const filtered = orders.filter(
    (order) =>
      !search ||
      order.userName.toLowerCase().includes(search.toLowerCase()) ||
      String(order.id).includes(search)
  );

  if (isLoading)
    return (
      <>
        <PageHeader title="Gestion des commandes" />
        <TableSkeleton />
      </>
    );

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Gestion des commandes" description={`${orders.length} commandes au total`} />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher par client ou N° commande..."
        filters={[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            options: ORDER_STATUS_OPTIONS,
            placeholder: 'Statut',
          },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Aucune commande trouvée"
          description="Aucune commande ne correspond à vos filtres."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((order) => (
              <TableRow
                key={order.id}
                className="cursor-pointer hover:bg-muted/50"
                onClick={() => navigate(`/admin/marketplace/orders/${order.id}`)}
              >
                <TableCell className="font-medium">#{order.id}</TableCell>
                <TableCell>{order.userName}</TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                <TableCell>{formatDate(order.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}