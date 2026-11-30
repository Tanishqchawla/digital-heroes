
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CheckCircle2,
  XCircle,
  Info,
  AlertTriangle,
  X,
} from "lucide-react";

const NotificationContext = createContext(null);

const notificationConfig = {
  success: {
    icon: CheckCircle2,
    iconColor: "text-[#6B9B38]",
    borderColor: "border-l-[#8AA93B]",
    title: "Success",
  },
  error: {
    icon: XCircle,
    iconColor: "text-red-500",
    borderColor: "border-l-red-500",
    title: "Error",
  },
  info: {
    icon: Info,
    iconColor: "text-blue-500",
    borderColor: "border-l-blue-500",
    title: "Information",
  },
  warning: {
    icon: AlertTriangle,
    iconColor: "text-amber-500",
    borderColor: "border-l-amber-500",
    title: "Warning",
  },
};

function NotificationItem({ notification, onDismiss }) {
  const config =
    notificationConfig[notification.type] ||
    notificationConfig.info;

  const Icon = config.icon;

  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, notification.duration);

    return () => clearTimeout(timer);
  }, [notification, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`
        pointer-events-auto
        flex items-start gap-3
        w-full max-w-[380px]
        rounded-xl border border-[#E6E8E1]
        border-l-4 ${config.borderColor}
        bg-white p-4
        shadow-[0_8px_30px_rgba(0,0,0,0.10)]
        animate-in slide-in-from-right-5 fade-in duration-200
      `}
    >
      <Icon
        size={21}
        className={`${config.iconColor} mt-0.5 shrink-0`}
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#171C16]">
          {notification.title || config.title}
        </p>

        <p className="mt-1 text-sm leading-5 text-[#697067]">
          {notification.message}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onDismiss(notification.id)}
        className="shrink-0 rounded-md p-1 text-[#92978E] transition hover:bg-[#F3F4EF] hover:text-[#171C16]"
        aria-label="Dismiss notification"
      >
        <X size={17} />
      </button>
    </div>
  );
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);

  const dismiss = useCallback((id) => {
    setNotifications((current) =>
      current.filter((item) => item.id !== id)
    );
  }, []);

  const notify = useCallback(
    (message, type = "info", options = {}) => {
      const id = `${Date.now()}-${Math.random()}`;

      const notification = {
        id,
        message,
        type,
        title: options.title,
        duration: options.duration ?? 3500,
      };

      setNotifications((current) => [
        ...current.slice(-3),
        notification,
      ]);

      return id;
    },
    []
  );

const api = useMemo(
  () => ({
    success: (message, options) =>
      notify(message, "success", options),

    error: (message, options) =>
      notify(message, "error", options),

    info: (message, options) =>
      notify(message, "info", options),

    warning: (message, options) =>
      notify(message, "warning", options),

    dismiss,
  }),
  [notify, dismiss]
);

  return (
    <NotificationContext.Provider value={api}>
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-[9999] flex w-[calc(100%-2rem)] max-w-[380px] flex-col gap-3">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onDismiss={dismiss}
          />
        ))}
      </div>
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotification must be used inside NotificationProvider"
    );
  }

  return context;
}
