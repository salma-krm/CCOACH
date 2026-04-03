import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { adminMarketplaceService } from '@/services/admin-marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import { CreditCard, AlertTriangle } from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { PAYMENT_STATUS_LABELS } from '@/lib/constants';

const PAYMENT_STATUS_OPTIONS = Object.entries(PAYMENT_STATUS_LABELS).map(([value, { label }]) => ({
  value,
  label,
}));

export function AdminPaymentsPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const { data: payments = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'marketplace', 'payments'],
    queryFn: adminMarketplaceService.getPayments,
  });

  const filtered = payments
    .filter((p) => statusFilter === 'all' || p.status === statusFilter)
    .filter(
      (p) =>
        !search ||
        String(p.id).includes(search) ||
        String(p.orderId).includes(search) ||
        (p.transactionReference && p.transactionReference.includes(search))
    );

  if (isLoading)
    return (
      <>
        <PageHeader title="Paiements" />
        <TableSkeleton />
      </>
    );

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Paiements" description={`${payments.length} paiements au total`} />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher par ID, commande ou référence..."
        filters={[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            options: PAYMENT_STATUS_OPTIONS,
            placeholder: 'Statut',
          },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="Aucun paiement trouvé"
          description="Les paiements apparaîtront ici quand les commandes seront traitées."
        />
      ) : (
        <TooltipProvider>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Commande</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead>Méthode</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Réf. Transaction</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((payment) => (
                <TableRow
                  key={payment.id}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => navigate(`/admin/marketplace/orders/${payment.orderId}`)}
                >
                  <TableCell className="font-medium">#{payment.id}</TableCell>
                  <TableCell>#{payment.orderId}</TableCell>
                  <TableCell className="text-right">{formatCurrency(payment.amount)}</TableCell>
                  <TableCell>{payment.paymentMethod.replace(/_/g, ' ')}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      <OrderStatusBadge status={payment.status} />
                      {payment.failureReason && (
                        <Tooltip>
                          <TooltipTrigger>
                            <AlertTriangle className="h-4 w-4 text-red-500" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">{payment.failureReason}</p>
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {payment.transactionReference || '-'}
                  </TableCell>
                  <TableCell>{formatDate(payment.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TooltipProvider>
      )}
    </div>
  );
}
