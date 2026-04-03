import { useState } from 'react';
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
import { Truck, Pencil } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { SHIPMENT_STATUS_LABELS } from '@/lib/constants';
import { toast } from 'sonner';
import type { ShipmentResponse, ShipmentStatus } from '@/types/marketplace';

export function AdminShipmentsPage() {
  const qc = useQueryClient();
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<ShipmentResponse | null>(null);
  const [newStatus, setNewStatus] = useState('');
  const [newTrackingNumber, setNewTrackingNumber] = useState('');

  const { data: shipments = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'marketplace', 'shipments'],
    queryFn: adminMarketplaceService.getShipments,
  });

  const updateMutation = useMutation({
    mutationFn: () =>
      adminMarketplaceService.updateShipment(selectedShipment!.id, {
        status: newStatus as ShipmentStatus,
        trackingNumber: newTrackingNumber || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'shipments'] });
      toast.success('Shipment updated successfully');
      setUpdateDialogOpen(false);
      setSelectedShipment(null);
      setNewStatus('');
      setNewTrackingNumber('');
    },
    onError: () => toast.error('Failed to update shipment'),
  });

  const openUpdateDialog = (shipment: ShipmentResponse) => {
    setSelectedShipment(shipment);
    setNewStatus(shipment.status);
    setNewTrackingNumber(shipment.trackingNumber || '');
    setUpdateDialogOpen(true);
  };

  if (isLoading)
    return (
      <>
        <PageHeader title="Shipments" />
        <TableSkeleton />
      </>
    );

  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Shipments" description={`${shipments.length} total shipments`} />

      {shipments.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="No shipments yet"
          description="Shipment records will appear here once orders are shipped."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Order ID</TableHead>
              <TableHead>Tracking Number</TableHead>
              <TableHead>Carrier</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Shipped At</TableHead>
              <TableHead>Delivered At</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shipments.map((shipment) => (
              <TableRow key={shipment.id}>
                <TableCell className="font-medium">#{shipment.id}</TableCell>
                <TableCell>#{shipment.orderId}</TableCell>
                <TableCell className="font-mono text-sm">
                  {shipment.trackingNumber || '-'}
                </TableCell>
                <TableCell>{shipment.carrier || '-'}</TableCell>
                <TableCell>
                  <OrderStatusBadge status={shipment.status} />
                </TableCell>
                <TableCell>
                  {shipment.shippedAt ? formatDate(shipment.shippedAt) : '-'}
                </TableCell>
                <TableCell>
                  {shipment.deliveredAt ? formatDate(shipment.deliveredAt) : '-'}
                </TableCell>
                <TableCell>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openUpdateDialog(shipment)}
                  >
                    <Pencil className="h-3 w-3 mr-1" /> Update
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog open={updateDialogOpen} onOpenChange={setUpdateDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Update Shipment #{selectedShipment?.id}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div>
              <Label>Status</Label>
              <Select value={newStatus} onValueChange={(v) => { if (v !== null) setNewStatus(v); }}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="Select status" />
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
              <Label>Tracking Number</Label>
              <Input
                className="mt-1.5"
                value={newTrackingNumber}
                onChange={(e) => setNewTrackingNumber(e.target.value)}
                placeholder="Enter tracking number"
              />
            </div>
            <Button
              className="w-full"
              disabled={!newStatus || updateMutation.isPending}
              onClick={() => updateMutation.mutate()}
            >
              {updateMutation.isPending ? 'Updating...' : 'Update Shipment'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
