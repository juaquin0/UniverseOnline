import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { insertProfessorRequestSchema } from "@shared/schema";
import { User } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";

interface ProfessorFeedbackModalProps {
  questionId: number;
  onClose: () => void;
}

const formSchema = insertProfessorRequestSchema.extend({
  description: z.string().min(10, "Please provide more details about what you're finding difficult"),
});

type FormValues = z.infer<typeof formSchema>;

const ProfessorFeedbackModal: React.FC<ProfessorFeedbackModalProps> = ({
  questionId,
  onClose,
}) => {
  const { toast } = useToast();
  const [open, setOpen] = useState(true);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: 1, // Default user ID
      questionId,
      description: "",
      anonymous: false,
    },
  });

  const { mutate: submitRequest, isPending } = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await apiRequest("POST", "/api/professor-requests", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Request sent",
        description: "Your request has been sent to your professor.",
      });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send request",
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setOpen(false);
    onClose();
  };

  const onSubmit = (values: FormValues) => {
    submitRequest(values);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-primary-light text-primary sm:mx-0 sm:h-10 sm:w-10">
            <User className="h-6 w-6" />
          </div>
          <DialogTitle className="text-lg font-medium text-neutral-900">
            Request Professor Assistance
          </DialogTitle>
          <DialogDescription className="text-sm text-neutral-500">
            If you're still having trouble understanding this concept, you can request
            assistance from your professor. Provide a brief explanation of what you're finding
            difficult.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>What are you finding difficult?</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="I understand the basic definition but I'm confused about how electrons are shared in molecules..."
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="anonymous"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md p-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Submit anonymously</FormLabel>
                    <FormDescription>
                      Your professor won't see your name if checked
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <DialogFooter className="sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                onClick={handleClose}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Sending..." : "Send Request"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProfessorFeedbackModal;
