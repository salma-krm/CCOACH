import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { coachService } from '@/services/coach.service';
import { categoryService } from '@/services/category.service';
import { createVideoSchema, type CreateVideoForm } from '@/lib/validations';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Video, Trash2, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { VIDEO_TYPES } from '@/lib/constants';
import { toast } from 'sonner';

export function CoachVideosPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const qc = useQueryClient();

  const { data: videos = [], isLoading, error, refetch } = useQuery({
    queryKey: ['coach', 'videos'],
    queryFn: coachService.getVideos,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: categoryService.getAll,
  });

  const form = useForm<CreateVideoForm>({
    resolver: zodResolver(createVideoSchema) as any,
    defaultValues: { title: '', description: '', videoUrl: '', thumbnailUrl: '', videoType: 'FREE' },
  });

  const createMutation = useMutation({
    mutationFn: (data: CreateVideoForm) => coachService.createVideo(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coach', 'videos'] });
      toast.success('Vidéo ajoutée !');
      setFormOpen(false);
      form.reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Échec'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => coachService.deleteVideo(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coach', 'videos'] });
      toast.success('Vidéo supprimée');
      setDeleteId(null);
    },
  });

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Mes Vidéos"
        description={`${videos.length} vidéos`}
        action={<Button onClick={() => setFormOpen(true)}><Plus className="h-4 w-4 mr-2" /> Ajouter une vidéo</Button>}
      />
      {videos.length === 0 ? (
        <EmptyState icon={Video} title="Aucune vidéo pour le moment" description="Partagez des vidéos d'entraînement avec vos clients" action={
          <Button onClick={() => setFormOpen(true)}><Plus className="h-4 w-4 mr-2" /> Ajouter une vidéo</Button>
        } />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((video) => (
            <Card key={video.id} className="bg-card border-border hover:border-primary/30 transition-colors overflow-hidden">
              {video.thumbnailUrl && (
                <div className="aspect-video bg-muted overflow-hidden">
                  <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                </div>
              )}
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">{video.title}</h3>
                    {video.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{video.description}</p>}
                  </div>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(video.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <StatusBadge status={video.videoType} />
                  {video.categoryName && <span className="text-xs text-muted-foreground">{video.categoryName}</span>}
                </div>
                <p className="text-xs text-muted-foreground mt-2">{formatDate(video.createdAt)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Ajouter une vidéo</DialogTitle></DialogHeader>
          <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
            <div className="space-y-2">
              <Label>Titre</Label>
              <Input {...form.register('title')} />
              {form.formState.errors.title && <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register('description')} />
            </div>
            <div className="space-y-2">
              <Label>URL de la vidéo</Label>
              <Input placeholder="https://youtube.com/..." {...form.register('videoUrl')} />
              {form.formState.errors.videoUrl && <p className="text-sm text-destructive">{form.formState.errors.videoUrl.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>URL miniature</Label>
              <Input {...form.register('thumbnailUrl')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select defaultValue="FREE" onValueChange={(v) => { if (v !== null) form.setValue('videoType', v as any); }}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {VIDEO_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Catégorie</Label>
                <Select onValueChange={(v) => { if (v !== null) form.setValue('categoryId', Number(v)); }}>
                  <SelectTrigger><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'Ajout...' : 'Ajouter la vidéo'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Supprimer la vidéo"
        description="Êtes-vous sûr de vouloir supprimer cette vidéo ?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        confirmLabel="Supprimer"
        variant="destructive"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}