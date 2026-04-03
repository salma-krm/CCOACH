import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';
import { useChatStore } from '@/stores/chat.store';
import { useCartStore } from '@/stores/cart.store';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Users, Package, FolderTree, BarChart3,
  User, UserCheck, ClipboardList, Video, MessageSquare, Dumbbell,
  Search, Crown, ShoppingBag, ShoppingCart, Store,
  CreditCard, Truck
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

const adminNav = [
  { label: 'Tableau de bord', href: '/admin', icon: LayoutDashboard },
  { label: 'Utilisateurs', href: '/admin/users', icon: Users },
  { label: 'Produits', href: '/admin/products', icon: Package },
  { label: 'Catégories', href: '/admin/categories', icon: FolderTree },
  { label: 'Statistiques', href: '/admin/statistics', icon: BarChart3 },
];

const adminMarketplaceNav = [
  { label: 'Aperçu', href: '/admin/marketplace', icon: Store },
  { label: 'Commandes', href: '/admin/marketplace/orders', icon: ShoppingBag },
  { label: 'Paiements', href: '/admin/marketplace/payments', icon: CreditCard },
  { label: 'Livraisons', href: '/admin/marketplace/shipments', icon: Truck },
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

const clientMarketplaceNav = [
  { label: 'Boutique', href: '/client/shop', icon: ShoppingCart },
  { label: 'Mes Commandes', href: '/client/orders', icon: ShoppingBag },
];

export function Sidebar() {
  const { pathname } = useLocation();
  const role = useAuthStore((s) => s.role);
  const unreadCount = useChatStore((s) => s.unreadCount);
  const cartItemCount = useCartStore((s) => s.totalItems());

  const navItems = role === 'ADMIN' ? adminNav : role === 'COACH' ? coachNav : clientNav;
  const marketplaceItems = role === 'ADMIN' ? adminMarketplaceNav : role === 'CLIENT' ? clientMarketplaceNav : [];

  const renderNavItem = (item: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }) => {
    const isActive = pathname === item.href || (item.href !== '/' + (role?.toLowerCase() ?? '') && pathname.startsWith(item.href));
    const isChat = item.label === 'Messages';
    const isShop = item.label === 'Boutique';
    return (
      <Link
        key={item.href}
        to={item.href}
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
          <Badge className="ml-auto bg-primary text-primary-foreground text-xs px-1.5 py-0.5">
            {unreadCount}
          </Badge>
        )}
        {isShop && cartItemCount > 0 && (
          <Badge className="ml-auto bg-primary text-primary-foreground text-xs px-1.5 py-0.5">
            {cartItemCount}
          </Badge>
        )}
      </Link>
    );
  };

  return (
    <aside className="hidden lg:flex w-64 flex-col bg-sidebar border-r border-sidebar-border h-screen sticky top-0">
      <div className="p-6">
        <Link to="/" className="flex items-center gap-2">
          <Dumbbell className="h-8 w-8 text-primary" />
          <span className="text-xl font-bold text-foreground">GuideGym</span>
        </Link>
      </div>
      <Separator className="bg-sidebar-border" />
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navItems.map(renderNavItem)}
        </nav>

        {marketplaceItems.length > 0 && (
          <>
            <Separator className="my-4 bg-sidebar-border" />
            <p className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Marketplace
            </p>
            <nav className="space-y-1">
              {marketplaceItems.map(renderNavItem)}
            </nav>
          </>
        )}
      </ScrollArea>
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Crown className="h-4 w-4 text-primary" />
          <span>GuideGym Pro</span>
        </div>
      </div>
    </aside>
  );
}