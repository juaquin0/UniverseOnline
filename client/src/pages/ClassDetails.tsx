import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { Loader2, AlertTriangle, Users, Backpack, FileBarChart } from "lucide-react";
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
  requestCount: number;
  questionCount: number;
  averageCompletionTime: number;
  completedWithHelp: number;
  severityLevel: 'low' | 'medium' | 'high';
};

type ClassStruggleTopic = {
  topic: string;
  count: number;
  percentOfStudents: number;
  averageSeverity: number;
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
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const classId = parseInt(id);

  // Fetch class details
  const { data: classDetails, isLoading: classLoading } = useQuery({
    queryKey: ['/api/classes', classId],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classId}`);
      if (!res.ok) throw new Error('Failed to fetch class details');
      return res.json() as Promise<Class>;
    },
    enabled: !isNaN(classId) && !!user?.isProf,
    retry: false,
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

  // Generate CSV export of class data
  const exportClassDataToCsv = () => {
    if (!students || !classStruggles) return;
    
    const headers = ['Student ID', 'Name', 'Email', 'Struggle Topic', 'Severity Level', 'Question Count', 'Help Requests', 'Average Time (min)'];
    const rows: string[][] = [];
    
    // Add data for each student and their struggles
    students.forEach(student => {
      const studentName = student.fullName || `${student.firstName || ''} ${student.lastName || ''}` || student.username;
      
      // If we have specific student struggles data
      const studentData = studentStruggles && selectedStudentId === student.id ? studentStruggles : [];
      
      if (studentData.length > 0) {
        studentData.forEach(struggle => {
          rows.push([
            student.id.toString(),
            studentName,
            student.email,
            struggle.topic,
            struggle.severityLevel,
            struggle.questionCount.toString(),
            struggle.requestCount.toString(),
            (struggle.averageCompletionTime / 60).toFixed(1)
          ]);
        });
      } else {
        // Just add the student info without struggles if no data
        rows.push([
          student.id.toString(),
          studentName,
          student.email,
          'No data',
          'N/A',
          '0',
          '0',
          '0'
        ]);
      }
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
      description: "Your class data has been exported to CSV",
    });
  };

  // Determine if we show critical alerts for any students
  const hasCriticalAlerts = studentStruggles?.some(s => s.severityLevel === 'high') || false;

  if (classLoading || studentsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!classDetails || !students) {
    return (
      <div className="container max-w-5xl py-6">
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
    <div className="container max-w-5xl py-6">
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
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{classDetails.name}</h1>
          <p className="text-muted-foreground mt-1">{classDetails.description}</p>
          <div className="flex items-center mt-2 text-sm">
            <Badge variant="outline" className="mr-2">Class Code: {classDetails.code}</Badge>
            <Badge variant="outline">{students.length} Student{students.length !== 1 ? 's' : ''}</Badge>
          </div>
        </div>
        <Button 
          onClick={exportClassDataToCsv}
          className="mt-4 md:mt-0"
          variant="outline"
        >
          <FileBarChart className="h-4 w-4 mr-2" />
          Export Data
        </Button>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="overview">Class Overview</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview">
          <div className="grid gap-6">
            {/* Common Struggle Topics */}
            <Card>
              <CardHeader>
                <CardTitle>Common Struggle Topics</CardTitle>
                <CardDescription>
                  Topics that many students in this class are having difficulty with
                </CardDescription>
              </CardHeader>
              <CardContent>
                {classStrugglesLoading ? (
                  <div className="flex justify-center py-6">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : classStruggles && classStruggles.length > 0 ? (
                  <div className="space-y-4">
                    {classStruggles.map((topic) => (
                      <div key={topic.topic} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{topic.topic}</span>
                          <Badge variant={topic.averageSeverity > 4 ? "destructive" : topic.averageSeverity > 2 ? "default" : "outline"}>
                            {topic.percentOfStudents.toFixed(0)}% of students
                          </Badge>
                        </div>
                        <Progress 
                          value={topic.averageSeverity * 10} 
                          className={topic.averageSeverity > 4 ? "bg-red-100" : "bg-slate-100"} 
                        />
                        <p className="text-sm text-muted-foreground">
                          {topic.count} questions | Severity: {topic.averageSeverity.toFixed(1)}/10
                        </p>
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

            {/* Critical Alerts Section */}
            {hasCriticalAlerts && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Students Needing Attention</AlertTitle>
                <AlertDescription>
                  Some students are seriously struggling with specific topics and may need additional help.
                </AlertDescription>
                <div className="mt-4 grid gap-2">
                  {studentStruggles
                    ?.filter(s => s.severityLevel === 'high')
                    .map((struggle, index) => {
                      const student = students.find(s => s.id === selectedStudentId);
                      const studentName = student?.fullName || 
                        `${student?.firstName || ''} ${student?.lastName || ''}` || 
                        student?.username || 'Unknown Student';
                      
                      return (
                        <div key={index} className="bg-destructive/10 p-3 rounded-md">
                          <div className="flex justify-between items-center">
                            <span className="font-medium">{studentName}</span>
                            <Badge variant="destructive">{struggle.topic}</Badge>
                          </div>
                          <p className="text-sm mt-1">
                            Completed {struggle.questionCount} questions, requested help {struggle.requestCount} times
                          </p>
                        </div>
                      );
                    })}
                </div>
              </Alert>
            )}
          </div>
        </TabsContent>
        
        <TabsContent value="students">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Student List */}
            <Card className="md:col-span-1">
              <CardHeader>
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
              <CardHeader>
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
                        <div className="flex items-center">
                          <Avatar className="h-12 w-12 mr-4">
                            <AvatarFallback>{(student?.firstName?.[0] || '') + (student?.lastName?.[0] || '')}</AvatarFallback>
                          </Avatar>
                          <div>
                            <h3 className="font-semibold text-lg">
                              {student?.fullName || `${student?.firstName || ''} ${student?.lastName || ''}` || student?.username}
                            </h3>
                            <p className="text-muted-foreground">{student?.email}</p>
                          </div>
                        </div>
                      );
                    })()}

                    <Separator />
                    
                    {/* Struggle Topics */}
                    <div className="space-y-4">
                      <h3 className="font-semibold">Topic Performance</h3>
                      
                      {studentStruggles.map((struggle) => {
                        // Determine severity color
                        let severityColor = "bg-green-500";
                        let severityText = "Low";
                        if (struggle.severityLevel === 'medium') {
                          severityColor = "bg-yellow-500";
                          severityText = "Medium";
                        } else if (struggle.severityLevel === 'high') {
                          severityColor = "bg-red-500";
                          severityText = "High";
                        }
                        
                        return (
                          <div key={struggle.topic} className="border rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-medium">{struggle.topic}</h4>
                              <Badge className={severityColor === "bg-red-500" ? "bg-red-500 hover:bg-red-600" : ""}>
                                {severityText} Difficulty
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div>
                                <p className="text-sm text-muted-foreground">Questions</p>
                                <p className="font-semibold">{struggle.questionCount}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Help Requests</p>
                                <p className="font-semibold">{struggle.requestCount}</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Avg. Time</p>
                                <p className="font-semibold">{(struggle.averageCompletionTime / 60).toFixed(1)} min</p>
                              </div>
                              <div>
                                <p className="text-sm text-muted-foreground">Complete Answers</p>
                                <p className="font-semibold">{struggle.completedWithHelp} / {struggle.questionCount}</p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <Backpack className="h-12 w-12 mb-4" />
                    <p>This student hasn't worked on any chemistry problems yet.</p>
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