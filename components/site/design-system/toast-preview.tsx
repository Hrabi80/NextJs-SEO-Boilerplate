"use client";

import { CSButton } from "@/components/ui";
import { Group } from "@/components/ui/layout";
import { useToast } from "@/components/ui/toast";

/** Design-system preview: triggers each toast variant. Real callers pass translated text. */
export function ToastPreview() {
  const toast = useToast();
  return (
    <Group gap="sm" data-testid="toast-preview">
      <CSButton
        variant="secondary"
        onClick={() =>
          toast.success({ title: "Message received", description: "Our team will get back to you within two business days." })
        }
      >
        Success toast
      </CSButton>
      <CSButton variant="secondary" onClick={() => toast.error({ title: "Something went wrong", description: "Please try again or email us." })}>
        Error toast (stays)
      </CSButton>
      <CSButton variant="secondary" onClick={() => toast.warning({ title: "Connection is slow", description: "Sending may take a little longer." })}>
        Warning toast
      </CSButton>
      <CSButton variant="secondary" onClick={() => toast.info({ title: "Draft saved" })}>
        Info toast
      </CSButton>
      <CSButton variant="secondary" onClick={() => toast.success({ title: "Quick confirmation", duration: 1500 })}>
        Short toast (1.5 s)
      </CSButton>
      <CSButton
        variant="secondary"
        onClick={() => toast.info({ title: "تم حفظ المسودة", description: "يمكنك متابعة التعديل في أي وقت." })}
      >
        Arabic content
      </CSButton>
    </Group>
  );
}
