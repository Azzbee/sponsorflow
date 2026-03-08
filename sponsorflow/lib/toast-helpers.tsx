import { toast } from 'sonner';
import { CheckCircle2, XCircle, AlertCircle, Info } from 'lucide-react';

export const toastHelpers = {
  success: (message: string, description?: string) => {
    return toast.success(message, {
      description,
      icon: <CheckCircle2 className="h-5 w-5" />,
      duration: 3000,
    });
  },

  error: (message: string, description?: string) => {
    return toast.error(message, {
      description,
      icon: <XCircle className="h-5 w-5" />,
      duration: 5000,
    });
  },

  warning: (message: string, description?: string) => {
    return toast.warning(message, {
      description,
      icon: <AlertCircle className="h-5 w-5" />,
      duration: 4000,
    });
  },

  info: (message: string, description?: string) => {
    return toast.info(message, {
      description,
      icon: <Info className="h-5 w-5" />,
      duration: 3000,
    });
  },

  promise: <T,>(
    promise: Promise<T>,
    messages: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
    }
  ) => {
    return toast.promise(promise, {
      loading: messages.loading,
      success: messages.success,
      error: messages.error,
    });
  },

  custom: (message: string, options?: {
    description?: string;
    duration?: number;
    action?: {
      label: string;
      onClick: () => void;
    };
  }) => {
    return toast(message, {
      description: options?.description,
      duration: options?.duration ?? 3000,
      action: options?.action,
    });
  },
};

// Usage examples:
// toastHelpers.success('Deal created', 'Your sponsorship deal has been created successfully');
// toastHelpers.error('Failed to save', 'Please try again or contact support');
// toastHelpers.promise(saveDeal(), {
//   loading: 'Saving deal...',
//   success: 'Deal saved!',
//   error: 'Failed to save deal'
// });
