'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { getDaysRemainingInTrial, getTrialWarningLevel } from '@/lib/stripe/client-helpers';
import { AlertTriangle, Clock, Zap } from 'lucide-react';
import Link from 'next/link';

interface TrialBannerProps {
  trialEnd: Date;
}

export function TrialBanner({ trialEnd }: TrialBannerProps) {
  const daysRemaining = getDaysRemainingInTrial(trialEnd);
  const warningLevel = getTrialWarningLevel(daysRemaining);

  if (warningLevel === 'none') {
    return null;
  }

  const getBannerColor = () => {
    switch (warningLevel) {
      case 'expired':
        return 'bg-red-50 border-red-200';
      case 'urgent':
        return 'bg-orange-50 border-orange-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const getIcon = () => {
    switch (warningLevel) {
      case 'expired':
        return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'urgent':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'warning':
        return <Clock className="h-5 w-5 text-yellow-600" />;
      default:
        return <Zap className="h-5 w-5 text-blue-600" />;
    }
  };

  const getMessage = () => {
    if (warningLevel === 'expired') {
      return {
        title: 'Trial Expired',
        description: 'Your free trial has ended. Upgrade now to continue using SponsorFlow.',
      };
    }

    const dayText = daysRemaining === 1 ? 'day' : 'days';

    if (warningLevel === 'urgent') {
      return {
        title: `${daysRemaining} ${dayText} left in your trial`,
        description: 'Your trial is ending soon. Upgrade now to avoid any interruption.',
      };
    }

    return {
      title: `${daysRemaining} ${dayText} remaining in your trial`,
      description: 'Upgrade to a paid plan to unlock unlimited access.',
    };
  };

  const message = getMessage();

  return (
    <Alert className={`${getBannerColor()} border`}>
      <div className="flex items-start gap-3">
        {getIcon()}
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-gray-900">{message.title}</h4>
          <AlertDescription className="text-sm text-gray-700 mt-1">
            {message.description}
          </AlertDescription>
        </div>
        <Button asChild size="sm" className="shrink-0">
          <Link href="/settings/billing/upgrade">
            Upgrade Now
          </Link>
        </Button>
      </div>
    </Alert>
  );
}
