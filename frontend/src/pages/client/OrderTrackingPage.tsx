import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { marketplaceService } from '@/services/marketplace.service';
import { PageHeader } from '@/components/shared/PageHeader';
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge';
import { ErrorState } from '@/components/shared/ErrorState';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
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
  MapPin,
  CreditCard,
  Truck,
  Package,
  CheckCircle2,
  Clock,
  PackageCheck,
  AlertTriangle,
  RefreshCw,
  Ban,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { PAYMENT_METHODS } from '@/lib/constants';

const ORDER_TIMELINE_STEPS = [
  { status: 'PENDING', label: 'En attente', icon: Clock },
  { status: 'CONFIRMED', label: 'Confirmée', icon: CheckCircle2 },
  { status: 'PROCESSING', label: 'En traitement', icon: Package },
  { status: 'SHIPPED', label: 'Expédiée', icon: Truck },
  { status: 'DELIVERED', label: 'Livrée', icon: PackageCheck },
];

export function OrderTrackingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: order, isLoading, error, refetch } = useQuery({
    queryKey: ['client', 'order', id],
    queryFn: () => marketplaceService.getOrderById(Number(id)),
    enabled: !!id,
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !order) return <ErrorState message="Commande non trouvée" onRetry={refetch} />;

  const isCancelled = order.status === 'CANCELLED';
  const isRefunded = order.status === 'REFUNDED' || order.status === 'PARTIALLY_REFUNDED';
  const isTerminal = isCancelled || isRefunded || order.status === 'DELIVERED';

  // Determine the current step index (PAID maps to CONFIRMED in the timeline)
  const timelineStatus = order.status === 'PAID' ? 'CONFIRMED' : order.status;
  const currentStepIndex = ORDER_TIMELINE_STEPS.findIndex((s) => s.status === timelineStatus);

  // Shipment timeline
  const SHIPMENT_STEPS = [
    { status: 'PREPARING', label: 'Préparation', icon: Package },
    { status: 'SHIPPED', label: 'Expédié', icon: Truck },
    { status: 'IN_TRANSIT', label: 'En transit', icon: Clock },
    { status: 'DELIVERED', label: 'Livré', icon: PackageCheck },
  ];
  const shipmentStepIndex = order.shipment
    ? SHIPMENT_STEPS.findIndex((s) => s.status === order.shipment!.status)
    : -1;

  return (
    <div>
      <PageHeader
        title={`Commande #${order.id}`}
        description={`Passée le ${new Date(order.createdAt).toLocaleDateString('fr-FR')}`}
        action={
          <Button variant="outline" onClick={() => navigate('/client/orders')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux commandes
          </Button>
        }
      />

      {/* Cancelled/Refunded Banner */}
      {isCancelled && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-3">
          <Ban className="h-5 w-5 text-red-500" />
          <div>
            <p className="text-sm font-medium text-red-500">Commande annulée</p>
            <p className="text-xs text-red-400">Cette commande a été annulée.</p>
          </div>
        </div>
      )}
      {isRefunded && (
        <div className="mb-6 p-4 bg-orange-500/10 border border-orange-500/20 rounded-lg flex items-center gap-3">
          <RefreshCw className="h-5 w-5 text-orange-500" />
          <div>
            <p className="text-sm font-medium text-orange-500">
              {order.status === 'REFUNDED' ? 'Remboursée' : 'Remboursement partiel'}
            </p>
            <p className="text-xs text-orange-400">
              {order.status === 'REFUNDED'
                ? 'Cette commande a été entièrement remboursée.'
                : 'Un remboursement partiel a été effectué pour cette commande.'}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Order Status Timeline */}
          {!isCancelled && !isRefunded && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg">Suivi de la commande</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  {ORDER_TIMELINE_STEPS.map((step, index) => {
                    const isCompleted = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;
                    const StepIcon = step.icon;
                    return (
                      <div key={step.status} className="flex flex-col items-center flex-1">
                        <div className="flex items-center w-full">
                          {index > 0 && (
                            <div
                              className={cn(
                                'h-0.5 flex-1',
                                index <= currentStepIndex ? 'bg-primary' : 'bg-border'
                              )}
                            />
                          )}
                          <div
                            className={cn(
                              'h-10 w-10 rounded-full flex items-center justify-center border-2 flex-shrink-0',
                              isCompleted
                                ? 'bg-primary border-primary text-primary-foreground'
                                : 'bg-muted border-border text-muted-foreground'
                            )}
                          >
                            <StepIcon className="h-4 w-4" />
                          </div>
                          {index < ORDER_TIMELINE_STEPS.length - 1 && (
                            <div
                              className={cn(
                                'h-0.5 flex-1',
                                index < currentStepIndex ? 'bg-primary' : 'bg-border'
                              )}
                            />
                          )}
                        </div>
                        <span
                          className={cn(
                            'text-xs mt-2 text-center',
                            isCurrent ? 'text-primary font-medium' : 'text-muted-foreground'
                          )}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Current Status */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">Statut de la commande</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <OrderStatusBadge status={order.status} />
                <span className="text-sm text-muted-foreground">
                  Dernière mise à jour {new Date(order.createdAt).toLocaleString('fr-FR')}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg">Articles</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produit</TableHead>
                    <TableHead className="text-center">Qté</TableHead>
                    <TableHead className="text-right">Prix unitaire</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {item.productImageUrl ? (
                              <img src={item.productImageUrl} alt={item.productName} className="h-full w-full object-cover" />
                            ) : (
                              <Package className="h-4 w-4 text-muted-foreground/40" />
                            )}
                          </div>
                          <span className="font-medium text-sm">{item.productName}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">{item.quantity}</TableCell>
                      <TableCell className="text-right">{item.unitPrice.toFixed(2)} DH</TableCell>
                      <TableCell className="text-right font-semibold">{item.totalPrice.toFixed(2)} DH</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Separator className="my-4" />
              <div className="flex justify-end">
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Montant total</p>
                  <p className="text-xl font-bold">{order.totalAmount.toFixed(2)} DH</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipment Tracking */}
          {order.shipment && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Truck className="h-5 w-5 text-primary" />
                  Suivi de livraison
                </CardTitle>
              </CardHeader>
              <CardContent>
                {order.shipment.trackingNumber && (
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground">Numéro de suivi</p>
                    <p className="font-mono font-medium">{order.shipment.trackingNumber}</p>
                    {order.shipment.carrier && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Transporteur : {order.shipment.carrier}
                      </p>
                    )}
                  </div>
                )}

                {/* Shipment lost/returned warning */}
                {(order.shipment.status === 'LOST' || order.shipment.status === 'RETURNED') && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm text-red-500 font-medium">
                      {order.shipment.status === 'LOST'
                        ? 'Colis signalé comme perdu. Contactez le support.'
                        : 'Colis retourné à l\'expéditeur.'}
                    </span>
                  </div>
                )}

                <div className="relative">
                  {SHIPMENT_STEPS.map((step, index) => {
                    const isCompleted = index <= shipmentStepIndex;
                    const isCurrent = index === shipmentStepIndex;
                    const StepIcon = step.icon;

                    return (
                      <div key={step.status} className="flex gap-4 pb-8 last:pb-0">
                        <div className="flex flex-col items-center">
                          <div
                            className={cn(
                              'h-10 w-10 rounded-full flex items-center justify-center border-2',
                              isCompleted
                                ? 'bg-primary border-primary text-primary-foreground'
                                : 'bg-muted border-border text-muted-foreground'
                            )}
                          >
                            {isCompleted && !isCurrent ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : (
                              <StepIcon className="h-5 w-5" />
                            )}
                          </div>
                          {index < SHIPMENT_STEPS.length - 1 && (
                            <div
                              className={cn(
                                'w-0.5 flex-1 mt-2',
                                index < shipmentStepIndex ? 'bg-primary' : 'bg-border'
                              )}
                            />
                          )}
                        </div>
                        <div className="pt-2">
                          <p className={cn('text-sm font-medium', isCompleted ? 'text-foreground' : 'text-muted-foreground')}>
                            {step.label}
                          </p>
                          {isCurrent && <p className="text-xs text-primary mt-0.5">Statut actuel</p>}
                          {step.status === 'SHIPPED' && order.shipment?.shippedAt && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(order.shipment.shippedAt).toLocaleString('fr-FR')}
                            </p>
                          )}
                          {step.status === 'DELIVERED' && order.shipment?.deliveredAt && (
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {new Date(order.shipment.deliveredAt).toLocaleString('fr-FR')}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right sidebar */}
        <div className="space-y-6">
          {order.shippingAddress && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Adresse de livraison
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-line">{order.shippingAddress}</p>
              </CardContent>
            </Card>
          )}

          {order.notes && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg">Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{order.notes}</p>
              </CardContent>
            </Card>
          )}

          {/* Payment info */}
          {order.payment && (
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Paiement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Statut</span>
                  <OrderStatusBadge status={order.payment.status} />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Méthode</span>
                  <span className="font-medium">
                    {PAYMENT_METHODS.find((m) => m.value === order.payment!.paymentMethod)?.label
                      || order.payment.paymentMethod.replace(/_/g, ' ')}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Montant</span>
                  <span className="font-semibold">{order.payment.amount.toFixed(2)} DH</span>
                </div>
                {order.payment.transactionReference && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Référence</span>
                    <span className="font-mono text-xs">{order.payment.transactionReference}</span>
                  </div>
                )}
                {order.payment.failureReason && (
                  <div className="mt-2 p-2 bg-red-500/10 rounded-lg">
                    <p className="text-xs text-red-500 font-medium">Raison de l'échec :</p>
                    <p className="text-xs text-red-400">{order.payment.failureReason}</p>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Date</span>
                  <span>{new Date(order.payment.createdAt).toLocaleDateString('fr-FR')}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
