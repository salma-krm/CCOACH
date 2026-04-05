import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminMarketplaceService } from '@/services/admin-marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Truck,
  Package,
  PackageCheck,
  Clock,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { SHIPMENT_STATUS_LABELS } from '@/lib/constants';
import { toast } from 'sonner';
import type { ShipmentResponse, ShipmentStatus } from '@/types/marketplace';

const STATUS_FILTER_OPTIONS = [
  { value: 'ALL', label: 'Tous les statuts' },
  { value: 'PREPARING', label: 'En préparation' },
  { value: 'SHIPPED', label: 'En cours de livraison' },
  { value: 'IN_TRANSIT', label: 'En cours de livraison' },
  { value: 'DELIVERED', label: 'Livrées' },
  { value: 'LOST', label: 'Perdues' },
  { value: 'RETURNED', label: 'Retournées' },
];

export function AdminShipmentsPage() {
  const qc = useQueryClient();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<ShipmentResponse | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [newTrackingNumber, setNewTrackingNumber] = useState('');
  const [newCarrier, setNewCarrier] = useState('');

  const { data: shipments = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'marketplace', 'shipments'],
    queryFn: adminMarketplaceService.getShipments,
  });

  const filteredShipments = useMemo(() => {
    if (statusFilter === 'ALL') return shipments;
    return shipments.filter((s) => s.status === statusFilter);
  }, [shipments, statusFilter]);

  // Stats
  const stats = useMemo(() => {
    const total = shipments.length;
    const preparing = shipments.filter((s) => s.status === 'PREPARING').length;
    const inProgress = shipments.filter((s) => s.status === 'SHIPPED' || s.status === 'IN_TRANSIT').length;
    const delivered = shipments.filter((s) => s.status === 'DELIVERED').length;
    return { total, preparing, inProgress, delivered };
  }, [shipments]);

  const updateMutation = useMutation({
    mutationFn: () =>
      adminMarketplaceService.updateShipment(selectedShipment!.id, {
        status: newStatus as ShipmentStatus,
        trackingNumber: newTrackingNumber || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace'] });
      toast.success('Livraison mise à jour avec succès');
      closeDialog();
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const quickUpdateMutation = useMutation({
    mutationFn: ({ shipmentId, status }: { shipmentId: number; status: ShipmentStatus }) =>
      adminMarketplaceService.updateShipment(shipmentId, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace'] });
      toast.success('Statut mis à jour');
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const openUpdateDialog = (shipment: ShipmentResponse) => {
    setSelectedShipment(shipment);
    setNewStatus(shipment.status);
    setNewTrackingNumber(shipment.trackingNumber || '');
    setNewCarrier(shipment.carrier || '');
    setUpdateDialogOpen(true);
  };

  const closeDialog = () => {
    setUpdateDialogOpen(false);
    setSelectedShipment(null);
    setNewStatus('');
    setNewTrackingNumber('');
    setNewCarrier('');
  };

  const getNextAction = (status: string) => {
    switch (status) {
      case 'PREPARING':
        return { label: 'Expédier', targetStatus: 'SHIPPED' as ShipmentStatus, icon: Send };
      case 'SHIPPED':
        return { label: 'Livré', targetStatus: 'DELIVERED' as ShipmentStatus, icon: CheckCircle2 };
      case 'IN_TRANSIT':
        return { label: 'Livré', targetStatus: 'DELIVERED' as ShipmentStatus, icon: CheckCircle2 };
      default:
        return null;
    }
  };

  if (isLoading)
    return (
      <>
        <PageHeader title="Livraisons" />
        <TableSkeleton />
      </>
    );

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Livraisons"
        description={`Gestion des ${shipments.length} livraisons`}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Package className="h-5 w-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.total}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.preparing}</p>
                <p className="text-xs text-muted-foreground">En préparation</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Truck className="h-5 w-5 text-purple-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.inProgress}</p>
                <p className="text-xs text-muted-foreground">En cours</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <PackageCheck className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stats.delivered}</p>
                <p className="text-xs text-muted-foreground">Livrées</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Status Filter */}
      <div className="mb-4">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredShipments.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="Aucune livraison"
          description={
            statusFilter === 'ALL'
              ? 'Les livraisons apparaîtront ici une fois les commandes expédiées.'
              : 'Aucune livraison avec ce statut.'
          }
        />
      ) : (
        <Card className="bg-card border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Livraison</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Adresse</TableHead>
                <TableHead className="text-right">Montant</TableHead>
                <TableHead>Transporteur</TableHead>
                <TableHead>N° de suivi</TableHead>
                <TableHead>Statut livraison</TableHead>
                <TableHead>Statut commande</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredShipments.map((shipment) => {
                const nextAction = getNextAction(shipment.status);
                return (
                  <TableRow key={shipment.id}>
                    <TableCell>
                      <div>
                        <span className="font-medium">#{shipment.id}</span>
                        <p className="text-xs text-muted-foreground">
                          Cmd #{shipment.orderId}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-sm">
                        {shipment.customerName || '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground max-w-[200px] truncate block">
                        {shipment.shippingAddress || '-'}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="font-semibold text-sm">
                        {shipment.orderAmount != null
                          ? `${shipment.orderAmount.toFixed(2)} DH`
                          : '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{shipment.carrier || '-'}</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-xs">
                        {shipment.trackingNumber || '-'}
                      </span>
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={shipment.status} />
                    </TableCell>
                    <TableCell>
                      {shipment.orderStatus ? (
                        <OrderStatusBadge status={shipment.orderStatus} />
                      ) : (
                        '-'
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {nextAction && (
                          <Button
                            variant="default"
                            size="sm"
                            disabled={quickUpdateMutation.isPending}
                            onClick={() =>
                              quickUpdateMutation.mutate({
                                shipmentId: shipment.id,
                                status: nextAction.targetStatus,
                              })
                            }
                          >
                            <nextAction.icon className="h-3 w-3 mr-1" />
                            {nextAction.label}
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openUpdateDialog(shipment)}
                        >
                          Modifier
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Update Dialog */}
      <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Modifier la livraison #{selectedShipment?.id}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Statut</Label>
              <Select value={newStatus} onValueChange={(v) => { if (v !== null) setNewStatus(v); }}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Sélectionner un statut" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SHIPMENT_STATUS_LABELS).map(([value, { label }]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Numéro de suivi</Label>
              <Input
                className="mt-1.5"
                value={newTrackingNumber}
                onChange={(e) => setNewTrackingNumber(e.target.value)}
                placeholder="Entrer le numéro de suivi"
              />
            </div>
            <div>
              <Label>Transporteur</Label>
              <Input
                className="mt-1.5"
                value={newCarrier}
                onChange={(e) => setNewCarrier(e.target.value)}
                placeholder="Ex: Amana, Chronopost..."
                disabled
              />
              <p className="text-xs text-muted-foreground mt-1">
                Le transporteur est défini lors de la création
              </p>
            </div>
            <Button
              className="w-full"
              disabled={!newStatus || updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
            >
              {updateMutation.isPending ? 'Mise à jour...' : 'Mettre à jour'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
