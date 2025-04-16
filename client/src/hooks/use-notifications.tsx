import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Bell } from "lucide-react";
import { Link } from "wouter";

// Types for topic request notifications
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

type NotificationsContextType = {
  unreadCount: number;
  markAllAsRead: () => void;
};

const NotificationsContext = createContext<NotificationsContextType | null>(null);

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [lastSeenRequestId, setLastSeenRequestId] = useState<number>(0);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  
  // Only fetch topic requests if the user is a professor
  const { data: topicRequests } = useQuery({
    queryKey: ['/api/topic-requests'],
    queryFn: async () => {
      const res = await fetch('/api/topic-requests');
      if (!res.ok) throw new Error('Failed to fetch topic requests');
      return res.json() as Promise<TopicRequest[]>;
    },
    enabled: !!user?.isProf,
    refetchInterval: 10000, // Refetch every 10 seconds
  });
  
  useEffect(() => {
    // If no requests or not a professor, return
    if (!topicRequests || !user?.isProf) return;
    
    // Find the newest unresolved request
    const unresolvedRequests = topicRequests.filter(req => !req.resolved);
    
    if (unresolvedRequests.length === 0) return;
    
    // Sort by creation date (newest first)
    const sortedRequests = [...unresolvedRequests].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    
    const newestRequest = sortedRequests[0];
    
    // Check if this is a new request we haven't seen yet
    if (newestRequest.id > lastSeenRequestId) {
      // Update the last seen ID
      setLastSeenRequestId(newestRequest.id);
      
      // Update unread count
      setUnreadCount(sortedRequests.length);
      
      // Get the student name
      const studentName = newestRequest.student?.fullName || 
        `${newestRequest.student?.firstName || ''} ${newestRequest.student?.lastName || ''}` || 
        newestRequest.student?.username || 'A student';
      
      // Show a toast notification for the new request
      toast({
        title: (
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            <span>New Topic Request</span>
          </div>
        ),
        description: (
          <div className="flex flex-col gap-1">
            <p><strong>{studentName}</strong> needs help with <strong>{newestRequest.topic}</strong></p>
            <Link 
              to={`/class/${newestRequest.professorId}?tab=requests`} 
              className="text-primary underline cursor-pointer text-sm"
            >
              View request
            </Link>
          </div>
        ),
        variant: "default",
        duration: 10000, // Show for 10 seconds
      });
    }
  }, [topicRequests, lastSeenRequestId, toast, user]);
  
  // Function to mark all notifications as read
  const markAllAsRead = () => {
    setUnreadCount(0);
  };
  
  return (
    <NotificationsContext.Provider value={{ unreadCount, markAllAsRead }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error("useNotifications must be used within a NotificationsProvider");
  }
  return context;
}