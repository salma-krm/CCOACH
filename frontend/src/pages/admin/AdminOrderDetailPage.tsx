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
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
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
  CreditCard,
  Truck,
  Package,
  MapPin,
  User,
  History,
  RefreshCw,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ORDER_STATUS_LABELS, PAYMENT_METHODS, SHIPMENT_STATUS_LABELS } from '@/lib/constants';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import type { OrderStatus, PaymentMethod, ShipmentStatus } from '@/types/marketplace';

export function AdminOrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>('');

  const [shipmentDialogOpen, setShipmentDialogOpen] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState('');
  const [carrier, setCarrier] = useState('');

  const [updateShipmentDialogOpen, setUpdateShipmentDialogOpen] = useState(false);
  const [shipmentStatus, setShipmentStatus] = useState<string>('');
  const [updatedTrackingNumber, setUpdatedTrackingNumber] = useState('');

  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('');

  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [restockItems, setRestockItems] = useState(true);

  const [failPaymentDialogOpen, setFailPaymentDialogOpen] = useState(false);
  const [failReason, setFailReason] = useState('');

  const { data: order, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'marketplace', 'order', id],
    queryFn: () => adminMarketplaceService.getOrderById(Number(id)),
  });

  const { data: orderHistory = [] } = useQuery({
    queryKey: ['admin', 'marketplace', 'order', id, 'history'],
    queryFn: () => adminMarketplaceService.getOrderHistory(Number(id)),
    enabled: !!id,
  });

  const { data: refunds = [] } = useQuery({
    queryKey: ['admin', 'marketplace', 'refunds', 'order', id],
    queryFn: () => adminMarketplaceService.getRefundsByOrderId(Number(id)),
    enabled: !!id,
  });

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'order', id] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'orders'] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'order', id, 'history'] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'refunds', 'order', id] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'payments'] });
    qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'stats'] });
  };

  const updateStatusMutation = useMutation({
    mutationFn: (status: OrderStatus) =>
      adminMarketplaceService.updateOrderStatus(Number(id), { status }),
    onSuccess: () => {
      invalidateAll();
      toast.success('Statut de la commande mis à jour');
      setStatusDialogOpen(false);
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec de la mise à jour du statut'),
  });

  const processPaymentMutation = useMutation({
    mutationFn: (method: PaymentMethod) =>
      adminMarketplaceService.processPayment({
        orderId: Number(id),
        paymentMethod: method,
      }),
    onSuccess: () => {
      invalidateAll();
      toast.success('Paiement traité avec succès');
      setPaymentDialogOpen(false);
      setPaymentMethod('');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec du traitement du paiement'),
  });

  const failPaymentMutation = useMutation({
    mutationFn: () => adminMarketplaceService.failPayment(Number(id), failReason || undefined),
    onSuccess: () => {
      invalidateAll();
      toast.success('Paiement marqué comme échoué');
      setFailPaymentDialogOpen(false);
      setFailReason('');
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec de l\'opération'),
  });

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
    onError: () => toast.error("Échec de la création de l'expédition"),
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
    onError: () => toast.error("Échec de la mise à jour de l'expédition"),
  });

  const refundMutation = useMutation({
    mutationFn: () =>
      adminMarketplaceService.processRefund({
        orderId: Number(id),
        amount: parseFloat(refundAmount),
        reason: refundReason || undefined,
        restockItems,
      }),
    onSuccess: () => {
      invalidateAll();
      toast.success('Remboursement traité avec succès');
      setRefundDialogOpen(false);
      setRefundAmount('');
      setRefundReason('');
      setRestockItems(true);
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec du remboursement'),
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !order) return <ErrorState onRetry={refetch} />;

  const canRefund = ['PAID', 'DELIVERED', 'PARTIALLY_REFUNDED'].includes(order.status);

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

          {/* Payment */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Paiement
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.payment ? (
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Montant</span>
                    <span className="text-sm font-medium">{order.payment.amount.toFixed(2)} DH</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Méthode</span>
                    <span className="text-sm font-medium">{order.payment.paymentMethod.replace(/_/g, ' ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Statut</span>
                    <OrderStatusBadge status={order.payment.status} />
                  </div>
                  {order.payment.transactionReference && (
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Réf. Transaction</span>
                      <span className="text-sm font-mono">{order.payment.transactionReference}</span>
                    </div>
                  )}
                  {order.payment.failureReason && (
                    <div className="mt-2 p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                      <p className="text-sm font-medium text-red-500 flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4" />
                        Raison de l'échec
                      </p>
                      <p className="text-sm text-red-400 mt-1">{order.payment.failureReason}</p>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Date</span>
                    <span className="text-sm">{new Date(order.payment.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  {order.payment.status === 'COMPLETED' && (
                    <div className="pt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-500 border-red-500/20 hover:bg-red-500/10"
                        onClick={() => setFailPaymentDialogOpen(true)}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Marquer comme échoué
                      </Button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-3">Aucun paiement n'a été traité.</p>
                  <Button onClick={() => setPaymentDialogOpen(true)}>
                    <CreditCard className="h-4 w-4 mr-2" /> Traiter le paiement
                  </Button>
                </div>
              )}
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

          {/* Refunds */}
          {refunds.length > 0 && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-primary" />
                  Remboursements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="text-right">Montant</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Raison</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {refunds.map((refund) => (
                      <TableRow key={refund.id}>
                        <TableCell className="font-medium">#{refund.id}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {refund.refundType === 'FULL' ? 'Total' : 'Partiel'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">{refund.amount.toFixed(2)} DH</TableCell>
                        <TableCell>
                          <OrderStatusBadge status={refund.status} />
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{refund.reason || '-'}</TableCell>
                        <TableCell className="text-sm">{new Date(refund.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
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

          {/* Update Status */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-base">Mettre à jour le statut</CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full" onClick={() => setStatusDialogOpen(true)}>
                Changer le statut
              </Button>
            </CardContent>
          </Card>

          {/* Refund Button */}
          {canRefund && (
            <Card className="bg-card border-border border-orange-500/30">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-orange-500" />
                  Remboursement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full text-orange-500 border-orange-500/20 hover:bg-orange-500/10"
                  onClick={() => {
                    setRefundAmount(String(order.totalAmount));
                    setRefundDialogOpen(true);
                  }}
                >
                  Traiter un remboursement
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Process Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Traiter le paiement</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Méthode de paiement</Label>
              <Select value={paymentMethod} onValueChange={(v) => { if (v !== null) setPaymentMethod(v); }}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Montant</span>
              <span className="font-semibold">{order.totalAmount.toFixed(2)} DH</span>
            </div>
            <Button
              className="w-full"
              disabled={!paymentMethod || processPaymentMutation.isPending}
              onClick={() => processPaymentMutation.mutate(paymentMethod as PaymentMethod)}
            >
              {processPaymentMutation.isPending ? 'Traitement...' : 'Confirmer le paiement'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Fail Payment Dialog */}
      <Dialog open={failPaymentDialogOpen} onOpenChange={setFailPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Marquer le paiement comme échoué</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Raison (facultatif)</Label>
              <Textarea
                className="mt-1.5"
                value={failReason}
                onChange={(e) => setFailReason(e.target.value)}
                placeholder="Décrivez la raison de l'échec"
                rows={3}
              />
            </div>
            <Button
              className="w-full"
              variant="destructive"
              disabled={failPaymentMutation.isPending}
              onClick={() => failPaymentMutation.mutate()}
            >
              {failPaymentMutation.isPending ? 'Traitement...' : 'Confirmer l\'échec du paiement'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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

      {/* Update Status Dialog */}
      <Dialog open={statusDialogOpen} onOpenChange={setStatusDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mettre à jour le statut</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Statut actuel</Label>
              <div className="mt-1.5">
                <OrderStatusBadge status={order.status} />
              </div>
            </div>
            <div>
              <Label>Nouveau statut</Label>
              <Select value={newStatus} onValueChange={(v) => { if (v !== null) setNewStatus(v); }}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Sélectionner" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(ORDER_STATUS_LABELS).map(([v, { label }]) => (
                    <SelectItem key={v} value={v}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full" disabled={!newStatus || updateStatusMutation.isPending} onClick={() => updateStatusMutation.mutate(newStatus as OrderStatus)}>
              {updateStatusMutation.isPending ? 'Mise à jour...' : 'Mettre à jour le statut'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Refund Dialog */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Traiter un remboursement</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Montant (DH)</Label>
              <Input
                className="mt-1.5"
                type="number"
                min={0}
                max={order.totalAmount}
                step="0.01"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder="Entrer le montant"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Maximum : {order.totalAmount.toFixed(2)} DH
              </p>
            </div>
            <div>
              <Label>Raison (facultatif)</Label>
              <Textarea
                className="mt-1.5"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Raison du remboursement"
                rows={2}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="restock">Réapprovisionner le stock</Label>
              <Switch id="restock" checked={restockItems} onCheckedChange={setRestockItems} />
            </div>
            <Button
              className="w-full"
              disabled={!refundAmount || parseFloat(refundAmount) <= 0 || refundMutation.isPending}
              onClick={() => refundMutation.mutate()}
            >
              {refundMutation.isPending ? 'Traitement...' : 'Confirmer le remboursement'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}