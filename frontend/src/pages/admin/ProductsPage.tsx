import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { productService } from '@/services/product.service';
import { categoryService } from '@/services/category.service';
import { createProductSchema, type CreateProductForm } from '@/lib/validations';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchFilterBar } from '@/components/shared/SearchFilterBar';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StockIndicator } from '@/components/marketplace/StockIndicator';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import type { ProductResponse } from '@/types';

export function ProductsPage() {
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductResponse | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const qc = useQueryClient();

  const { data: products = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'products'],
    queryFn: productService.adminGetAll,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll,
  });

  const form = useForm<CreateProductForm>({
    resolver: zodResolver(createProductSchema) as any,
    defaultValues: { name: '', description: '', price: 0, imageUrl: '', initialStock: 0, lowStockThreshold: 5 },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateProductForm) => {
      if (editingProduct) {
        return productService.update(editingProduct.id, {
          name: data.name,
          description: data.description,
          price: data.price,
          imageUrl: data.imageUrl,
          categoryId: data.categoryId,
          stockQuantity: data.initialStock,
          lowStockThreshold: data.lowStockThreshold,
        });
      }
      return productService.create(data);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'inventory'] });
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'stats'] });
      qc.invalidateQueries({ queryKey: ['marketplace', 'products'] });
      toast.success(editingProduct ? 'Produit mis à jour' : 'Produit créé');
      closeForm();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => productService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] });
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'inventory'] });
      qc.invalidateQueries({ queryKey: ['admin', 'marketplace', 'stats'] });
      toast.success('Produit supprimé');
      setDeleteId(null);
    },
  });

  const openCreate = () => {
    setEditingProduct(null);
    setSelectedCategoryId('');
    form.reset({ name: '', description: '', price: 0, imageUrl: '', initialStock: 0, lowStockThreshold: 5 });
    setFormOpen(true);
  };

  const openEdit = (p: ProductResponse) => {
    setEditingProduct(p);
    setSelectedCategoryId(p.categoryId ? String(p.categoryId) : '');
    form.reset({
      name: p.name,
      description: p.description || '',
      price: p.price,
      imageUrl: p.imageUrl || '',
      categoryId: p.categoryId || undefined,
      initialStock: p.availableQuantity ?? 0,
      lowStockThreshold: p.lowStockThreshold ?? 5,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingProduct(null);
    setSelectedCategoryId('');
    form.reset();
  };

  const filtered = products.filter((p) =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<ProductResponse>[] = [
    { header: 'Nom', accessor: 'name' },
    { header: 'Prix', accessor: (r) => formatCurrency(r.price) },
    { header: 'Catégorie', accessor: (r) => r.categoryName || '-' },
    {
      header: 'Stock',
      accessor: (r) => r.availableQuantity !== undefined ? (
        <StockIndicator
          availableQuantity={r.availableQuantity}
          lowStockThreshold={r.lowStockThreshold}
        />
      ) : (
        <span className="text-xs text-muted-foreground">-</span>
      ),
    },
    { header: 'Statut', accessor: (r) => <StatusBadge status={r.active ? 'ACTIVE' : 'BLOCKED'} /> },
    {
      header: 'Actions',
      accessor: (r) => (
        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
          <Button size="sm" variant="ghost" onClick={() => openEdit(r)}><Pencil className="h-3 w-3" /></Button>
          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setDeleteId(r.id)}><Trash2 className="h-3 w-3" /></Button>
        </div>
      ),
    },
  ];

  if (isLoading) return <><PageHeader title="Produits" /><TableSkeleton /></>;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Produits" description={`${products.length} produits`} action={
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Ajouter un produit</Button>
      } />
      <SearchFilterBar searchValue={search} onSearchChange={setSearch} searchPlaceholder="Rechercher des produits..." />
      <DataTable columns={columns} data={filtered} />

      <Dialog open={formOpen} onOpenChange={(open) => { if (!open) closeForm(); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Modifier le produit' : 'Nouveau produit'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
            <div className="space-y-2">
              <Label>Nom *</Label>
              <Input {...form.register('name')} />
              {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register('description')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prix (DH) *</Label>
                <Input type="number" step="0.01" {...form.register('price')} />
                {form.formState.errors.price && <p className="text-sm text-destructive">{form.formState.errors.price.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Catégorie</Label>
                <Select
                  value={selectedCategoryId}
                  onValueChange={(v) => {
                    if (v !== null) {
                      setSelectedCategoryId(v);
                      form.setValue('categoryId', Number(v));
                    }
                  }}
                >
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>URL de l'image</Label>
              <Input {...form.register('imageUrl')} placeholder="https://..." />
            </div>

            <Separator />

            <div className="space-y-1">
              <div className="flex items-center gap-2 mb-3">
                <Package className="h-4 w-4 text-primary" />
                <Label className="text-sm font-semibold">Gestion du stock</Label>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm">{editingProduct ? 'Quantité en stock' : 'Stock initial'}</Label>
                  <Input
                    type="number"
                    min={0}
                    {...form.register('initialStock')}
                    placeholder="0"
                  />
                  {form.formState.errors.initialStock && (
                    <p className="text-sm text-destructive">{form.formState.errors.initialStock.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Seuil stock faible</Label>
                  <Input
                    type="number"
                    min={0}
                    {...form.register('lowStockThreshold')}
                    placeholder="5"
                  />
                  {form.formState.errors.lowStockThreshold && (
                    <p className="text-sm text-destructive">{form.formState.errors.lowStockThreshold.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={closeForm}>Annuler</Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Enregistrement...' : editingProduct ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Supprimer le produit"
        description="Êtes-vous sûr de vouloir supprimer ce produit ? Le stock associé sera également supprimé."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        confirmLabel="Supprimer"
        variant="destructive"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
