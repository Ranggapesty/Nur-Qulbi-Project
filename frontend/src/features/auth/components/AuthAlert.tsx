import { ReactNode } from "react";
import { StatusAlert, StatusAlertTone } from "@/components/molecules/StatusAlert";
import { cn } from "@/lib/utils";

interface AuthAlertProps {
  tone?: StatusAlertTone;
  children: ReactNode;
  className?: string;
}

export function AuthAlert({ className, ...props }: AuthAlertProps) {
  return <StatusAlert className={cn("mb-4", className)} {...props} />;
}
