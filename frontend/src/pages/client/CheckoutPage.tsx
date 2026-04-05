import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { marketplaceService } from '@/services/marketplace.service';
import { useCartStore } from '@/stores/cart.store';
import { checkoutSchema, type CheckoutForm } from '@/lib/validations';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  ShoppingCart,
  ArrowLeft,
  ArrowRight,
  Package,
  Loader2,
  MapPin,
  CreditCard,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CreateOrderRequest } from '@/types/marketplace';

const STEPS = [
  { id: 1, label: 'Panier', icon: ShoppingCart },
  { id: 2, label: 'Livraison', icon: MapPin },
  { id: 3, label: 'Paiement', icon: CreditCard },
  { id: 4, label: 'Confirmation', icon: CheckCircle2 },
];

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCartStore();
  const [step, setStep] = useState(1);
  const [orderCreated, setOrderCreated] = useState<{ id: number; reservationExpiresAt?: string } | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
    trigger,
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      shippingAddress: '',
      notes: '',
    },
  });

  const orderMutation = useMutation({
    mutationFn: (data: CreateOrderRequest) => marketplaceService.createOrder(data),
    onSuccess: (order) => {
      setOrderCreated({ id: order.id, reservationExpiresAt: order.reservationExpiresAt });
      setStep(3);
    },
    onError: (e: any) => {
      const msg = e.response?.data?.message || 'Échec de la création de la commande';
      if (msg.toLowerCase().includes('stock') || msg.toLowerCase().includes('insufficient')) {
        toast.error('Stock insuffisant pour un ou plusieurs produits. Veuillez ajuster votre panier.');
      } else {
        toast.error(msg);
      }
    },
  });

  const checkoutSessionMutation = useMutation({
    mutationFn: (orderId: number) => marketplaceService.createCheckoutSession(orderId),
    onSuccess: (session) => {
      clearCart();
      window.location.href = session.checkoutUrl;
    },
    onError: (e: any) => {
      const msg = e.response?.data?.message || 'Impossible de lancer le paiement Stripe';
      setPaymentError(msg);
      toast.error(msg);
    },
  });

  const handleNextFromCart = () => {
    if (items.length === 0) return;
    setStep(2);
  };

  const handleNextFromShipping = async () => {
    const valid = await trigger('shippingAddress');
    if (!valid) return;

    const formData = getValues();
    const idempotencyKey = `order-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    orderMutation.mutate({
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      })),
      shippingAddress: formData.shippingAddress,
      notes: formData.notes || undefined,
      idempotencyKey,
      paymentMethod: 'CREDIT_CARD',
    });
  };

  const handleConfirmPayment = () => {
    if (!orderCreated) return;
    setPaymentError(null);
    checkoutSessionMutation.mutate(orderCreated.id);
  };

  if (items.length === 0 && !orderCreated) {
    return (
      <div>
        <PageHeader title="Paiement" />
        <EmptyState
          icon={ShoppingCart}
          title="Votre panier est vide"
          description="Ajoutez des produits à votre panier avant de passer commande"
          action={
            <Button variant="outline" onClick={() => navigate('/client/shop')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la boutique
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Paiement" description="Finalisez votre commande" />

      {/* Step Indicator */}
      <div className="flex items-center justify-center gap-2 mb-8">
        {STEPS.map((s, index) => {
          const StepIcon = s.icon;
          const isActive = step === s.id;
          const isCompleted = step > s.id;
          return (
            <div key={s.id} className="flex items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    'h-10 w-10 rounded-full flex items-center justify-center border-2 transition-all',
                    isCompleted
                      ? 'bg-primary border-primary text-primary-foreground'
                      : isActive
                        ? 'border-primary text-primary bg-primary/10'
                        : 'border-border text-muted-foreground'
                  )}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <StepIcon className="h-5 w-5" />
                  )}
                </div>
                <span
                  className={cn(
                    'text-xs font-medium',
                    isActive ? 'text-primary' : 'text-muted-foreground'
                  )}
                >
                  {s.label}
                </span>
              </div>
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    'w-12 h-0.5 mx-2 mb-5',
                    step > s.id ? 'bg-primary' : 'bg-border'
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step 1: Cart Review */}
      {step === 1 && (
        <div className="max-w-3xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" />
                Récapitulatif du panier
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3">
                    <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
                      ) : (
                        <Package className="h-5 w-5 text-muted-foreground/40" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.price.toFixed(2)} DH x {item.quantity}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">{(item.price * item.quantity).toFixed(2)} DH</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{totalPrice().toFixed(2)} DH</span>
              </div>
              <div className="flex gap-3 mt-6">
                <Button variant="outline" onClick={() => navigate('/client/shop')}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Continuer les achats
                </Button>
                <Button className="flex-1" onClick={handleNextFromCart}>
                  Suivant : Livraison
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 2: Shipping Address */}
      {step === 2 && (
        <div className="max-w-3xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Adresse de livraison
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="shippingAddress">Adresse complète *</Label>
                  <Textarea
                    id="shippingAddress"
                    placeholder="Entrez votre adresse de livraison complète"
                    rows={3}
                    {...register('shippingAddress')}
                  />
                  {errors.shippingAddress && (
                    <p className="text-sm text-destructive">{errors.shippingAddress.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (facultatif)</Label>
                  <Textarea
                    id="notes"
                    placeholder="Instructions spéciales pour votre commande"
                    rows={2}
                    {...register('notes')}
                  />
                </div>
              </form>

              {/* Order summary sidebar */}
              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <p className="text-sm font-medium mb-2">Résumé</p>
                <div className="space-y-1">
                  {items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-xs text-muted-foreground">
                      <span>{item.name} x{item.quantity}</span>
                      <span>{(item.price * item.quantity).toFixed(2)} DH</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-sm font-bold">
                  <span>Total</span>
                  <span>{totalPrice().toFixed(2)} DH</span>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleNextFromShipping}
                  disabled={orderMutation.isPending}
                >
                  {orderMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Réservation du stock...
                    </>
                  ) : (
                    <>
                      Suivant : Paiement
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Payment (Stripe) */}
      {step === 3 && orderCreated && (
        <div className="max-w-3xl mx-auto">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-primary" />
                Paiement par carte
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Commande #{orderCreated.id} créée. Vous allez être redirigé vers Stripe pour effectuer le paiement.
              </p>

              {paymentError && (
                <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-500">Échec du paiement</p>
                    <p className="text-xs text-red-400">{paymentError}</p>
                  </div>
                </div>
              )}

              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total à payer</span>
                  <span>{totalPrice().toFixed(2)} DH</span>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button variant="outline" disabled>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
                <Button className="flex-1" onClick={handleConfirmPayment} disabled={checkoutSessionMutation.isPending}>
                  {checkoutSessionMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Redirection vers Stripe...
                    </>
                  ) : (
                    <>
                      Payer avec Stripe
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
