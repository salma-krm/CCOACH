import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { categoryService } from '@/services/category.service';
import { createCategorySchema, type CreateCategoryForm } from '@/lib/validations';
import { PageHeader } from '@/components/shared/PageHeader';
import { DataTable, type Column } from '@/components/shared/DataTable';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { CategoryResponse } from '@/types';

export function CategoriesPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryResponse | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const qc = useQueryClient();

  const { data: categories = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: categoryService.adminGetAll,
  });

  const form = useForm<CreateCategoryForm>({
    resolver: zodResolver(createCategorySchema) as any,
    defaultValues: { name: '', description: '' },
  });

  const saveMutation = useMutation({
    mutationFn: (data: CreateCategoryForm) => editing
      ? categoryService.update(editing.id, data)
      : categoryService.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'categories'] });
      toast.success(editing ? 'Catégorie mise à jour' : 'Catégorie créée');
      closeForm();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => categoryService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'categories'] });
      toast.success('Catégorie supprimée');
      setDeleteId(null);
    },
  });

  const openCreate = () => { setEditing(null); form.reset({ name: '', description: '' }); setFormOpen(true); };
  const openEdit = (c: CategoryResponse) => { setEditing(c); form.reset({ name: c.name, description: c.description || '' }); setFormOpen(true); };
  const closeForm = () => { setFormOpen(false); setEditing(null); form.reset(); };

  const columns: Column<CategoryResponse>[] = [
    { header: 'Nom', accessor: 'name' },
    { header: 'Description', accessor: (r) => r.description || '-' },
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

  if (isLoading) return <><PageHeader title="Catégories" /><TableSkeleton /></>;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader title="Catégories" description={`${categories.length} catégories`} action={
        <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Ajouter une catégorie</Button>
      } />
      <DataTable columns={columns} data={categories} />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</DialogTitle></DialogHeader>
          <form onSubmit={form.handleSubmit((data) => saveMutation.mutate(data))} className="space-y-4">
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input {...form.register('name')} />
              {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register('description')} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeForm}>Annuler</Button>
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Enregistrement...' : editing ? 'Mettre à jour' : 'Créer'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Supprimer la catégorie"
        description="Cela supprimera la catégorie. Les produits de cette catégorie ne seront pas affectés."
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        confirmLabel="Supprimer"
        variant="destructive"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}