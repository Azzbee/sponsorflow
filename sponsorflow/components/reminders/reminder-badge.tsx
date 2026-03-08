import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ReminderBadgeProps {
  count: number;
  variant?: 'overdue' | 'today' | 'upcoming';
  className?: string;
}

export function ReminderBadge({ count, variant = 'upcoming', className }: ReminderBadgeProps) {
  if (count === 0) return null;

  const variantStyles = {
    overdue: 'bg-red-500 text-white hover:bg-red-600',
    today: 'bg-blue-500 text-white hover:bg-blue-600',
    upcoming: 'bg-gray-500 text-white hover:bg-gray-600',
  };

  return (
    <Badge className={cn(variantStyles[variant], className)}>
      {count}
    </Badge>
  );
}
