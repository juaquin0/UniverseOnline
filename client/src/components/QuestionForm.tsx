import { useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertQuestionSchema, CHEMISTRY_TOPICS } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface QuestionFormProps {
  onQuestionSubmitted: (questionId: number) => void;
}

const formSchema = insertQuestionSchema.extend({
  topic: z.string().min(1, "Please select a topic"),
});

type FormValues = z.infer<typeof formSchema>;

const QuestionForm: React.FC<QuestionFormProps> = ({ onQuestionSubmitted }) => {
  const { toast } = useToast();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      userId: 1, // Default to first user
      text: "",
      topic: "Any topic",
    },
  });

  const { mutate: submitQuestion, isPending } = useMutation({
    mutationFn: async (data: FormValues) => {
      const response = await apiRequest("POST", "/api/questions", data);
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Question submitted",
        description: "Your question has been submitted successfully.",
      });
      onQuestionSubmitted(data.id);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit question",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (values: FormValues) => {
    submitQuestion(values);
  };

  return (
    <div className="bg-white shadow-sm rounded-lg overflow-hidden">
      <div className="px-6 py-5 border-b border-neutral-200">
        <h2 className="text-xl font-semibold text-neutral-800">
          Ask Your Chemistry Question
        </h2>
        <p className="mt-1 text-sm text-neutral-600">
          Type your chemistry question and get hints from the internet
        </p>
      </div>

      <div className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-neutral-700">
                    Your Question
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="E.g., What is the difference between an atom and a molecule?"
                      className="mt-1 shadow-sm focus:ring-primary focus:border-primary block w-full sm:text-sm border-neutral-300 rounded-md"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="block text-sm font-medium text-neutral-700">
                    Topic (Optional)
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="mt-1 w-full">
                        <SelectValue placeholder="Select a topic" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CHEMISTRY_TOPICS.map((topic) => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={isPending}
                className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                {isPending ? "Submitting..." : "Submit Question"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default QuestionForm;
