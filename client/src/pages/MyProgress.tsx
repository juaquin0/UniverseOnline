import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import NavigationTab from "@/components/NavigationTab";
import { useQuestionHistory } from "@/hooks/use-question-history";
import { 
  LineChart, 
  Line, 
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

const MyProgress = () => {
  const { history, clearHistory } = useQuestionHistory();
  
  // We'd normally fetch this data from the API
  // For this demo, we're using mock data with some real data integrated
  const mockTopicsData = [
    { name: "Atomic Structure", progress: 85 },
    { name: "Chemical Bonding", progress: 72 },
    { name: "Periodic Table", progress: 90 },
    { name: "Stoichiometry", progress: 45 },
    { name: "Thermochemistry", progress: 60 },
  ];

  const mockWeeklyActivityData = [
    { day: "Mon", questions: 3, correct: 2 },
    { day: "Tue", questions: 5, correct: 4 },
    { day: "Wed", questions: 2, correct: 1 },
    { day: "Thu", questions: 7, correct: 5 },
    { day: "Fri", questions: 4, correct: 3 },
    { day: "Sat", questions: 2, correct: 2 },
    { day: "Sun", questions: 1, correct: 1 },
  ];

  // Generate topic distribution from question history
  const topicCounts: Record<string, number> = {};
  history.forEach(item => {
    if (item.topic) {
      topicCounts[item.topic] = (topicCounts[item.topic] || 0) + 1;
    }
  });
  
  // Convert to format needed for chart
  const struggleAreaData = Object.entries(topicCounts).map(([name, value]) => ({
    name,
    value
  }));
  
  // If no history data yet, use mock data
  const mockStruggleAreaData = [
    { name: "Understanding Reactions", value: 5 },
    { name: "Balancing Equations", value: 8 },
    { name: "Molecular Geometry", value: 3 },
    { name: "Electron Configuration", value: 2 },
  ];

  const displayedStruggleAreaData = struggleAreaData.length > 0 ? struggleAreaData : mockStruggleAreaData;
  
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];
  
  // Format date for display
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <main className="flex-grow flex flex-col">
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center space-x-4 h-16">
            <Link href="/">
              <a className="flex items-center text-primary font-medium">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 mr-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
                Back to Quiz
              </a>
            </Link>
          </div>
        </div>
      </div>

      <NavigationTab activeTab="My Progress" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-neutral-800">
            Your Learning Progress
          </h1>
          <p className="text-neutral-600">
            Track your progress and identify areas for improvement
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-medium mb-4">Topic Mastery</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mockTopicsData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={120}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip formatter={(value) => [`${value}%`, "Progress"]} />
                  <Bar dataKey="progress" fill="#0066FF" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-medium mb-4">Weekly Activity</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={mockWeeklyActivityData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="questions"
                    stroke="#6C63FF"
                    activeDot={{ r: 8 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="correct"
                    stroke="#34D399"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm md:col-span-2">
            <h2 className="text-lg font-medium mb-4">Recent Activity</h2>
            {history.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-neutral-200">
                  <thead>
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider"
                      >
                        Question
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider"
                      >
                        Topic
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider"
                      >
                        Date
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase tracking-wider"
                      >
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-neutral-200">
                    {history.slice(0, 10).map((item) => (
                      <tr key={item.id}>
                        <td className="px-6 py-4 text-sm font-medium text-neutral-900 max-w-md truncate">
                          <Link href={`/ai-help?id=${item.id}`}>
                            <a className="text-primary hover:text-primary-dark">
                              {item.question}
                            </a>
                          </Link>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                          {item.topic}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                          {formatDate(item.timestamp)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            Completed
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {history.length > 0 && (
                  <div className="mt-4 flex justify-end">
                    <button
                      onClick={clearHistory}
                      className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1 rounded text-sm"
                    >
                      Clear History
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-10 text-center">
                <p className="text-neutral-500">You haven't asked any questions yet.</p>
                <Link href="/">
                  <a className="mt-4 inline-block bg-primary text-white px-4 py-2 rounded-md text-sm font-medium">
                    Ask Your First Question
                  </a>
                </Link>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-lg font-medium mb-4">Areas of Focus</h2>
            <div className="h-64 flex items-center justify-center">
              {history.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={displayedStruggleAreaData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name.length > 12 ? name.substring(0, 10) + '...' : name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {displayedStruggleAreaData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value, name) => [`${value} questions`, name]} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <p className="text-neutral-500 text-center">
                    Ask questions to see your areas of focus
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default MyProgress;
