import { showErrorToast, showSuccessToast } from "@/providers/toast-provider";
import { extractApiMessage } from "@/utils/api-message";
import { isSuspensionError } from "@/lib/suspension";

export function showApiSuccessToast(
  data: unknown,
  fallback = "Operation completed successfully"
) {
  showSuccessToast(extractApiMessage(data, fallback));
}

export function showApiErrorToast(
  error: unknown,
  fallback = "Something went wrong. Please try again."
) {
  // The suspension dialog already explains this one.
  if (isSuspensionError(error)) return;
  showErrorToast(extractApiMessage(error, fallback));
}
