import { useQuery } from '@tanstack/react-query';
import { adminService } from '@/services/admin.service';
import { StatCard } from '@/components/shared/StatCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { PageSkeleton } from '@/components/shared/LoadingSkeleton';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, UserCheck, Dumbbell, Video, Package, MessageSquare, CreditCard, BarChart3 } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const COLORS = ['#84cc16', '#22d3ee', '#a78bfa', '#f97316', '#ec4899'];

export function AdminDashboard() {
  const { data: stats, isLoading, error, refetch } = useQuery({
    queryKey: ['admin', 'statistics'],
    queryFn: adminService.getStatistics,
  });

  if (isLoading) return <PageSkeleton />;
  if (error) return <ErrorState onRetry={refetch} />;
  if (!stats) return null;

  const barData = [
    { name: 'Coaches', value: stats.totalCoaches },
    { name: 'Clients', value: stats.totalClients },
    { name: 'Programmes', value: stats.totalPrograms },
    { name: 'Vidéos', value: stats.totalVideos },
    { name: 'Produits', value: stats.totalProducts },
  ];

  const pieData = [
    { name: 'Coaches', value: stats.totalCoaches },
    { name: 'Clients', value: stats.totalClients },
  ];

  return (
    <div>
      <PageHeader title="Tableau de bord Admin" description="Vue d'ensemble de la plateforme" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total utilisateurs" value={stats.totalUsers} icon={Users} />
        <StatCard title="Coaches" value={stats.totalCoaches} icon={UserCheck} />
        <StatCard title="Clients" value={stats.totalClients} icon={Users} />
        <StatCard title="Abonnements" value={stats.activeSubscriptions} icon={CreditCard} />
        <StatCard title="Programmes" value={stats.totalPrograms} icon={Dumbbell} />
        <StatCard title="Vidéos" value={stats.totalVideos} icon={Video} />
        <StatCard title="Produits" value={stats.totalProducts} icon={Package} />
        <StatCard title="Messages" value={stats.totalMessages} icon={MessageSquare} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Vue d'ensemble
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e2e2e" />
                <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} />
                <YAxis stroke="#a1a1aa" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: '#1e1e1e', border: '1px solid #2e2e2e', borderRadius: '8px' }}
                  labelStyle={{ color: '#fafafa' }}
                />
                <Bar dataKey="value" fill="#84cc16" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Répartition des utilisateurs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e1e1e', border: '1px solid #2e2e2e', borderRadius: '8px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
