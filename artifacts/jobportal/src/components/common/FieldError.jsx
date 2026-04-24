import { AlertCircle } from "lucide-react";

export default function FieldError({ message }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-1.5 flex items-start gap-1.5 text-xs font-medium text-destructive"
    >
      <AlertCircle className="h-3.5 w-3.5 mt-px flex-shrink-0" />
      <span>{message}</span>
    </p>
  );
}
