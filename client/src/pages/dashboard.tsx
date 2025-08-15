import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Briefcase, Users, Wrench, Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import NewJobModal from "@/components/modals/new-job-modal";
import EmployeeModal from "../components/modals/employee-modal";
import type { Job, Employee } from "@shared/schema";

export default function Dashboard() {
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [jobFilter, setJobFilter] = useState("all");

  // Fetch data
  const { data: stats, isLoading: statsLoading } = useQuery<{
    activeJobs: number;
    availableEmployees: number;
    equipmentInUse: number;
    thisWeekJobs: number;
  }>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const { data: employees = [], isLoading: employeesLoading } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  // Filter jobs based on selected filter
  const filteredJobs = jobs.filter(job => {
    if (jobFilter === "all") return true;
    if (jobFilter === "active") return job.status === "in_progress";
    if (jobFilter === "completed") return job.status === "completed";
    if (jobFilter === "upcoming") return job.status === "scheduled";
    return true;
  });

  const getJobTypeColor = (type: string) => {
    switch (type) {
      case "builders-clean": return "bg-blue-100 text-blue-800";
      case "jetwashing": return "bg-green-100 text-green-800";
      case "high-level": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getJobTypeName = (type: string) => {
    switch (type) {
      case "builders-clean": return "Builders Clean";
      case "jetwashing": return "Jetwashing";
      case "high-level": return "High Level";
      default: return "Custom";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in_progress": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-green-100 text-green-800";
      case "scheduled": return "bg-blue-100 text-blue-800";
      case "cancelled": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getEmployeeInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  const getEmployeesForJob = (employeeIds: string[]) => {
    return employees.filter(emp => employeeIds.includes(emp.id));
  };

  if (statsLoading || jobsLoading || employeesLoading) {
    return (
      <div className="flex flex-col flex-1">
        <Header title="Dashboard" onNewJob={() => setShowNewJobModal(true)} />
        <main className="flex-1 overflow-y-auto bg-gray-50 p-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col flex-1">
        <Header title="Dashboard" onNewJob={() => setShowNewJobModal(true)} />
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="px-4 sm:px-6 lg:px-8 py-8">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                        <Briefcase className="w-4 h-4 text-primary" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Active Jobs</p>
                      <p className="text-2xl font-semibold text-gray-900" data-testid="stat-active-jobs">
                        {stats?.activeJobs || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center">
                        <Users className="w-4 h-4 text-success" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Available Employees</p>
                      <p className="text-2xl font-semibold text-gray-900" data-testid="stat-available-employees">
                        {stats?.availableEmployees || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-yellow-100 rounded-md flex items-center justify-center">
                        <Wrench className="w-4 h-4 text-warning" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Equipment in Use</p>
                      <p className="text-2xl font-semibold text-gray-900" data-testid="stat-equipment-in-use">
                        {stats?.equipmentInUse || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-8 h-8 bg-purple-100 rounded-md flex items-center justify-center">
                        <Calendar className="w-4 h-4 text-purple-600" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">This Week</p>
                      <p className="text-2xl font-semibold text-gray-900" data-testid="stat-this-week-jobs">
                        {stats?.thisWeekJobs || 0}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Current Jobs Overview */}
            <Card className="mb-8">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">Current Jobs</h2>
                  <div className="flex items-center space-x-2">
                    <Select value={jobFilter} onValueChange={setJobFilter}>
                      <SelectTrigger className="w-32" data-testid="select-job-filter">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Jobs</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              
              <div className="overflow-x-auto">
                {filteredJobs.length === 0 ? (
                  <div className="p-8 text-center text-gray-500" data-testid="text-no-jobs">
                    No jobs found matching the selected filter.
                  </div>
                ) : (
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Job Details
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Location
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Assigned Team
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Duration
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredJobs.map((job) => {
                        const assignedEmployees = getEmployeesForJob(job.assignedEmployees);
                        return (
                          <tr
                            key={job.id}
                            className="hover:bg-gray-50 cursor-pointer"
                            data-testid={`row-job-${job.id}`}
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{job.title}</div>
                                <Badge className={getJobTypeColor(job.type)}>
                                  {getJobTypeName(job.type)}
                                </Badge>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">{job.location}</div>
                              <div className="text-sm text-gray-500">{job.client}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex -space-x-1">
                                {assignedEmployees.slice(0, 3).map((employee) => (
                                  <div
                                    key={employee.id}
                                    className="w-8 h-8 bg-gray-300 rounded-full border-2 border-white flex items-center justify-center"
                                    title={employee.name}
                                  >
                                    <span className="text-xs font-medium text-gray-600">
                                      {getEmployeeInitials(employee.name)}
                                    </span>
                                  </div>
                                ))}
                                {assignedEmployees.length > 3 && (
                                  <div className="w-8 h-8 bg-gray-200 rounded-full border-2 border-white flex items-center justify-center">
                                    <span className="text-xs font-medium text-gray-600">
                                      +{assignedEmployees.length - 3}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge className={getStatusColor(job.status)}>
                                {job.status === "in_progress" && "In Progress"}
                                {job.status === "completed" && "Completed"}
                                {job.status === "scheduled" && "Scheduled"}
                                {job.status === "cancelled" && "Cancelled"}
                              </Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {job.estimatedDuration} day{job.estimatedDuration !== 1 ? "s" : ""}
                              <br />
                              <span className="text-xs text-gray-500">
                                {new Date(job.startDate).toLocaleDateString()}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </Card>

            {/* Employee Status & Calendar View */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Employee Status Panel */}
              <Card>
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Employee Status</h2>
                </div>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {employees.length === 0 ? (
                      <div className="text-center text-gray-500 py-8" data-testid="text-no-employees">
                        No employees found.
                      </div>
                    ) : (
                      employees.slice(0, 5).map((employee) => (
                        <div
                          key={employee.id}
                          className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                          onClick={() => setSelectedEmployee(employee)}
                          data-testid={`card-employee-${employee.id}`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-600">
                                {getEmployeeInitials(employee.name)}
                              </span>
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                              <div className="text-xs text-gray-500">{employee.role}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge 
                              className={
                                employee.status === "available" 
                                  ? "bg-green-100 text-green-800"
                                  : employee.status === "on_job"
                                  ? "bg-yellow-100 text-yellow-800" 
                                  : "bg-gray-100 text-gray-800"
                              }
                            >
                              {employee.status === "available" && "Available"}
                              {employee.status === "on_job" && "On Job"}
                              {employee.status === "unavailable" && "Unavailable"}
                            </Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <Button variant="outline" className="w-full" data-testid="button-view-all-employees">
                      View All Employees
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Weekly Calendar Overview */}
              <Card>
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Weekly Overview</h2>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" data-testid="button-previous-week">
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <span className="text-sm font-medium text-gray-900" data-testid="text-current-week">
                        {new Date().toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })} - {new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                      <Button variant="ghost" size="sm" data-testid="button-next-week">
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="grid grid-cols-7 gap-2 mb-4">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => (
                      <div key={day} className="text-center">
                        <div className="text-xs font-medium text-gray-500 mb-2">{day}</div>
                        <div className="text-sm font-semibold text-gray-900">
                          {new Date(Date.now() + index * 24 * 60 * 60 * 1000).getDate()}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="space-y-3">
                    {jobs.filter(job => job.status === "in_progress" || job.status === "scheduled").slice(0, 3).map((job) => (
                      <div key={job.id} className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                        <div className="w-3 h-3 bg-primary rounded-full"></div>
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">{job.title}</div>
                          <div className="text-xs text-gray-500">
                            {getEmployeesForJob(job.assignedEmployees).length} employee{getEmployeesForJob(job.assignedEmployees).length !== 1 ? "s" : ""}
                          </div>
                        </div>
                      </div>
                    ))}
                    {jobs.filter(job => job.status === "in_progress" || job.status === "scheduled").length === 0 && (
                      <div className="text-center text-gray-500 py-4" data-testid="text-no-weekly-jobs">
                        No jobs scheduled for this week.
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      {showNewJobModal && (
        <NewJobModal
          isOpen={showNewJobModal}
          onClose={() => setShowNewJobModal(false)}
        />
      )}
      
      {selectedEmployee && (
        <EmployeeModal
          employee={selectedEmployee}
          isOpen={!!selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
        />
      )}
    </>
  );
}
