import { Activity } from '@/types/activity';
import { ActivityIcon } from './activity-icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { formatDistanceToNow } from '@/lib/utils';

interface ActivityItemProps {
  activity: Activity;
}

export function ActivityItem({ activity }: ActivityItemProps) {
  const getActivityTitle = () => {
    switch (activity.type) {
      case 'email_sent':
        return 'Email sent';
      case 'email_received':
        return 'Email received';
      case 'call':
        return 'Phone call';
      case 'meeting':
        return 'Meeting';
      case 'note':
        return 'Note added';
      case 'stage_change':
        return 'Stage changed';
      default:
        return 'Activity';
    }
  };

  const renderMetadata = () => {
    if (!activity.metadata) return null;

    const items = [];

    if (activity.metadata.duration) {
      items.push(`${activity.metadata.duration} min`);
    }

    if (activity.metadata.from_stage && activity.metadata.to_stage) {
      items.push(
        `${activity.metadata.from_stage} → ${activity.metadata.to_stage}`
      );
    }

    if (activity.metadata.attendees && activity.metadata.attendees.length > 0) {
      items.push(`${activity.metadata.attendees.length} attendees`);
    }

    if (items.length === 0) return null;

    return (
      <div className="flex gap-2 mt-1 text-xs text-muted-foreground">
        {items.map((item, index) => (
          <span key={index} className="flex items-center gap-1">
            {index > 0 && <span>•</span>}
            {item}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="flex gap-3 py-3">
      <ActivityIcon type={activity.type} className="shrink-0" />

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="text-sm font-medium">{getActivityTitle()}</p>
            <p className="text-sm font-semibold mt-0.5">{activity.subject}</p>
            {activity.body && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {activity.body}
              </p>
            )}
            {renderMetadata()}
          </div>
        </div>

        <div className="flex items-center gap-2 mt-2">
          <Avatar className="h-5 w-5">
            <AvatarImage src={activity.user.avatar} />
            <AvatarFallback className="text-xs">
              {activity.user.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground">
            {activity.user.name} • {formatDistanceToNow(activity.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
}
