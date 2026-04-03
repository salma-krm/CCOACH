import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { adminMarketplaceService } from '@/services/admin-marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { StatCard } from '@/components/shared/StatCard';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ShoppingCart, Clock, DollarSign, AlertTriangle, Package, ArrowRight } from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';

export function AdminMarketplaceDashboard() {
  const navigate = useNavigate();

  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useQuery({
    queryKey: ['admin', 'marketplace', 'stats'],
    queryFn: adminMarketplaceService.getStats,
  });

  const {
    data: orders = [],
    isLoading: ordersLoading,
    error: ordersError,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ['admin', 'marketplace', 'orders'],
    queryFn: () => adminMarketplaceService.getAllOrders(),
  });

  const {
    data: lowStockItems = [],
    isLoading: lowStockLoading,
  } = useQuery({
    queryKey: ['admin', 'marketplace', 'low-stock'],
    queryFn: adminMarketplaceService.getLowStock,
  });

  const isLoading = statsLoading || ordersLoading || lowStockLoading;
  const error = statsError || ordersError;

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={() => { refetchStats(); refetchOrders(); }} />;

  const recentOrders = orders.slice(0, 10);

  return (
    <div>
      <PageHeader title="Marketplace" description="Vue d'ensemble de l'activité marketplace" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total commandes" value={stats?.totalOrders ?? 0} icon={ShoppingCart} />
        <StatCard title="Commandes en attente" value={stats?.pendingOrders ?? 0} icon={Clock} />
        <StatCard title="Chiffre d'affaires" value={formatCurrency(stats?.totalRevenue ?? 0)} icon={DollarSign} />
        <StatCard
          title="Stock faible"
          value={stats?.lowStockProducts ?? 0}
          icon={AlertTriangle}
        />
      </div>

      {/* Low Stock Alerts */}
      {lowStockItems.length > 0 && (
        <Card className="bg-card border-border mb-8 border-amber-500/30">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Alertes de stock faible
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/admin/products')}
            >
              Gérer les produits
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {lowStockItems.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-amber-500/20"
                >
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {item.productImageUrl ? (
                      <img src={item.productImageUrl} alt={item.productName} className="h-full w-full object-cover" />
                    ) : (
                      <Package className="h-4 w-4 text-muted-foreground/40" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.productName}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {item.availableQuantity <= 0 ? (
                        <Badge variant="outline" className="bg-red-500/10 text-red-500 border-red-500/20 text-xs">
                          Rupture
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs">
                          {item.availableQuantity} restant(s)
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Orders */}
      <Card className="bg-card border-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Commandes récentes</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/admin/marketplace/orders')}
          >
            Voir tout
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Aucune commande"
              description="Les commandes apparaîtront ici quand les clients commenceront à acheter."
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
                {recentOrders.map((order) => (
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
        </CardContent>
      </Card>
    </div>
  );
}
