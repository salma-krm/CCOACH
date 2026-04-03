import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { useChatStore } from '@/stores/chat.store';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Users, Package, FolderTree, BarChart3,
  User, UserCheck, ClipboardList, Video, MessageSquare, Dumbbell, Search
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

const adminNav = [
  { label: 'Tableau de bord', href: '/admin', icon: LayoutDashboard },
  { label: 'Utilisateurs', href: '/admin/users', icon: Users },
  { label: 'Produits', href: '/admin/products', icon: Package },
  { label: 'Catégories', href: '/admin/categories', icon: FolderTree },
  { label: 'Statistiques', href: '/admin/statistics', icon: BarChart3 },
];

const coachNav = [
  { label: 'Tableau de bord', href: '/coach', icon: LayoutDashboard },
  { label: 'Profil', href: '/coach/profile', icon: User },
  { label: 'Mes Clients', href: '/coach/clients', icon: UserCheck },
  { label: 'Programmes', href: '/coach/programs', icon: ClipboardList },
  { label: 'Vidéos', href: '/coach/videos', icon: Video },
  { label: 'Messages', href: '/coach/chat', icon: MessageSquare },
];

const clientNav = [
  { label: 'Tableau de bord', href: '/client', icon: LayoutDashboard },
  { label: 'Profil', href: '/client/profile', icon: User },
  { label: 'Trouver un Coach', href: '/client/coaches', icon: Search },
  { label: 'Mon Programme', href: '/client/program', icon: Dumbbell },
  { label: 'Vidéos', href: '/client/videos', icon: Video },
  { label: 'Messages', href: '/client/chat', icon: MessageSquare },
];

export function MobileNav({ onClose }: { onClose: () => void }) {
  const { pathname } = useLocation();
  const role = useAuthStore((s) => s.role);
  const unreadCount = useChatStore((s) => s.unreadCount);
  const navItems = role === 'ADMIN' ? adminNav : role === 'COACH' ? coachNav : clientNav;

  return (
    <div className="flex flex-col h-full">
      <div className="p-6">
        <Link to="/" onClick={onClose} className="flex items-center gap-2">
          <Dumbbell className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold text-foreground">GuideGym</span>
        </Link>
      </div>
      <Separator className="bg-sidebar-border" />
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const isChat = item.label === 'Messages';
          return (
            <Link
              key={item.href}
              to={item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
              {isChat && unreadCount > 0 && (
                <Badge className="ml-auto bg-primary text-primary-foreground text-xs px-1.5">
                  {unreadCount}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}