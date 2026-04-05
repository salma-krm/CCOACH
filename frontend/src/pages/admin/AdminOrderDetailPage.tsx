 import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminMarketplaceService } from '@/services/admin-marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ArrowLeft,
  Truck,
  Package,
  MapPin,
  User,
  History,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { SHIPMENT_STATUS_LABELS } from '@/lib/constants';
import { toast } from 'sonner';
import type { ShipmentStatus } from '@/types/marketplace';

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [shipmentDialogOpen, setShipmentDialogOpen] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');

  const [updateShipmentDialogOpen, setUpdateShipmentDialogOpen] = useState(false);
  const [shipmentStatus, setShipmentStatus] = useState<string>('');
  const [updatedTrackingNumber, setUpdatedTrackingNumber] = useState('');

  const { data: order, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'marketplace', 'order', id],
    queryFn: () => adminMarketplaceService.getOrderById(Number(id)),
  });

  const { data: orderHistory = [] } = useQuery({
    queryKey: ['admin', 'marketplace', 'order', id, 'history'],
    queryFn: () => adminMarketplaceService.getOrderHistory(Number(id)),
    enabled: !!id,
  });

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'order', id] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'orders'] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'order', id, 'history'] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'payments'] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'stats'] });
  };

  const createShipmentMutation = useMutation({
    mutationFn: () =>
      adminMarketplaceService.createShipment({
        orderId: Number(id),
        trackingNumber: trackingNumber || undefined,
        carrier: carrier || undefined,
      }),
    onSuccess: () => {
      invalidateAll();
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'shipments'] });
      toast.success('Expédition créée avec succès');
      setShipmentDialogOpen(false);
      setTrackingNumber('');
      setCarrier('');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Échec de la création de l'expédition"),
  });

  const updateShipmentMutation = useMutation({
    mutationFn: () =>
      adminMarketplaceService.updateShipment(order!.shipment!.id, {
        status: shipmentStatus as ShipmentStatus,
        trackingNumber: updatedTrackingNumber || undefined,
      }),
    onSuccess: () => {
      invalidateAll();
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'shipments'] });
      toast.success('Expédition mise à jour avec succès');
      setUpdateShipmentDialogOpen(false);
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Échec de la mise à jour de l'expédition"),
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !order) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title={`Commande #${order.id}`}
        action={
          <Button variant="outline" onClick={() => navigate('/admin/marketplace/orders')}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Retour aux commandes
          </Button>
        }
      />

      <div className="flex items-center gap-3 mb-6">
        <OrderStatusBadge status={order.status} />
        <span className="text-sm text-muted-foreground">
          Passée le {new Date(order.createdAt).toLocaleDateString('fr-FR')}
        </span>
        {order.reservationExpiresAt && order.status === 'PENDING' && (
          <Badge variant="outline" className="bg-amber-500/10 text-amber-500 border-amber-500/20">
            <Clock className="h-3 w-3 mr-1" />
            Expire : {new Date(order.reservationExpiresAt).toLocaleString('fr-FR')}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Articles de la commande
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produit</TableHead>
                    <TableHead className="text-right">Qté</TableHead>
                    <TableHead className="text-right">Prix unitaire</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.productName}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{item.unitPrice.toFixed(2)} DH</TableCell>
                      <TableCell className="text-right">{item.totalPrice.toFixed(2)} DH</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={3} className="text-right font-semibold">Total</TableCell>
                    <TableCell className="text-right font-semibold">{order.totalAmount.toFixed(2)} DH</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Shipment */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5 text-primary" />
                Expédition
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.shipment ? (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Statut</span>
                    <OrderStatusBadge status={order.shipment.status} />
                  </div>
                  {order.shipment.trackingNumber && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Numéro de suivi</span>
                      <span className="text-sm font-mono">{order.shipment.trackingNumber}</span>
                    </div>
                  )}
                  {order.shipment.carrier && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Transporteur</span>
                      <span className="text-sm">{order.shipment.carrier}</span>
                    </div>
                  )}
                  {order.shipment.shippedAt && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Expédié le</span>
                      <span className="text-sm">{new Date(order.shipment.shippedAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                  )}
                  {order.shipment.deliveredAt && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Livré le</span>
                      <span className="text-sm">{new Date(order.shipment.deliveredAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                  )}
                  <Separator className="my-3" />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setShipmentStatus(order.shipment!.status);
                      setUpdatedTrackingNumber(order.shipment!.trackingNumber || '');
                      setUpdateShipmentDialogOpen(true);
                    }}
                  >
                    <Truck className="h-4 w-4 mr-2" /> Mettre à jour l'expédition
                  </Button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-3">Aucune expédition créée.</p>
                  <Button onClick={() => setShipmentDialogOpen(true)}>
                    <Truck className="h-4 w-4 mr-2" /> Créer l'expédition
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order History Timeline */}
          {orderHistory.length > 0 && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History className="h-5 w-5 text-primary" />
                  Historique de la commande
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {orderHistory.map((entry, index) => (
                    <div key={entry.id} className="flex gap-4 pb-6 last:pb-0">
                      <div className="flex flex-col items-center">
                        <div className="h-8 w-8 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
                          <CheckCircle2 className="h-4 w-4 text-primary" />
                        </div>
                        {index < orderHistory.length - 1 && (
                          <div className="w-0.5 flex-1 mt-1 bg-border" />
                        )}
                      </div>
                      <div className="pt-1">
                        <div className="flex items-center gap-2">
                          {entry.fromStatus && (
                            <>
                              <OrderStatusBadge status={entry.fromStatus} />
                              <span className="text-xs text-muted-foreground">→</span>
                            </>
                          )}
                          <OrderStatusBadge status={entry.toStatus} />
                        </div>
                        {entry.reason && (
                          <p className="text-xs text-muted-foreground mt-1">{entry.reason}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(entry.createdAt).toLocaleString('fr-FR')}
                          {entry.changedBy && ` — par ${entry.changedBy}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-primary" />
                Client
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm font-medium">{order.userName}</p>
              <p className="text-xs text-muted-foreground mt-1">ID utilisateur : {order.userId}</p>
            </CardContent>
          </Card>

          {order.shippingAddress && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-4 w-4 text-primary" />
                  Adresse de livraison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">{order.shippingAddress}</p>
              </CardContent>
            </Card>
          )}

          {order.notes && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-base">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{order.notes}</p>
              </CardContent>
            </Card>
          )}

        </div>
      </div>

      {/* Create Shipment Dialog */}
      <Dialog open={shipmentDialogOpen} onOpenChange={setShipmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Créer l'expédition</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Numéro de suivi</Label>
              <Input className="mt-1.5" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="Facultatif" />
            </div>
            <div>
              <Label>Transporteur</Label>
              <Input className="mt-1.5" value={carrier} onChange={(e) => setCarrier(e.target.value)} placeholder="Facultatif" />
            </div>
            <Button className="w-full" disabled={createShipmentMutation.isPending} onClick={() => createShipmentMutation.mutate()}>
              {createShipmentMutation.isPending ? 'Création...' : "Créer l'expédition"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Update Shipment Dialog */}
      <Dialog open={updateShipmentDialogOpen} onOpenChange={setUpdateShipmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mettre à jour l'expédition</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Statut</Label>
              <Select value={shipmentStatus} onValueChange={(v) => { if (v !== null) setShipmentStatus(v); }}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SHIPMENT_STATUS_LABELS).map(([v, { label }]) => (
                    <SelectItem key={v} value={v}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Numéro de suivi</Label>
              <Input className="mt-1.5" value={updatedTrackingNumber} onChange={(e) => setUpdatedTrackingNumber(e.target.value)} placeholder="Entrer le numéro de suivi" />
            </div>
            <Button className="w-full" disabled={!shipmentStatus || updateShipmentMutation.isPending} onClick={() => updateShipmentMutation.mutate()}>
              {updateShipmentMutation.isPending ? 'Mise à jour...' : "Mettre à jour l'expédition"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
