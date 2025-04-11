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
  const [activeTab, setActiveTab] = useState(user?.isProf ? 'created' : 'enrolled');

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
      try {
        const res = await apiRequest('POST', '/api/enroll', { classCode: code });
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || 'Failed to enroll in class');
        }
        return await res.json();
      } catch (error: any) {
        throw new Error(error.message || 'Something went wrong');
      }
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
      try {
        const res = await apiRequest('POST', '/api/topic-requests', requestData);
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.message || 'Failed to submit topic request');
        }
        return await res.json();
      } catch (error: any) {
        throw new Error(error.message || 'Something went wrong');
      }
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
    <div className="container max-w-4xl mx-auto py-10 px-4 sm:px-6">
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <Button 
            variant="ghost" 
            size="sm" 
            className="mr-2" 
            onClick={() => window.history.back()}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
            Back
          </Button>
        </div>
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-bold">Class Management</h1>
          <p className="text-muted-foreground mt-2">Manage your chemistry classes and learning experience</p>
        </div>
      </div>

      {user.isProf ? (
        // Professor view
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
          <div className="bg-card rounded-lg border shadow-sm mb-6">
            <TabsList className="w-full justify-start rounded-none border-b bg-card p-0">
              <TabsTrigger value="created" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                Created Classes
              </TabsTrigger>
              <TabsTrigger value="create" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
                Create New Class
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="created" className="mt-0">
            <div className="bg-card rounded-lg border shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Your Classes</h2>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9"
                  onClick={() => setActiveTab('create')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
                  Create Class
                </Button>
              </div>
              
              {isLoadingClasses ? (
                <div className="flex justify-center my-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : classes && classes.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {classes.map(cls => (
                    <Card key={cls.id} className="overflow-hidden bg-gradient-to-br from-card to-card/80 border">
                      <CardHeader className="bg-primary/5 pb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                              {cls.name}
                            </CardTitle>
                            <CardDescription className="mt-1.5">
                              Created on {new Date(cls.createdAt).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                              })}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <div className="mb-3">
                          <div className="text-sm font-medium text-muted-foreground mb-1">Class Code</div>
                          <div className="flex items-center">
                            <span className="text-lg font-mono font-bold tracking-wider text-primary">{cls.code}</span>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-7 w-7 ml-2 text-muted-foreground"
                              onClick={() => {
                                navigator.clipboard.writeText(cls.code);
                                toast({
                                  title: "Code copied!",
                                  description: "Class code copied to clipboard",
                                });
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                            </Button>
                          </div>
                        </div>
                        <div className="text-sm mt-3">
                          <div className="font-medium text-muted-foreground mb-1">Description</div>
                          <p className="line-clamp-2">{cls.description || "No description provided."}</p>
                        </div>
                      </CardContent>
                      <CardFooter className="flex justify-end space-x-2 pt-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(cls.code);
                            toast({
                              title: "Code copied!",
                              description: "Class code copied to clipboard",
                            });
                          }}
                        >
                          Copy Code
                        </Button>
                        <Button
                          variant="default"
                          size="sm"
                          className="bg-primary text-white"
                          onClick={() => {
                            window.location.href = `/class/${cls.id}`;
                          }}
                        >
                          <Users className="mr-2 h-4 w-4" />
                          View Students
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 bg-muted/30 rounded-lg border-2 border-dashed my-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-muted-foreground"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                  <h3 className="text-lg font-medium mt-2">No Classes Yet</h3>
                  <p className="text-muted-foreground mb-4 max-w-sm mx-auto">You haven't created any classes yet. Create your first class to invite students.</p>
                  <Button onClick={() => setActiveTab('create')}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
                    Create Your First Class
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="create" className="mt-0">
            <Card className="shadow-sm">
              <CardHeader className="bg-primary/5 pb-3">
                <CardTitle className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
                  Create a New Class
                </CardTitle>
                <CardDescription>
                  Create a new class for your students to join. They will need the class code to enroll.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleCreateClass} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="name">
                      Class Name
                    </label>
                    <Input 
                      id="name" 
                      name="name" 
                      placeholder="Introduction to Chemistry" 
                      required 
                      className="h-10"
                    />
                    <p className="text-xs text-muted-foreground">A clear, descriptive name for your class</p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="description">
                      Description (Optional)
                    </label>
                    <Input 
                      id="description" 
                      name="description" 
                      placeholder="A brief description of your class" 
                      className="h-10"
                    />
                    <p className="text-xs text-muted-foreground">Help students understand what your class covers</p>
                  </div>
                  <div>
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={createClassMutation.isPending}
                    >
                      {createClassMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Creating...
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                          Create Class
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        // Student view
        <Tabs defaultValue={activeTab} onValueChange={setActiveTab}>
          <div className="bg-card rounded-lg border shadow-sm mb-6">
            <TabsList className="w-full justify-start rounded-none border-b bg-card p-0">
              <TabsTrigger value="enrolled" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                My Classes
              </TabsTrigger>
              <TabsTrigger value="enroll" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"/></svg>
                Enroll in Class
              </TabsTrigger>
              <TabsTrigger value="requests" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary px-4 py-3 font-medium">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h3.8a2 2 0 0 0 1.4-.6L12 4l2.8 3.4a2 2 0 0 0 1.4.6H20a2 2 0 0 1 .2 0Z"/><path d="M12 13v4"/><path d="M12 9h.01"/></svg>
                Topic Requests
              </TabsTrigger>
            </TabsList>
          </div>
          
          <TabsContent value="enrolled" className="mt-0">
            <div className="bg-card rounded-lg border shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Your Enrolled Classes</h2>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="h-9"
                  onClick={() => setActiveTab('enroll')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"/></svg>
                  Enroll in Class
                </Button>
              </div>
              
              {isLoadingEnrollments ? (
                <div className="flex justify-center my-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : enrollments && enrollments.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {enrollments.map(enrollment => (
                    <Card key={enrollment.id} className="overflow-hidden bg-gradient-to-br from-card to-card/80 border">
                      <CardHeader className="bg-primary/5 pb-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                              {enrollment.class.name}
                            </CardTitle>
                            <CardDescription className="mt-1.5">
                              Enrolled on {new Date(enrollment.createdAt).toLocaleDateString('en-US', { 
                                month: 'short', 
                                day: 'numeric', 
                                year: 'numeric' 
                              })}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <p className="text-sm line-clamp-2 min-h-[40px]">
                          {enrollment.class.description || "No description provided."}
                        </p>
                      </CardContent>
                      <CardFooter className="bg-muted/20 pt-3">
                        <Button 
                          variant="default" 
                          size="sm" 
                          className="w-full"
                          onClick={() => {
                            setNewTopic('');
                            setNewDescription('');
                            setActiveTab('requests');
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h3.8a2 2 0 0 0 1.4-.6L12 4l2.8 3.4a2 2 0 0 0 1.4.6H20a2 2 0 0 1 .2 0Z"/><path d="M12 13v4"/><path d="M12 9h.01"/></svg>
                          Request Topic Help
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 bg-muted/30 rounded-lg border-2 border-dashed my-4">
                  <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-muted-foreground"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                  <h3 className="text-lg font-medium mt-2">No Classes Yet</h3>
                  <p className="text-muted-foreground mb-4 max-w-sm mx-auto">You are not enrolled in any classes yet. Enroll in a class to get started.</p>
                  <Button onClick={() => setActiveTab('enroll')}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"/></svg>
                    Enroll in a Class
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="enroll" className="mt-0">
            <Card className="shadow-sm">
              <CardHeader className="bg-primary/5 pb-3">
                <CardTitle className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary"><path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"/></svg>
                  Enroll in a Class
                </CardTitle>
                <CardDescription>
                  Enter the class code provided by your professor to enroll.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <form onSubmit={handleEnroll} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-sm font-medium" htmlFor="classCode">
                      Class Code
                    </label>
                    <div className="relative">
                      <Input 
                        id="classCode" 
                        value={classCode} 
                        onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                        placeholder="Enter 6-digit code (e.g., ABC123)" 
                        maxLength={6}
                        className="font-mono text-lg tracking-wider pl-10 h-12 uppercase"
                      />
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8"/><path d="M17 3H7a2 2 0 0 0-2 2v3h14V5a2 2 0 0 0-2-2Z"/><path d="M12 12v5"/><path d="m9 14 3-3 3 3"/></svg>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">Ask your professor for the 6-character class code</p>
                  </div>
                  <div>
                    <Button 
                      type="submit" 
                      className="w-full" 
                      disabled={enrollMutation.isPending}
                    >
                      {enrollMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Enrolling...
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"/></svg>
                          Enroll Now
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="requests" className="mt-0">
            <Card className="shadow-sm">
              <CardHeader className="bg-primary/5 pb-3">
                <CardTitle className="flex items-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary"><path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2h3.8a2 2 0 0 0 1.4-.6L12 4l2.8 3.4a2 2 0 0 0 1.4.6H20a2 2 0 0 1 .2 0Z"/><path d="M12 13v4"/><path d="M12 9h.01"/></svg>
                  Request Topic Help
                </CardTitle>
                <CardDescription>
                  Submit a request to your professor for help with specific chemistry topics.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                {enrollments && enrollments.length > 0 ? (
                  <div className="space-y-6">
                    {enrollments.map(enrollment => (
                      <div key={enrollment.id} className="space-y-4 border-t pt-6 first:border-t-0 first:pt-0">
                        <div className="bg-muted/30 p-3 rounded-md border flex items-center">
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-3 text-primary"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
                          <h3 className="font-medium">{enrollment.class.name}</h3>
                        </div>
                        
                        <form 
                          onSubmit={(e) => handleTopicRequest(e, enrollment.class.professorId)}
                          className="space-y-4"
                        >
                          <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor={`topic-${enrollment.id}`}>
                              Topic You Need Help With
                            </label>
                            <div className="relative">
                              <Input 
                                id={`topic-${enrollment.id}`}
                                value={newTopic}
                                onChange={(e) => setNewTopic(e.target.value)}
                                placeholder="e.g., Organic Chemistry, Acids and Bases" 
                                className="pl-10"
                              />
                              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">Specify the chemistry topic you're struggling with</p>
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-sm font-medium" htmlFor={`description-${enrollment.id}`}>
                              Describe Your Difficulty
                            </label>
                            <div className="relative">
                              <Input 
                                id={`description-${enrollment.id}`}
                                value={newDescription}
                                onChange={(e) => setNewDescription(e.target.value)}
                                placeholder="Describe what you're struggling with" 
                                className="pl-10"
                              />
                              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/></svg>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">Be specific about what concepts are challenging for you</p>
                          </div>
                          
                          <Button 
                            type="submit" 
                            className="w-full" 
                            disabled={createTopicRequestMutation.isPending || !newTopic || !newDescription}
                          >
                            {createTopicRequestMutation.isPending ? (
                              <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                              </>
                            ) : (
                              <>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                                Submit Request
                              </>
                            )}
                          </Button>
                        </form>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 bg-muted/30 rounded-lg border-2 border-dashed my-4">
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-muted-foreground"><path d="M5.1 17A8 8 0 1 1 18.9 7"/><path d="M12.4 3.1a8 8 0 0 1 8.5 8.5"/><path d="M22 22 16.7 16.7"/><path d="M9 17H1V1h16v8"/></svg>
                    <h3 className="text-lg font-medium mt-2">No Classes to Request Help</h3>
                    <p className="text-muted-foreground mb-4 max-w-sm mx-auto">You need to be enrolled in a class to submit topic requests.</p>
                    <Button onClick={() => setActiveTab('enroll')}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M12 3v12"/><path d="m8 11 4 4 4-4"/><path d="M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-4"/></svg>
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