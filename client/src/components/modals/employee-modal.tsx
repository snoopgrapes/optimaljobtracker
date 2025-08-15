import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Mail, Phone, Plus } from "lucide-react";
import type { Employee, Comment, Job } from "@shared/schema";

interface EmployeeModalProps {
  employee: Employee;
  isOpen: boolean;
  onClose: () => void;
}

export default function EmployeeModal({ employee, isOpen, onClose }: EmployeeModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [newComment, setNewComment] = useState("");
  const [showAddComment, setShowAddComment] = useState(false);

  const { data: comments = [] } = useQuery<Comment[]>({
    queryKey: ["/api/employees", employee.id, "comments"],
    enabled: isOpen,
  });

  const { data: jobs = [] } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
    enabled: isOpen,
  });

  const addCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/comments", {
        employeeId: employee.id,
        content,
        author: "John Manager", // In a real app, this would come from auth
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employees", employee.id, "comments"] });
      setNewComment("");
      setShowAddComment(false);
      toast({
        title: "Success",
        description: "Comment added successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add comment",
        variant: "destructive",
      });
    },
  });

  const handleAddComment = () => {
    if (!newComment.trim()) {
      toast({
        title: "Error",
        description: "Please enter a comment",
        variant: "destructive",
      });
      return;
    }

    addCommentMutation.mutate(newComment);
  };

  const getEmployeeInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800";
      case "on_job": return "bg-yellow-100 text-yellow-800";
      case "unavailable": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusName = (status: string) => {
    switch (status) {
      case "available": return "Available";
      case "on_job": return "On Job";
      case "unavailable": return "Unavailable";
      default: return status;
    }
  };

  const getCurrentJob = () => {
    return jobs.find(job => 
      job.assignedEmployees.includes(employee.id) && 
      (job.status === "in_progress" || job.status === "scheduled")
    );
  };

  const currentJob = getCurrentJob();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-employee-profile">
        <DialogHeader>
          <DialogTitle>Employee Profile</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Employee Info */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
                  <span className="text-lg font-medium text-gray-600">
                    {getEmployeeInitials(employee.name)}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold text-gray-900" data-testid="text-employee-name">
                    {employee.name}
                  </h4>
                  <p className="text-sm text-gray-500" data-testid="text-employee-role">{employee.role}</p>
                  <div className="flex items-center space-x-4 mt-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Mail className="w-4 h-4 mr-1" />
                      {employee.email}
                    </div>
                    {employee.phone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="w-4 h-4 mr-1" />
                        {employee.phone}
                      </div>
                    )}
                  </div>
                  <div className="mt-3">
                    <Badge className={getStatusColor(employee.status)} data-testid="badge-employee-status">
                      {getStatusName(employee.status)}
                    </Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Current Assignment */}
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Current Assignment</h5>
            {currentJob ? (
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm font-medium text-gray-900" data-testid="text-current-job">
                    {currentJob.title}
                  </div>
                  <div className="text-xs text-gray-500">
                    {currentJob.location} • {currentJob.client}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(currentJob.startDate).toLocaleDateString()} • {currentJob.estimatedDuration} day{currentJob.estimatedDuration !== 1 ? "s" : ""}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm text-gray-500" data-testid="text-no-current-assignment">
                    No current assignment
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          
          {/* Comments Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h5 className="text-sm font-medium text-gray-700">Comments & Notes</h5>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddComment(!showAddComment)}
                data-testid="button-add-comment"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add Comment
              </Button>
            </div>
            
            {/* Add Comment Form */}
            {showAddComment && (
              <Card className="mb-4">
                <CardContent className="p-4">
                  <Textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a comment about this employee..."
                    rows={3}
                    className="mb-3"
                    data-testid="textarea-new-comment"
                  />
                  <div className="flex justify-end space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => {
                        setShowAddComment(false);
                        setNewComment("");
                      }}
                      data-testid="button-cancel-comment"
                    >
                      Cancel
                    </Button>
                    <Button 
                      size="sm"
                      onClick={handleAddComment}
                      disabled={addCommentMutation.isPending || !newComment.trim()}
                      data-testid="button-save-comment"
                    >
                      {addCommentMutation.isPending ? "Saving..." : "Add Comment"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* Comments List */}
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {comments.length === 0 ? (
                <div className="text-center text-gray-500 py-8" data-testid="text-no-comments">
                  No comments yet. Add the first comment about this employee.
                </div>
              ) : (
                comments
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((comment) => (
                    <Card key={comment.id}>
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-900" data-testid={`text-comment-author-${comment.id}`}>
                            {comment.author}
                          </span>
                          <span className="text-xs text-gray-500" data-testid={`text-comment-date-${comment.id}`}>
                            {new Date(comment.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700" data-testid={`text-comment-content-${comment.id}`}>
                          {comment.content}
                        </p>
                      </CardContent>
                    </Card>
                  ))
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
