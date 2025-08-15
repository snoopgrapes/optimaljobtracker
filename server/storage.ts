import { type Employee, type InsertEmployee, type Job, type InsertJob, type Equipment, type InsertEquipment, type Comment, type InsertComment } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Employee methods
  getEmployee(id: string): Promise<Employee | undefined>;
  getAllEmployees(): Promise<Employee[]>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, updates: Partial<Employee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;

  // Job methods
  getJob(id: string): Promise<Job | undefined>;
  getAllJobs(): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined>;
  deleteJob(id: string): Promise<boolean>;

  // Equipment methods
  getEquipment(id: string): Promise<Equipment | undefined>;
  getAllEquipment(): Promise<Equipment[]>;
  createEquipment(equipment: InsertEquipment): Promise<Equipment>;
  updateEquipment(id: string, updates: Partial<Equipment>): Promise<Equipment | undefined>;
  deleteEquipment(id: string): Promise<boolean>;

  // Comment methods
  getComment(id: string): Promise<Comment | undefined>;
  getCommentsByEmployee(employeeId: string): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  deleteComment(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private employees: Map<string, Employee> = new Map();
  private jobs: Map<string, Job> = new Map();
  private equipment: Map<string, Equipment> = new Map();
  private comments: Map<string, Comment> = new Map();

  constructor() {
    // Initialize with sample data for testing
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    // Sample employees
    const employee1 = await this.createEmployee({
      name: "Sarah Johnson",
      email: "sarah.johnson@company.com",
      role: "Team Leader",
      phone: "555-0123",
      status: "available"
    });

    const employee2 = await this.createEmployee({
      name: "Mike Chen",
      email: "mike.chen@company.com", 
      role: "Cleaner",
      phone: "555-0124",
      status: "available"
    });

    const employee3 = await this.createEmployee({
      name: "Emma Wilson",
      email: "emma.wilson@company.com",
      role: "Specialist",
      phone: "555-0125", 
      status: "available"
    });

    // Sample equipment
    await this.createEquipment({
      name: "Pressure Washer Pro 3000",
      type: "pressure-washer",
      status: "available"
    });

    await this.createEquipment({
      name: "Industrial Vacuum XL",
      type: "vacuum", 
      status: "available"
    });

    await this.createEquipment({
      name: "Safety Harness Set",
      type: "safety-gear",
      status: "available"
    });
  }

  // Employee methods
  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async getAllEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values());
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = {
      ...insertEmployee,
      id,
      phone: insertEmployee.phone || null,
      status: insertEmployee.status || "available",
      createdAt: new Date(),
    };
    this.employees.set(id, employee);
    return employee;
  }

  async updateEmployee(id: string, updates: Partial<Employee>): Promise<Employee | undefined> {
    const employee = this.employees.get(id);
    if (!employee) return undefined;
    
    const updated = { ...employee, ...updates };
    this.employees.set(id, updated);
    return updated;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }

  // Job methods
  async getJob(id: string): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getAllJobs(): Promise<Job[]> {
    return Array.from(this.jobs.values());
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = randomUUID();
    const job: Job = {
      ...insertJob,
      id,
      status: insertJob.status || "scheduled",
      description: insertJob.description || null,
      endDate: insertJob.endDate || null,
      assignedEmployees: insertJob.assignedEmployees || [],
      equipmentIds: insertJob.equipmentIds || [],
      createdAt: new Date(),
    };
    this.jobs.set(id, job);
    
    // Update assigned employees status to on_job
    const employeeIds = Array.isArray(job.assignedEmployees) ? job.assignedEmployees : [];
    for (const employeeId of employeeIds) {
      const employee = this.employees.get(employeeId);
      if (employee) {
        await this.updateEmployee(employeeId, { status: "on_job" });
      }
    }
    
    // Update equipment status to in_use
    const equipmentIds = Array.isArray(job.equipmentIds) ? job.equipmentIds : [];
    for (const equipmentId of equipmentIds) {
      const equipment = this.equipment.get(equipmentId);
      if (equipment) {
        await this.updateEquipment(equipmentId, { status: "in_use", currentJobId: id });
      }
    }
    
    return job;
  }

  async updateJob(id: string, updates: Partial<Job>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    
    const updated = { ...job, ...updates };
    this.jobs.set(id, updated);
    
    // If job is completed, update employee and equipment status
    if (updates.status === "completed") {
      for (const employeeId of updated.assignedEmployees) {
        await this.updateEmployee(employeeId, { status: "available" });
      }
      
      for (const equipmentId of updated.equipmentIds) {
        await this.updateEquipment(equipmentId, { status: "available", currentJobId: null });
      }
    }
    
    return updated;
  }

  async deleteJob(id: string): Promise<boolean> {
    const job = this.jobs.get(id);
    if (!job) return false;
    
    // Free up assigned resources
    for (const employeeId of job.assignedEmployees) {
      await this.updateEmployee(employeeId, { status: "available" });
    }
    
    for (const equipmentId of job.equipmentIds) {
      await this.updateEquipment(equipmentId, { status: "available", currentJobId: null });
    }
    
    return this.jobs.delete(id);
  }

  // Equipment methods
  async getEquipment(id: string): Promise<Equipment | undefined> {
    return this.equipment.get(id);
  }

  async getAllEquipment(): Promise<Equipment[]> {
    return Array.from(this.equipment.values());
  }

  async createEquipment(insertEquipment: InsertEquipment): Promise<Equipment> {
    const id = randomUUID();
    const equipment: Equipment = {
      ...insertEquipment,
      id,
      status: insertEquipment.status || "available",
      currentJobId: insertEquipment.currentJobId || null,
      createdAt: new Date(),
    };
    this.equipment.set(id, equipment);
    return equipment;
  }

  async updateEquipment(id: string, updates: Partial<Equipment>): Promise<Equipment | undefined> {
    const equipment = this.equipment.get(id);
    if (!equipment) return undefined;
    
    const updated = { ...equipment, ...updates };
    this.equipment.set(id, updated);
    return updated;
  }

  async deleteEquipment(id: string): Promise<boolean> {
    return this.equipment.delete(id);
  }

  // Comment methods
  async getComment(id: string): Promise<Comment | undefined> {
    return this.comments.get(id);
  }

  async getCommentsByEmployee(employeeId: string): Promise<Comment[]> {
    return Array.from(this.comments.values()).filter(comment => comment.employeeId === employeeId);
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = {
      ...insertComment,
      id,
      createdAt: new Date(),
    };
    this.comments.set(id, comment);
    return comment;
  }

  async deleteComment(id: string): Promise<boolean> {
    return this.comments.delete(id);
  }
}

export const storage = new MemStorage();
