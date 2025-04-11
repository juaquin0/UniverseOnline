import { useState } from 'react';
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, School, BookOpen, Users } from "lucide-react";

type Class = {
  id: number;
  name: string;
  description: string | null;
  code: string;
  professorId: number;
  createdAt: Date;
};

type Enrollment = {
  id: number;
  studentId: number;
  classId: number;
  createdAt: Date;
  class: Class;
};

type TopicRequest = {
  id: number;
  studentId: number;
  professorId: number; 
  topic: string;
  description: string;
  resolved: boolean;
  createdAt: Date;
};

export default function ClassEnrollment() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [classCode, setClassCode] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newDescription, setNewDescription] = useState('');

  // Get enrolled classes
  const { data: enrollments, isLoading: isLoadingEnrollments } = useQuery<Enrollment[]>({
    queryKey: ['/api/classes'],
    enabled: !!user && !user.isProf,
  });

  // Get created classes (for professors)
  const { data: classes, isLoading: isLoadingClasses } = useQuery<Class[]>({
    queryKey: ['/api/classes'],
    enabled: !!user && user.isProf,
  });

  // Create class mutation (for professors)
  const createClassMutation = useMutation({
    mutationFn: async (classData: { name: string; description: string }) => {
      const res = await apiRequest('POST', '/api/classes', classData);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Class created!",
        description: "Your new class has been created.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/classes'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error creating class",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  // Enroll in a class mutation
  const enrollMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await apiRequest('POST', '/api/enroll', { classCode: code });
      return await res.json();
    },
    onSuccess: () => {
      setClassCode('');
      toast({
        title: "Enrolled!",
        description: "You've been enrolled in the class.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/classes'] });
    },
    onError: (error: any) => {
      toast({
        title: "Enrollment error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  // Create topic request mutation
  const createTopicRequestMutation = useMutation({
    mutationFn: async (requestData: { professorId: number; topic: string; description: string }) => {
      const res = await apiRequest('POST', '/api/topic-requests', requestData);
      return await res.json();
    },
    onSuccess: () => {
      setNewTopic('');
      setNewDescription('');
      toast({
        title: "Request sent!",
        description: "Your topic request has been sent to the professor.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Request error",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  const handleEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classCode) {
      toast({
        title: "Class code required",
        description: "Please enter a class code to enroll",
        variant: "destructive",
      });
      return;
    }
    enrollMutation.mutate(classCode);
  };

  const handleTopicRequest = (e: React.FormEvent, professorId: number) => {
    e.preventDefault();
    if (!newTopic || !newDescription) {
      toast({
        title: "Missing information",
        description: "Please provide both a topic and description",
        variant: "destructive",
      });
      return;
    }
    
    createTopicRequestMutation.mutate({
      professorId,
      topic: newTopic,
      description: newDescription
    });
  };

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const name = formData.get('name') as string;
    const description = formData.get('description') as string;

    if (!name) {
      toast({
        title: "Class name required",
        description: "Please provide a name for your class",
        variant: "destructive",
      });
      return;
    }

    createClassMutation.mutate({ name, description });
    form.reset();
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="container max-w-4xl py-10">
      <h1 className="text-3xl font-bold mb-6">Class Management</h1>

      {user.isProf ? (
        // Professor view
        <Tabs defaultValue="created">
          <TabsList className="mb-6">
            <TabsTrigger value="created">Created Classes</TabsTrigger>
            <TabsTrigger value="create">Create New Class</TabsTrigger>
          </TabsList>
          
          <TabsContent value="created">
            <h2 className="text-xl font-semibold mb-4">Your Classes</h2>
            
            {isLoadingClasses ? (
              <div className="flex justify-center my-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : classes && classes.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {classes.map(cls => (
                  <Card key={cls.id}>
                    <CardHeader>
                      <CardTitle>{cls.name}</CardTitle>
                      <CardDescription>
                        Class Code: <span className="font-mono font-bold">{cls.code}</span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p>{cls.description || "No description provided."}</p>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center text-sm text-muted-foreground">
                      <span>Created: {new Date(cls.createdAt).toLocaleDateString()}</span>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <p className="text-center py-8">You haven't created any classes yet.</p>
            )}
          </TabsContent>
          
          <TabsContent value="create">
            <Card>
              <CardHeader>
                <CardTitle>Create a New Class</CardTitle>
                <CardDescription>
                  Create a new class for your students to join. They will need the class code to enroll.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateClass} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="name">
                      Class Name
                    </label>
                    <Input id="name" name="name" placeholder="Introduction to Chemistry" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="description">
                      Description (Optional)
                    </label>
                    <Input id="description" name="description" placeholder="A brief description of your class" />
                  </div>
                  <Button type="submit" className="w-full" disabled={createClassMutation.isPending}>
                    {createClassMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>Create Class</>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        // Student view
        <Tabs defaultValue="enrolled">
          <TabsList className="mb-6">
            <TabsTrigger value="enrolled">Enrolled Classes</TabsTrigger>
            <TabsTrigger value="enroll">Enroll in Class</TabsTrigger>
            <TabsTrigger value="requests">Topic Requests</TabsTrigger>
          </TabsList>
          
          <TabsContent value="enrolled">
            <h2 className="text-xl font-semibold mb-4">Your Classes</h2>
            
            {isLoadingEnrollments ? (
              <div className="flex justify-center my-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : enrollments && enrollments.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {enrollments.map(enrollment => (
                  <Card key={enrollment.id}>
                    <CardHeader>
                      <CardTitle>{enrollment.class.name}</CardTitle>
                      <CardDescription>
                        <div className="flex items-center">
                          <School className="h-4 w-4 mr-1" />
                          Enrolled: {new Date(enrollment.createdAt).toLocaleDateString()}
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p>{enrollment.class.description || "No description provided."}</p>
                    </CardContent>
                    <CardFooter>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => {
                          setNewTopic('');
                          setNewDescription('');
                          const tab = document.querySelector('[data-state="inactive"][value="requests"]') as HTMLElement;
                          if (tab) tab.click();
                        }}
                      >
                        Request Topic Help
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="mb-4">You are not enrolled in any classes yet.</p>
                <Button 
                  variant="outline"
                  onClick={() => {
                    const tab = document.querySelector('[data-state="inactive"][value="enroll"]') as HTMLElement;
                    if (tab) tab.click();
                  }}
                >
                  Enroll Now
                </Button>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="enroll">
            <Card>
              <CardHeader>
                <CardTitle>Enroll in a Class</CardTitle>
                <CardDescription>
                  Enter the class code provided by your professor to enroll.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleEnroll} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="classCode">
                      Class Code
                    </label>
                    <Input 
                      id="classCode" 
                      value={classCode} 
                      onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                      placeholder="Enter 6-digit code (e.g., ABC123)" 
                      maxLength={6}
                      className="font-mono"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={enrollMutation.isPending}>
                    {enrollMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Enrolling...
                      </>
                    ) : (
                      <>Enroll</>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="requests">
            <Card>
              <CardHeader>
                <CardTitle>Request Topic Help</CardTitle>
                <CardDescription>
                  Submit a request to your professor for help with specific chemistry topics.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {enrollments && enrollments.length > 0 ? (
                  <div className="space-y-6">
                    {enrollments.map(enrollment => (
                      <div key={enrollment.id} className="space-y-4 border-t pt-4 first:border-t-0 first:pt-0">
                        <h3 className="font-semibold flex items-center">
                          <BookOpen className="h-4 w-4 mr-2" />
                          {enrollment.class.name}
                        </h3>
                        
                        <form 
                          onSubmit={(e) => handleTopicRequest(e, enrollment.class.professorId)}
                          className="space-y-4"
                        >
                          <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor={`topic-${enrollment.id}`}>
                              Topic
                            </label>
                            <Input 
                              id={`topic-${enrollment.id}`}
                              value={newTopic}
                              onChange={(e) => setNewTopic(e.target.value)}
                              placeholder="e.g., Organic Chemistry, Acids and Bases" 
                            />
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor={`description-${enrollment.id}`}>
                              Description of Difficulty
                            </label>
                            <Input 
                              id={`description-${enrollment.id}`}
                              value={newDescription}
                              onChange={(e) => setNewDescription(e.target.value)}
                              placeholder="Describe what you're struggling with" 
                            />
                          </div>
                          
                          <Button type="submit" className="w-full" disabled={createTopicRequestMutation.isPending}>
                            {createTopicRequestMutation.isPending ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                              </>
                            ) : (
                              <>Submit Request</>
                            )}
                          </Button>
                        </form>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="mb-4">You need to be enrolled in a class to submit topic requests.</p>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        const tab = document.querySelector('[data-state="inactive"][value="enroll"]') as HTMLElement;
                        if (tab) tab.click();
                      }}
                    >
                      Enroll in a Class
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}