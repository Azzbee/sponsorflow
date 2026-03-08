import { ActivityType } from '@/types/activity';
import {
  Mail,
  MailOpen,
  Phone,
  Calendar,
  FileText,
  TrendingUp,
  LucideIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ActivityIconProps {
  type: ActivityType;
  className?: string;
}

const iconMap: Record<ActivityType, LucideIcon> = {
  email_sent: Mail,
  email_received: MailOpen,
  call: Phone,
  meeting: Calendar,
  note: FileText,
  stage_change: TrendingUp,
};

const colorMap: Record<ActivityType, string> = {
  email_sent: 'bg-blue-100 text-blue-600',
  email_received: 'bg-green-100 text-green-600',
  call: 'bg-purple-100 text-purple-600',
  meeting: 'bg-orange-100 text-orange-600',
  note: 'bg-gray-100 text-gray-600',
  stage_change: 'bg-indigo-100 text-indigo-600',
};

export function ActivityIcon({ type, className }: ActivityIconProps) {
  const Icon = iconMap[type];
  const colorClass = colorMap[type];

  return (
    <div className={cn('p-2 rounded-full', colorClass, className)}>
      <Icon className="h-4 w-4" />
    </div>
  );
}
