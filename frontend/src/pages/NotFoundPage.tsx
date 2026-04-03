import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dumbbell } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
      <Dumbbell className="h-16 w-16 text-primary mb-4" />
      <h1 className="text-6xl font-bold text-foreground mb-2">404</h1>
      <p className="text-muted-foreground mb-8">Page non trouvée</p>
      <Link to="/">
        <Button>Retour à l'accueil</Button>
      </Link>
    </div>
  );
}