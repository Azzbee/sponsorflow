'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Building2, Mail, Kanban } from 'lucide-react';
import Link from 'next/link';

export function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common tasks and shortcuts</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="h-auto flex-col gap-2 py-4" asChild>
            <Link href="/pipeline">
              <Plus className="h-5 w-5" />
              <span className="text-sm font-medium">New Deal</span>
            </Link>
          </Button>

          <Button variant="outline" className="h-auto flex-col gap-2 py-4" asChild>
            <Link href="/companies">
              <Building2 className="h-5 w-5" />
              <span className="text-sm font-medium">New Company</span>
            </Link>
          </Button>

          <Button variant="outline" className="h-auto flex-col gap-2 py-4">
            <Mail className="h-5 w-5" />
            <span className="text-sm font-medium">Send Email</span>
          </Button>

          <Button variant="outline" className="h-auto flex-col gap-2 py-4" asChild>
            <Link href="/pipeline">
              <Kanban className="h-5 w-5" />
              <span className="text-sm font-medium">View Pipeline</span>
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
