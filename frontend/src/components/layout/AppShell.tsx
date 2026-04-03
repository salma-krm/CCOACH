import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useState } from 'react';
import { ChangePasswordDialog } from '@/components/shared/ChangePasswordDialog';

export function AppShell() {
  const [showChangePw, setShowChangePw] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen">
        <Topbar onChangePassword={() => setShowChangePw(true)} />
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
      <ChangePasswordDialog open={showChangePw} onOpenChange={setShowChangePw} />
    </div>
  );
}
