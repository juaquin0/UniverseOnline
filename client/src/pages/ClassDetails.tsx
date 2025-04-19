import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Loader2, AlertTriangle, Users, FileBarChart, Pencil, Bell, CheckCircle, BookOpen, MessageCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useStudentQuestions, useAllStudentQuestions, QuestionHistoryEntry } from "@/hooks/use-student-questions";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Student = {
  id: number;
  username: string;
  email: string;
  fullName: string | null;
  firstName: string | null;
  lastName: string | null;
  isProf: boolean;
};

type StudentStruggle = {
  topic: string;
  questionCount: number;
};

type ClassStruggleTopic = {
  topic: string;
  count: number;
  percentOfStudents: number;
  averageSeverity: number;
};

type TopicRequest = {
  id: number;
  studentId: number;
  professorId: number;
  topic: string;
  description: string;
  resolved: boolean;
  createdAt: string | Date;
  student?: {
    id: number;
    username: string;
    email?: string;
    firstName?: string | null;
    lastName?: string | null;
    fullName?: string | null;
  };
};

type Class = {
  id: number;
  name: string;
  description: string | null;
  code: string;
  professorId: number;
  createdAt: Date;
};

export default function ClassDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: ''
  });
  const [requestFilter, setRequestFilter] = useState<'all' | 'active' | 'resolved'>('all');
  const [allStudentsQuestionsLoaded, setAllStudentsQuestionsLoaded] = useState(false);
  const classId = parseInt(id);
  
  // Get the tab from URL parameters if any
  const [location] = window.location.search.match(/tab=([^&]+)/) || [];
  const initialTab = location ? location.split('=')[1] : 'overview';

  // Fetch class details
  const { data: classDetails, isLoading: classLoading } = useQuery({
    queryKey: ['/api/classes', classId],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classId}`);
      if (!res.ok) throw new Error('Failed to fetch class details');
      return res.json() as Promise<Class>;
    },
    enabled: !isNaN(classId) && !!user?.isProf,
    retry: false
  });
  
  // Update form data when class details are loaded
  useEffect(() => {
    if (classDetails) {
      setEditFormData({
        name: classDetails.name,
        description: classDetails.description || ''
      });
    }
  }, [classDetails]);
  
  // Mutation to update class details
  const updateClassMutation = useMutation({
    mutationFn: async (data: { name: string; description: string }) => {
      const res = await fetch(`/api/classes/${classId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to update class');
      }
      
      return res.json() as Promise<Class>;
    },
    onSuccess: () => {
      // Invalidate the class query to refetch the updated data
      queryClient.invalidateQueries({ queryKey: ['/api/classes', classId] });
      setIsEditDialogOpen(false);
      toast({
        title: "Class updated",
        description: "Class details have been successfully updated",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Fetch enrolled students
  const { data: students, isLoading: studentsLoading } = useQuery({
    queryKey: ['/api/analytics/class', classId, 'students'],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/class/${classId}/students`);
      if (!res.ok) throw new Error('Failed to fetch students');
      return res.json() as Promise<Student[]>;
    },
    enabled: !isNaN(classId) && !!user?.isProf,
    retry: false,
  });

  // Fetch class struggle topics
  const { data: classStruggles, isLoading: classStrugglesLoading } = useQuery({
    queryKey: ['/api/analytics/class', classId, 'struggle-topics'],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/class/${classId}/struggle-topics`);
      if (!res.ok) throw new Error('Failed to fetch class struggle topics');
      return res.json() as Promise<ClassStruggleTopic[]>;
    },
    enabled: !isNaN(classId) && !!user?.isProf,
    retry: false,
  });

  // Fetch student struggles when a student is selected
  const { data: studentStruggles, isLoading: studentStrugglesLoading } = useQuery({
    queryKey: ['/api/analytics/student', selectedStudentId, 'struggles'],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/student/${selectedStudentId}/struggles`);
      if (!res.ok) throw new Error('Failed to fetch student struggles');
      return res.json() as Promise<StudentStruggle[]>;
    },
    enabled: selectedStudentId !== null && !!user?.isProf,
    retry: false,
  });
  
  // Fetch student questions history for selected student
  const { data: studentQuestions, isLoading: studentQuestionsLoading } = useStudentQuestions(selectedStudentId);
  
  // Fetch questions for all students in the class (for overview tab)
  const { data: allStudentQuestions, isLoading: allStudentQuestionsLoading } = useAllStudentQuestions(
    classId, 
    students?.map(s => s.id),
    allStudentsQuestionsLoaded
  );
  
  // Load student questions for all students when viewing the overview tab
  useEffect(() => {
    // Set the flag to load all student questions when viewing the overview tab
    setAllStudentsQuestionsLoaded(true);
  }, []);
  
  // Fetch topic requests for this specific class
  const { data: topicRequests, isLoading: topicRequestsLoading } = useQuery({
    queryKey: ['/api/topic-requests', classId],
    queryFn: async () => {
      const res = await fetch(`/api/topic-requests?classId=${classId}`);
      if (!res.ok) throw new Error('Failed to fetch topic requests');
      return res.json() as Promise<TopicRequest[]>;
    },
    enabled: !!user?.isProf && !isNaN(classId),
    retry: false,
  });
  
  // Mutation to resolve topic requests
  const resolveTopicRequestMutation = useMutation({
    mutationFn: async (requestId: number) => {
      const res = await fetch(`/api/topic-requests/${requestId}/resolve`, {
        method: 'PATCH',
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || 'Failed to resolve topic request');
      }
      
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/topic-requests', classId] });
      toast({
        title: "Request resolved",
        description: "Topic request has been marked as resolved",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to resolve request",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Generate CSV export of class data
  const exportClassDataToCsv = () => {
    if (!students || !classStruggles || !allStudentQuestions) return;
    
    const headers = ['Struggle Topic', 'Question Count', 'Student Names', 'Example Questions'];
    const rows: string[][] = [];
    
    // First create topic stats from all students' questions
    type TopicStat = {
      topic: string;
      count: number;
      studentIds: number[];
      studentNames: string[];
      allQuestions: string[];
    };
    
    // Get all topics and count total questions across all students
    const topicStats: Record<string, TopicStat> = {};
    
    // Process all questions to group by topic
    allStudentQuestions.forEach(question => {
      if (!question.topic) return;
      
      const topic = question.topic;
      const student = students.find(s => s.id === question.userId);
      
      if (!student) return;
      
      const studentName = student.fullName || 
        `${student.firstName || ''} ${student.lastName || ''}`.trim() || 
        student.username;
      
      // Initialize the topic stat if it doesn't exist
      if (!topicStats[topic]) {
        topicStats[topic] = {
          topic,
          count: 0,
          studentIds: [],
          studentNames: [],
          allQuestions: []
        };
      }
      
      // Add the question and student info
      topicStats[topic].count++;
      
      // Only add student if they aren't already included
      if (!topicStats[topic].studentIds.includes(student.id)) {
        topicStats[topic].studentIds.push(student.id);
        topicStats[topic].studentNames.push(studentName);
      }
      
      // Add the question text
      topicStats[topic].allQuestions.push(question.question.replace(/"/g, '""')); // Escape quotes for CSV
    });
    
    // Add students with no data
    const studentsWithQuestions = new Set<number>();
    Object.values(topicStats).forEach(stat => {
      stat.studentIds.forEach(id => studentsWithQuestions.add(id));
    });
    
    const studentsWithoutQuestions = students.filter(s => !studentsWithQuestions.has(s.id));
    
    // Sort topics by total question count (highest first)
    const sortedTopics = Object.values(topicStats).sort((a, b) => b.count - a.count);
    
    // Add the sorted topic entries to rows
    sortedTopics.forEach(topicStat => {
      // Get up to 3 example questions
      const exampleQuestions = topicStat.allQuestions.slice(0, 3).join(' | ');
      
      rows.push([
        topicStat.topic,
        topicStat.count.toString(),
        topicStat.studentNames.join(', '),
        exampleQuestions
      ]);
    });
    
    // Add entries for students with no data
    studentsWithoutQuestions.forEach(student => {
      const studentName = student.fullName || 
        `${student.firstName || ''} ${student.lastName || ''}`.trim() || 
        student.username;
      
      rows.push([
        'No data',
        '0',
        studentName,
        ''
      ]);
    });
    
    // Create CSV content
    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
      csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });
    
    // Create download
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `class-${classId}-analytics.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Export complete",
      description: "Your class data has been exported to CSV with topics combined by question count",
    });
  };

  // We don't need to show critical alerts anymore as we're just tracking question counts
  const hasCriticalAlerts = false;

  if (classLoading || studentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!classDetails || !students) {
    return (
      <div className="container max-w-4xl mx-auto py-6 px-4 lg:px-0">
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
          <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
          <h2 className="text-2xl font-bold tracking-tight">Class not found</h2>
          <p className="text-muted-foreground mt-2">
            The class you're looking for doesn't exist or you don't have permission to view it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl mx-auto py-6 px-4 lg:px-0">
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
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <div className="relative">
          <div className="flex items-center">
            <h1 className="text-3xl font-bold tracking-tight">{classDetails.name}</h1>
            <Button 
              variant="ghost" 
              size="icon" 
              className="ml-2" 
              onClick={() => setIsEditDialogOpen(true)}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit Class</span>
            </Button>
          </div>
          <p className="text-muted-foreground mt-1">{classDetails.description}</p>
          <div className="flex items-center mt-2 text-sm">
            <Badge variant="outline" className="mr-2">Class Code: {classDetails.code}</Badge>
            <Badge variant="outline">{students.length} Student{students.length !== 1 ? 's' : ''}</Badge>
          </div>
        </div>
        <div className="flex items-center mt-4 md:mt-0">
          <Button 
            onClick={exportClassDataToCsv}
            variant="outline"
          >
            <FileBarChart className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>
      
      {/* Edit Class Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Class</DialogTitle>
            <DialogDescription>
              Update the name and description of your class.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => {
            e.preventDefault();
            updateClassMutation.mutate(editFormData);
          }}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Class Name</Label>
                <Input
                  id="name"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateClassMutation.isPending}>
                {updateClassMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Tabs defaultValue={initialTab} className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Class Overview</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
          <TabsTrigger value="requests">
            Topic Requests
            {topicRequests && topicRequests.filter(r => !r.resolved).length > 0 && (
              <Badge className="ml-2" variant="default">
                {topicRequests.filter(r => !r.resolved).length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          <div className="grid gap-6">
            {/* Common Struggle Topics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Common Struggle Topics</CardTitle>
                <CardDescription>
                  Topics that students in this class are asking questions about
                </CardDescription>
              </CardHeader>
              <CardContent>
                {classStrugglesLoading ? (
                  <div className="flex justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : classStruggles && classStruggles.length > 0 ? (
                  <div className="grid gap-8 grid-cols-1 max-w-2xl mx-auto">
                    {classStruggles
                      .filter(topic => topic.percentOfStudents > 0)
                      .sort((a, b) => b.count - a.count) // Sort by number of questions, highest first
                      .map((topic) => (
                        <div 
                          key={topic.topic} 
                          className="border rounded-lg p-6"
                        >
                          <h3 className="font-semibold text-lg mb-4">{topic.topic}</h3>
                          <div className="flex justify-between items-center text-sm text-gray-600 mb-2">
                            <div>
                              {Math.round(topic.percentOfStudents)}% of students
                            </div>
                            <div>
                              {topic.count} question{topic.count !== 1 ? 's' : ''}
                            </div>
                          </div>
                          <Progress value={topic.percentOfStudents} className="h-2 mb-4" />
                          
                          {/* Display example questions from all students for this topic */}
                          <div className="mt-6">
                            {students.some(student => {
                              // This will check if we have any questions for this topic across all students
                              const studentInfo = allStudentQuestions?.filter(q => 
                                q.userId === student.id && 
                                q.topic === topic.topic
                              );
                              return studentInfo && studentInfo.length > 0;
                            }) ? (
                              <div>
                                <div className="flex items-center mb-3">
                                  <MessageCircle className="h-4 w-4 mr-1 text-muted-foreground" />
                                  <p className="text-sm font-medium">Example Questions</p>
                                </div>
                                
                                <div className="space-y-2">
                                  {students.flatMap(student => 
                                    allStudentQuestions
                                      ?.filter(q => 
                                        q.userId === student.id && 
                                        q.topic === topic.topic
                                      )
                                      .slice(0, 1) || []
                                  )
                                  .slice(0, 3)
                                  .map(question => {
                                    const student = students.find(s => s.id === question.userId);
                                    const studentName = student?.fullName || 
                                      `${student?.firstName || ''} ${student?.lastName || ''}`.trim() || 
                                      student?.username || '';
                                    
                                    return (
                                      <div key={question.id} className="text-sm bg-muted p-3 rounded-md">
                                        <div className="text-xs text-muted-foreground mb-1">{studentName}</div>
                                        {question.question}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : null}
                          </div>
                        </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <p>No struggle data available for this class yet.</p>
                    <p className="text-sm mt-1">Data will appear as students work on chemistry problems.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Critical Alerts Section removed as we only track question counts now */}
          </div>
        </TabsContent>
        
        <TabsContent value="students">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Student List */}
            <Card className="md:col-span-1">
              <CardHeader className="text-center">
                <CardTitle>Enrolled Students</CardTitle>
                <CardDescription>
                  {students.length} student{students.length !== 1 ? 's' : ''} in this class
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {students.map((student) => (
                    <div 
                      key={student.id}
                      className={`flex items-center p-2 rounded-md cursor-pointer hover:bg-muted transition-colors ${selectedStudentId === student.id ? 'bg-muted' : ''}`}
                      onClick={() => setSelectedStudentId(student.id)}
                    >
                      <Avatar className="h-8 w-8 mr-2">
                        <AvatarFallback>{(student.firstName?.[0] || '') + (student.lastName?.[0] || '')}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 truncate">
                        <p className="text-sm font-medium">
                          {student.fullName || `${student.firstName || ''} ${student.lastName || ''}` || student.username}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Student Details */}
            <Card className="md:col-span-2">
              <CardHeader className="text-center">
                <CardTitle>Student Performance</CardTitle>
                <CardDescription>
                  Select a student to view their detailed progress
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedStudentId === null ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <Users className="h-12 w-12 mb-4" />
                    <p>Select a student from the list to view their progress and struggles</p>
                  </div>
                ) : studentStrugglesLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : studentStruggles && studentStruggles.length > 0 ? (
                  <div className="space-y-6">
                    {/* Student Info */}
                    {(() => {
                      const student = students.find(s => s.id === selectedStudentId);
                      return (
                        <div className="flex flex-col items-center text-center">
                          <Avatar className="h-16 w-16 mb-3">
                            <AvatarFallback className="text-lg">{(student?.firstName?.[0] || '') + (student?.lastName?.[0] || '')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-xl">
                              {student?.fullName || `${student?.firstName || ''} ${student?.lastName || ''}` || student?.username}
                            </h3>
                            <p className="text-muted-foreground text-sm">{student?.email}</p>
                          </div>
                        </div>
                      );
                    })()}

                    <Separator />
                    
                    {/* Struggle Topics */}
                    <div className="space-y-4">
                      <h3 className="font-semibold">Topic Performance</h3>
                      
                      <div className="grid gap-4 grid-cols-1 max-w-2xl mx-auto">
                        {studentStruggles
                          .sort((a, b) => b.questionCount - a.questionCount)
                          .map((struggle) => {
                            return (
                              <div 
                                key={struggle.topic} 
                                className="border rounded-lg p-6"
                              >
                                <h4 className="font-medium text-lg mb-3">{struggle.topic}</h4>
                                <div className="text-sm text-gray-600 mb-3">
                                  {struggle.questionCount} question{struggle.questionCount !== 1 ? 's' : ''}
                                </div>
                                
                                {studentQuestions && !studentQuestionsLoading && (
                                  <div className="mt-4">
                                    {studentQuestions
                                      .filter(q => q.topic === struggle.topic)
                                      .length > 0 ? (
                                        <div>
                                          <div className="flex items-center mb-2">
                                            <MessageCircle className="h-4 w-4 mr-1 text-muted-foreground" />
                                            <p className="text-sm font-medium">Example Questions</p>
                                          </div>
                                          <div className="space-y-2">
                                            {studentQuestions
                                              .filter(q => q.topic === struggle.topic)
                                              .slice(0, 3)
                                              .map(question => (
                                                <div key={question.id} className="text-sm bg-muted p-3 rounded-md">
                                                  {question.question}
                                                </div>
                                              ))
                                            }
                                          </div>
                                        </div>
                                      ) : null
                                    }
                                  </div>
                                )}
                              </div>
                            );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <BookOpen className="h-12 w-12 mb-4" />
                    <p>This student hasn't worked on any chemistry problems yet.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Topic Requests Tab */}
        <TabsContent value="requests">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Student Topic Requests</CardTitle>
                <CardDescription>
                  Requests from students for help with specific chemistry topics
                </CardDescription>
              </CardHeader>
              <CardContent>
                {topicRequestsLoading ? (
                  <div className="flex justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : topicRequests && topicRequests.length > 0 ? (
                  <div className="space-y-4">
                    {/* Filter tabs for all/active/resolved */}
                    <div className="flex space-x-2 mb-4">
                      <Button 
                        variant={requestFilter === 'all' ? 'default' : 'outline'} 
                        size="sm"
                        className="text-xs"
                        onClick={() => setRequestFilter('all')}
                      >
                        All Requests
                      </Button>
                      <Button 
                        variant={requestFilter === 'active' ? 'default' : 'outline'} 
                        size="sm"
                        className="text-xs"
                        onClick={() => setRequestFilter('active')}
                      >
                        Active Requests
                      </Button>
                      <Button 
                        variant={requestFilter === 'resolved' ? 'default' : 'outline'} 
                        size="sm"
                        className="text-xs"
                        onClick={() => setRequestFilter('resolved')}
                      >
                        Resolved Requests
                      </Button>
                    </div>
                    
                    {/* Filter results message if needed */}
                    {(() => {
                      const filteredRequests = topicRequests.filter(request => {
                        if (requestFilter === 'all') return true;
                        if (requestFilter === 'active') return !request.resolved;
                        if (requestFilter === 'resolved') return request.resolved;
                        return true;
                      });
                      
                      if (filteredRequests.length === 0) {
                        return (
                          <div className="py-8 text-center text-muted-foreground">
                            <p>No {requestFilter !== 'all' ? requestFilter : ''} requests found.</p>
                          </div>
                        );
                      }
                      return null;
                    })()}
                    
                    {/* Request List */}
                    <div className="divide-y">
                      {topicRequests
                        .filter(request => {
                          if (requestFilter === 'all') return true;
                          if (requestFilter === 'active') return !request.resolved;
                          if (requestFilter === 'resolved') return request.resolved;
                          return true;
                        })
                        .sort((a, b) => {
                          // Sort by unresolved first, then by date
                          if (a.resolved !== b.resolved) {
                            return a.resolved ? 1 : -1;
                          }
                          // Then by date (most recent first)
                          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                        })
                        .map((request) => {
                          const createdDate = new Date(request.createdAt);
                          const dateFormatted = createdDate.toLocaleDateString();
                          const timeFormatted = createdDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                          
                          const studentName = request.student?.fullName || 
                            `${request.student?.firstName || ''} ${request.student?.lastName || ''}` || 
                            request.student?.username || 'Unknown Student';
                            
                          return (
                            <div key={request.id} className={`py-4 ${request.resolved ? 'opacity-70' : ''}`}>
                              <div className="flex justify-between items-start">
                                <div className="flex items-start space-x-3">
                                  <Avatar className="h-10 w-10">
                                    <AvatarFallback>
                                      {(request.student?.firstName?.[0] || '') + (request.student?.lastName?.[0] || '')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="flex items-center">
                                      <p className="font-medium">
                                        {studentName}
                                        {request.resolved && (
                                          <span className="inline-flex items-center ml-2 text-xs text-muted-foreground">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Resolved
                                          </span>
                                        )}
                                      </p>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                      {dateFormatted} at {timeFormatted}
                                    </p>
                                    <div className="mt-2">
                                      <h4 className="font-medium text-md">
                                        {request.topic}
                                      </h4>
                                      <p className="text-sm mt-1">
                                        {request.description}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                                {!request.resolved && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="ml-2 shrink-0"
                                    onClick={() => resolveTopicRequestMutation.mutate(request.id)}
                                    disabled={resolveTopicRequestMutation.isPending}
                                  >
                                    {resolveTopicRequestMutation.isPending ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <span>Mark as Resolved</span>
                                    )}
                                  </Button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      }
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <Bell className="h-12 w-12 mb-4" />
                    <p>No topic requests from students yet.</p>
                    <p className="text-sm mt-1">Students can request help with specific topics they're struggling with.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}