import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { coachService } from '@/services/coach.service';
import { categoryService } from '@/services/category.service';
import { uploadService } from '@/services/upload.service';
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
import { Plus, Video, Trash2, Pencil, Upload, Link, Loader2, Play } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { VIDEO_TYPES } from '@/lib/constants';
import { toast } from 'sonner';
import type { VideoResponse } from '@/types';

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return match ? match[1] : null;
}

function getVideoPreview(video: VideoResponse): { type: 'img' | 'video' | 'none'; src: string } {
  if (video.thumbnailUrl) return { type: 'img', src: video.thumbnailUrl };
  const ytId = getYouTubeId(video.videoUrl);
  if (ytId) return { type: 'img', src: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` };
  if (video.videoUrl) return { type: 'video', src: video.videoUrl + '#t=0.5' };
  return { type: 'none', src: '' };
}

export function CoachVideosPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<VideoResponse | null>(null);
  const [editingVideo, setEditingVideo] = useState<VideoResponse | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [videoSource, setVideoSource] = useState<'url' | 'upload'>('url');
  const [uploading, setUploading] = useState(false);
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const videoFileRef = useRef<HTMLInputElement>(null);
  const thumbnailFileRef = useRef<HTMLInputElement>(null);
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

  const openCreate = () => {
    setEditingVideo(null);
    setVideoSource('url');
    form.reset({ title: '', description: '', videoUrl: '', thumbnailUrl: '', videoType: 'FREE' });
    setFormOpen(true);
  };

  const openEdit = (video: VideoResponse) => {
    setEditingVideo(video);
    setVideoSource('url');
    form.reset({
      title: video.title,
      description: video.description || '',
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl || '',
      videoType: video.videoType as 'FREE' | 'PREMIUM',
      categoryId: video.categoryId,
    });
    setFormOpen(true);
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadService.upload(file);
      form.setValue('videoUrl', url);
      toast.success('Video uploadee !');
    } catch {
      toast.error("Echec de l'upload");
    } finally {
      setUploading(false);
    }
  };

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setThumbnailUploading(true);
    try {
      const url = await uploadService.upload(file);
      form.setValue('thumbnailUrl', url);
      toast.success('Miniature uploadee !');
    } catch {
      toast.error("Echec de l'upload");
    } finally {
      setThumbnailUploading(false);
    }
  };

  const createMutation = useMutation({
    mutationFn: (data: CreateVideoForm) => coachService.createVideo(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coach', 'videos'] });
      toast.success('Video ajoutee !');
      setFormOpen(false);
      form.reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Echec'),
  });

  const updateMutation = useMutation({
    mutationFn: (data: CreateVideoForm) => coachService.updateVideo(editingVideo!.id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coach', 'videos'] });
      toast.success('Video mise a jour !');
      setFormOpen(false);
      setEditingVideo(null);
      form.reset();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || 'Echec'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => coachService.deleteVideo(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['coach', 'videos'] });
      toast.success('Video supprimee');
      setDeleteId(null);
    },
  });

  const handleSubmit = (data: CreateVideoForm) => {
    const cleaned = {
      ...data,
      description: data.description || undefined,
      thumbnailUrl: data.thumbnailUrl || undefined,
      categoryId: data.categoryId && !isNaN(data.categoryId) ? data.categoryId : undefined,
    };
    if (editingVideo) {
      updateMutation.mutate(cleaned);
    } else {
      createMutation.mutate(cleaned);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;

  return (
    <div>
      <PageHeader
        title="Mes Videos"
        description={`${videos.length} videos`}
        action={<Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Ajouter une video</Button>}
      />
      {videos.length === 0 ? (
        <EmptyState icon={Video} title="Aucune video pour le moment" description="Partagez des videos d'entrainement avec vos clients" action={
          <Button onClick={openCreate}><Plus className="h-4 w-4 mr-2" /> Ajouter une video</Button>
        } />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((video) => {
            const preview = getVideoPreview(video);
            return (
            <Card key={video.id} className="bg-card border-border hover:border-primary/30 transition-colors overflow-hidden">
              <div className="aspect-video bg-black relative overflow-hidden">
                {preview.type === 'img' ? (
                  <img src={preview.src} alt={video.title} className="w-full h-full object-cover" />
                ) : preview.type === 'video' ? (
                  <video src={preview.src} muted preload="metadata" className="w-full h-full object-cover pointer-events-none" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <Video className="h-10 w-10 text-muted-foreground" />
                  </div>
                )}
                <button
                  className="absolute inset-0 bg-black/20 hover:bg-black/40 flex items-center justify-center transition-colors"
                  onClick={() => setPlayingVideo(video)}
                >
                  <div className="h-14 w-14 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center shadow-lg transition-colors">
                    <Play className="h-6 w-6 text-primary-foreground ml-0.5" />
                  </div>
                </button>
              </div>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium">{video.title}</h3>
                    {video.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{video.description}</p>}
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEdit(video)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" onClick={() => setDeleteId(video.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <StatusBadge status={video.videoType} />
                  {video.categoryName && <span className="text-xs text-muted-foreground">{video.categoryName}</span>}
                </div>
                <p className="text-xs text-muted-foreground mt-2">{formatDate(video.createdAt)}</p>
              </CardContent>
            </Card>
            );
          })}
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={(open) => { setFormOpen(open); if (!open) setEditingVideo(null); }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingVideo ? 'Modifier la video' : 'Ajouter une video'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Titre</Label>
              <Input {...form.register('title')} />
              {form.formState.errors.title && <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea {...form.register('description')} />
            </div>

            {/* Video source toggle */}
            <div className="space-y-3">
              <Label>Source de la video</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={videoSource === 'url' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setVideoSource('url')}
                >
                  <Link className="h-4 w-4 mr-2" /> Lien URL
                </Button>
                <Button
                  type="button"
                  variant={videoSource === 'upload' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setVideoSource('upload')}
                >
                  <Upload className="h-4 w-4 mr-2" /> Telecharger
                </Button>
              </div>

              {videoSource === 'url' ? (
                <div className="space-y-2">
                  <Input placeholder="https://youtube.com/..." {...form.register('videoUrl')} />
                  {form.formState.errors.videoUrl && <p className="text-sm text-destructive">{form.formState.errors.videoUrl.message}</p>}
                </div>
              ) : (
                <div className="space-y-2">
                  <input
                    ref={videoFileRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={handleVideoUpload}
                  />
                  <div
                    className="border-2 border-dashed border-border rounded-lg p-6 text-center cursor-pointer hover:border-primary/50 transition-colors"
                    onClick={() => videoFileRef.current?.click()}
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-8 w-8 text-primary animate-spin" />
                        <p className="text-sm text-muted-foreground">Upload en cours...</p>
                      </div>
                    ) : form.watch('videoUrl') && !form.watch('videoUrl').startsWith('http') ? (
                      <div className="flex flex-col items-center gap-2">
                        <Video className="h-8 w-8 text-primary" />
                        <p className="text-sm text-primary font-medium">Video uploadee</p>
                        <p className="text-xs text-muted-foreground">Cliquer pour changer</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="h-8 w-8 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">Cliquer pour telecharger une video</p>
                        <p className="text-xs text-muted-foreground">MP4, MOV, AVI (max 500MB)</p>
                      </div>
                    )}
                  </div>
                  {form.formState.errors.videoUrl && <p className="text-sm text-destructive">{form.formState.errors.videoUrl.message}</p>}
                </div>
              )}
            </div>

            {/* Thumbnail */}
            <div className="space-y-2">
              <Label>Miniature</Label>
              <div className="flex gap-2">
                <Input placeholder="URL miniature ou telecharger..." {...form.register('thumbnailUrl')} className="flex-1" />
                <input
                  ref={thumbnailFileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleThumbnailUpload}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => thumbnailFileRef.current?.click()}
                  disabled={thumbnailUploading}
                >
                  {thumbnailUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  value={form.watch('videoType')}
                  onValueChange={(v) => { if (v !== null) form.setValue('videoType', v as any); }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {VIDEO_TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Categorie</Label>
                <Select
                  value={form.watch('categoryId')?.toString() ?? ''}
                  onValueChange={(v) => { if (v !== null) form.setValue('categoryId', Number(v)); }}
                >
                  <SelectTrigger><SelectValue placeholder="Selectionner" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => { setFormOpen(false); setEditingVideo(null); }}>Annuler</Button>
              <Button type="submit" disabled={isSaving || uploading}>
                {isSaving ? (editingVideo ? 'Mise a jour...' : 'Ajout...') : (editingVideo ? 'Mettre a jour' : 'Ajouter la video')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Video Player Modal */}
      <Dialog open={!!playingVideo} onOpenChange={(open) => { if (!open) setPlayingVideo(null); }}>
        <DialogContent className="max-w-6xl p-0 overflow-hidden">
          {playingVideo && (() => {
            const ytId = getYouTubeId(playingVideo.videoUrl);
            if (ytId) {
              return (
                <div className="aspect-video">
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}?autoplay=1`}
                    className="w-full h-full"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                  />
                </div>
              );
            }
            return (
              <div className="aspect-video bg-black">
                <video
                  src={playingVideo.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full"
                  onError={() => {
                    window.open(playingVideo.videoUrl, '_blank');
                    setPlayingVideo(null);
                  }}
                />
              </div>
            );
          })()}
          <div className="p-4">
            <h2 className="text-lg font-semibold">{playingVideo?.title}</h2>
            {playingVideo?.description && <p className="text-sm text-muted-foreground mt-1">{playingVideo.description}</p>}
            <div className="flex items-center gap-2 mt-2">
              {playingVideo && <StatusBadge status={playingVideo.videoType} />}
              {playingVideo?.categoryName && <span className="text-sm text-muted-foreground">{playingVideo.categoryName}</span>}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Supprimer la video"
        description="Etes-vous sur de vouloir supprimer cette video ?"
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        confirmLabel="Supprimer"
        variant="destructive"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
