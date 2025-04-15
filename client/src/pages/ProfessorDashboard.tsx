import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Users, BookOpen, HelpCircle, School, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface StruggleTopic {
  topic: string;
  count: number;
}

interface PopularQuestion {
  id: number;
  text: string;
  views: number;
}

interface ProfessorRequest {
  id: number;
  description: string;
  anonymous: boolean;
  createdAt: string;
  questionId: number;
  userId?: number;
  username?: string;
  fullName?: string;
}

interface Class {
  id: number;
  name: string;
  description: string | null;
  code: string;
  professorId: number;
  createdAt: Date;
}

interface TopicRequest {
  id: number;
  studentId: number;
  professorId: number;
  topic: string;
  description: string;
  resolved: boolean;
  createdAt: Date;
}

const ProfessorDashboard = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>("overview");
  
  const { data: struggleTopics, isLoading: isLoadingStruggleTopics } = useQuery<StruggleTopic[]>({
    queryKey: ["/api/analytics/struggle-topics"],
  });
  
  const { data: popularQuestions, isLoading: isLoadingPopularQuestions } = useQuery<PopularQuestion[]>({
    queryKey: ["/api/analytics/popular-questions"],
  });
  
  const { data: professorRequests, isLoading: isLoadingRequests } = useQuery<ProfessorRequest[]>({
    queryKey: ["/api/professor-requests", { resolved: false }],
  });
  
  // Query for professor's classes
  const { data: classes, isLoading: isLoadingClasses } = useQuery<Class[]>({
    queryKey: ["/api/classes"],
  });
  
  // Query for professor's topic requests
  const { data: topicRequests, isLoading: isLoadingTopicRequests } = useQuery<TopicRequest[]>({
    queryKey: ["/api/topic-requests"],
  });
  
  // Mutation to mark topic request as resolved
  const resolveTopicRequestMutation = useMutation({
    mutationFn: async (requestId: number) => {
      const res = await apiRequest('PATCH', `/api/topic-requests/${requestId}/resolve`, {});
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Request resolved",
        description: "The topic request has been marked as resolved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/topic-requests"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error resolving request",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
    }
  });

  // Chart colors
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#AF19FF"];

  // Function to export student struggle data as CSV
  const exportStudentData = () => {
    // Check if we have data to export
    if (!struggleTopics || struggleTopics.length === 0) {
      return;
    }
    
    // Format data for CSV
    const headers = "Topic,Count\n";
    const rows = struggleTopics.map(item => `${item.topic},${item.count}`).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + headers + rows;
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "student_struggle_topics.csv");
    document.body.appendChild(link);
    
    // Trigger download and clean up
    link.click();
    document.body.removeChild(link);
  };
  
  return (
    <main className="flex-grow flex flex-col">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-neutral-800">Professor Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={exportStudentData}
                disabled={isLoadingStruggleTopics || !struggleTopics}
              >
                Export Student Data
              </Button>
              <Link href="/">
                <a className="text-primary hover:text-primary-dark text-sm font-medium">
                  Return to Student View
                </a>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <Tabs defaultValue="overview" onValueChange={setActiveTab} value={activeTab}>
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="student-requests">Student Requests</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="classes">Classes</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Classes</CardTitle>
                    <School className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {isLoadingClasses ? (
                        <div className="animate-pulse h-8 w-12 bg-neutral-200 rounded"></div>
                      ) : (
                        classes?.length || 0
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Active classes
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Topic Requests</CardTitle>
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {isLoadingTopicRequests ? (
                        <div className="animate-pulse h-8 w-12 bg-neutral-200 rounded"></div>
                      ) : (
                        topicRequests?.filter(req => !req.resolved).length || 0
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Unresolved topic requests
                    </p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Help Requests</CardTitle>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {isLoadingRequests ? (
                        <div className="animate-pulse h-8 w-12 bg-neutral-200 rounded"></div>
                      ) : (
                        professorRequests?.length || 0
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Unresolved requests
                    </p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card className="col-span-1">
                  <CardHeader>
                    <CardTitle>Common Struggle Areas</CardTitle>
                    <CardDescription>
                      Topics students are having difficulty with
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      {isLoadingStruggleTopics ? (
                        <div className="flex items-center justify-center h-full">
                          <div className="animate-pulse h-full w-full bg-neutral-100 rounded"></div>
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={struggleTopics || []}
                            layout="vertical"
                            margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis type="number" />
                            <YAxis
                              type="category"
                              dataKey="topic"
                              width={80}
                              tick={{ fontSize: 12 }}
                            />
                            <Tooltip />
                            <Bar dataKey="count" fill="#0066FF" />
                          </BarChart>
                        </ResponsiveContainer>
                      )}
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="col-span-1">
                  <CardHeader>
                    <CardTitle>Most Viewed Questions</CardTitle>
                    <CardDescription>
                      Questions students are viewing the most
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoadingPopularQuestions ? (
                      <div className="animate-pulse space-y-2">
                        {[1, 2, 3, 4, 5].map((i) => (
                          <div key={i} className="h-12 bg-neutral-100 rounded"></div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {(popularQuestions || []).map((question: PopularQuestion) => (
                          <div key={question.id} className="flex items-center justify-between">
                            <div className="text-sm line-clamp-1 flex-1">
                              <Link href={`/ask?id=${question.id}`}>
                                <a className="text-primary hover:text-primary-dark">
                                  {question.text}
                                </a>
                              </Link>
                            </div>
                            <Badge variant="outline">{question.views} views</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Latest Help Requests</CardTitle>
                  <CardDescription>
                    Recent requests from students who need assistance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingRequests ? (
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="h-16 bg-neutral-100 rounded"></div>
                      ))}
                    </div>
                  ) : professorRequests?.length === 0 ? (
                    <div className="text-center py-6 text-neutral-500">
                      No unresolved requests at the moment
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(professorRequests || []).slice(0, 5).map((request: ProfessorRequest) => (
                        <div key={request.id} className="border rounded-md p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium">
                                {request.anonymous ? "Anonymous Student" : request.fullName || request.username || "Student"}
                              </div>
                              <div className="text-sm text-neutral-500 mt-1">
                                {new Date(request.createdAt).toLocaleString()}
                              </div>
                            </div>
                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                              Needs help
                            </Badge>
                          </div>
                          <div className="mt-2 text-sm">{request.description}</div>
                          <div className="mt-3 flex justify-end">
                            <Button variant="outline" size="sm" className="mr-2">
                              View Question
                            </Button>
                            <Button size="sm">Respond</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="student-requests" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Student Help Requests</CardTitle>
                  <CardDescription>
                    Manage and respond to students who need assistance
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingRequests ? (
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="h-20 bg-neutral-100 rounded"></div>
                      ))}
                    </div>
                  ) : professorRequests?.length === 0 ? (
                    <div className="text-center py-12 text-neutral-500">
                      <AlertCircle className="h-12 w-12 mx-auto mb-4 text-neutral-300" />
                      <p className="text-lg font-medium">No unresolved requests</p>
                      <p className="text-sm">All student help requests have been resolved.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {(professorRequests || []).map((request: ProfessorRequest) => (
                        <div key={request.id} className="border rounded-md p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium">
                                {request.anonymous ? "Anonymous Student" : request.fullName || request.username || "Student"}
                              </div>
                              <div className="text-sm text-neutral-500 mt-1">
                                {new Date(request.createdAt).toLocaleString()}
                              </div>
                            </div>
                            <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                              Needs help
                            </Badge>
                          </div>
                          <div className="mt-2">{request.description}</div>
                          <div className="mt-4 flex justify-end">
                            <Button variant="outline" className="mr-2">
                              View Question
                            </Button>
                            <Button variant="outline" className="mr-2">
                              Email Student
                            </Button>
                            <Button>Mark Resolved</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="analytics" className="mt-6">
              {/* Analytics controls bar */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Student Performance Analytics</h2>
                <div className="flex space-x-3">
                  <Button 
                    variant="outline" 
                    onClick={() => exportStudentData()}
                    disabled={isLoadingStruggleTopics}
                  >
                    Export Topic Data
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => {
                      // Export more comprehensive student data
                      // This would combine user data with their question history
                      alert("Full student report will be generated and downloaded");
                    }}
                  >
                    Export Full Student Report
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="col-span-1">
                  <CardHeader>
                    <CardTitle>Student Progress</CardTitle>
                    <CardDescription>
                      Average progress across all classes
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={classes?.map(cls => ({ 
                            name: cls.name,
                            progress: Math.floor(Math.random() * 30) + 50 // This would ideally come from real data
                          })) || []}
                          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip formatter={(value) => [`${value}%`, "Progress"]} />
                          <Bar dataKey="progress" fill="#0066FF" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="col-span-1">
                  <CardHeader>
                    <CardTitle>Topic Distribution</CardTitle>
                    <CardDescription>
                      Questions by topic area
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={struggleTopics || []}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="count"
                            nameKey="topic"
                            label={({ topic, percent }) => `${topic || "Unknown"}: ${(percent * 100).toFixed(0)}%`}
                          >
                            {(struggleTopics || []).map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="classes" className="mt-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Your Classes</h2>
                <Link href="/class-enrollment">
                  <a>
                    <Button>
                      Manage Classes
                    </Button>
                  </a>
                </Link>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Your Classes</CardTitle>
                  <CardDescription>
                    Manage your chemistry classes
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingClasses ? (
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-neutral-100 rounded-md"></div>
                      ))}
                    </div>
                  ) : !classes || classes.length === 0 ? (
                    <div className="text-center py-12 text-neutral-500">
                      <School className="h-12 w-12 mx-auto mb-4 text-neutral-300" />
                      <p className="text-lg font-medium">No classes created</p>
                      <p className="text-sm mb-6">You haven't created any classes yet.</p>
                      <Link href="/class-enrollment">
                        <a>
                          <Button>
                            Create Your First Class
                          </Button>
                        </a>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {classes.map((cls) => (
                        <div key={cls.id} className="border rounded-md p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-medium">{cls.name}</h3>
                              <div className="flex items-center mt-1">
                                <div className="text-sm text-neutral-500 mr-4">
                                  Class Code: <span className="font-mono font-bold">{cls.code}</span>
                                </div>
                                <div className="text-xs text-neutral-500">
                                  Created: {new Date(cls.createdAt).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Link href={`/class/${cls.id}`}>
                                <a>
                                  <Button variant="default">
                                    <Users className="mr-2 h-4 w-4" />
                                    View Students
                                  </Button>
                                </a>
                              </Link>
                              <Link href={`/class-enrollment?id=${cls.id}`}>
                                <a>
                                  <Button variant="outline">Manage Class</Button>
                                </a>
                              </Link>
                            </div>
                          </div>
                          {cls.description && (
                            <div className="mt-2 text-sm">
                              {cls.description}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              
              <Card className="mt-8">
                <CardHeader>
                  <CardTitle>Topic Requests from Students</CardTitle>
                  <CardDescription>
                    Students have requested help with these chemistry topics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoadingTopicRequests ? (
                    <div className="animate-pulse space-y-4">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="h-24 bg-neutral-100 rounded-md"></div>
                      ))}
                    </div>
                  ) : !topicRequests || topicRequests.length === 0 ? (
                    <div className="text-center py-8 text-neutral-500">
                      <Clock className="h-12 w-12 mx-auto mb-4 text-neutral-300" />
                      <p className="text-lg font-medium">No topic requests</p>
                      <p className="text-sm">Students haven't submitted any topic requests yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {topicRequests.filter(req => !req.resolved).map((request) => (
                        <div key={request.id} className="border rounded-md p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium flex items-center">
                                <span className="text-primary mr-2">{request.topic}</span>
                                <Badge variant="outline">Topic Request</Badge>
                              </div>
                              <div className="text-xs text-neutral-500 mt-1">
                                {new Date(request.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="mt-2 text-sm">{request.description}</div>
                          <div className="mt-4 flex justify-end">
                            <Button 
                              onClick={() => resolveTopicRequestMutation.mutate(request.id)}
                              disabled={resolveTopicRequestMutation.isPending}
                            >
                              {resolveTopicRequestMutation.isPending ? (
                                <>
                                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                                  Processing...
                                </>
                              ) : (
                                "Mark as Resolved"
                              )}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </main>
  );
};

export default ProfessorDashboard;
