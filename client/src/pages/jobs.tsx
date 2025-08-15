import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";
import NewJobModal from "@/components/modals/new-job-modal";
import type { Job, Employee } from "@shared/schema";

export default function Jobs() {
  const [showNewJobModal, setShowNewJobModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const { data: employees = [] } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  // Filter and search jobs
  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.client.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    const matchesType = typeFilter === "all" || job.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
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

  const getStatusName = (status: string) => {
    switch (status) {
      case "in_progress": return "In Progress";
      case "completed": return "Completed";
      case "scheduled": return "Scheduled";
      case "cancelled": return "Cancelled";
      default: return status;
    }
  };

  const getEmployeeNames = (employeeIds: string[]) => {
    return employees
      .filter(emp => employeeIds.includes(emp.id))
      .map(emp => emp.name)
      .join(", ");
  };

  if (jobsLoading) {
    return (
      <div className="flex flex-col flex-1">
        <Header title="Jobs" onNewJob={() => setShowNewJobModal(true)} />
        <main className="flex-1 overflow-y-auto bg-gray-50 p-8">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="h-32 bg-gray-200 rounded"></div>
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
        <Header title="Jobs" onNewJob={() => setShowNewJobModal(true)} />
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <div className="px-4 sm:px-6 lg:px-8 py-8">
            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search jobs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-jobs"
                  />
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger data-testid="select-status-filter">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger data-testid="select-type-filter">
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="builders-clean">Builders Clean</SelectItem>
                    <SelectItem value="jetwashing">Jetwashing</SelectItem>
                    <SelectItem value="high-level">High Level</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                    setTypeFilter("all");
                  }}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </div>
            </div>

            {/* Jobs Grid */}
            {filteredJobs.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <div className="text-gray-500" data-testid="text-no-jobs">
                    {searchTerm || statusFilter !== "all" || typeFilter !== "all"
                      ? "No jobs found matching your filters."
                      : "No jobs created yet. Create your first job to get started."}
                  </div>
                  {!searchTerm && statusFilter === "all" && typeFilter === "all" && (
                    <Button 
                      onClick={() => setShowNewJobModal(true)}
                      className="mt-4"
                      data-testid="button-create-first-job"
                    >
                      Create First Job
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.map((job) => (
                  <Card key={job.id} className="hover:shadow-md transition-shadow" data-testid={`card-job-${job.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-2">{job.title}</CardTitle>
                          <Badge className={getJobTypeColor(job.type)}>
                            {getJobTypeName(job.type)}
                          </Badge>
                        </div>
                        <Badge className={getStatusColor(job.status)}>
                          {getStatusName(job.status)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-500">Location</p>
                          <p className="text-sm text-gray-900">{job.location}</p>
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-500">Client</p>
                          <p className="text-sm text-gray-900">{job.client}</p>
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-500">Duration</p>
                          <p className="text-sm text-gray-900">
                            {job.estimatedDuration} day{job.estimatedDuration !== 1 ? "s" : ""}
                          </p>
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium text-gray-500">Start Date</p>
                          <p className="text-sm text-gray-900">
                            {new Date(job.startDate).toLocaleDateString()}
                          </p>
                        </div>
                        
                        {job.assignedEmployees.length > 0 && (
                          <div>
                            <p className="text-sm font-medium text-gray-500">Assigned Team</p>
                            <p className="text-sm text-gray-900">
                              {getEmployeeNames(job.assignedEmployees) || "No employees assigned"}
                            </p>
                          </div>
                        )}
                        
                        {job.description && (
                          <div>
                            <p className="text-sm font-medium text-gray-500">Description</p>
                            <p className="text-sm text-gray-700 line-clamp-3">{job.description}</p>
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <Button variant="outline" className="w-full" data-testid={`button-view-job-${job.id}`}>
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* New Job Modal */}
      {showNewJobModal && (
        <NewJobModal
          isOpen={showNewJobModal}
          onClose={() => setShowNewJobModal(false)}
        />
      )}
    </>
  );
}
