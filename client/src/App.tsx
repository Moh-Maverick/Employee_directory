import { useState } from "react";
import "./App.css";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getEmployees,
  addEmployee,
  toggleActiveStatus,
  deleteEmployee,
} from "./api/employees";

type Employee = {
  id: number;
  name: string;
  email: string;
  department: string;
  active: boolean;
};

function App() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [filter, setFilter] = useState("all");

  const queryClient = useQueryClient();

  const{
    data:employees = [],
    isLoading,
    isError,
  } = useQuery<Employee[]>({
    queryKey: ["employees"],
    queryFn: getEmployees,
  });

  const addMutation = useMutation({
    mutationFn: (employeeData: { name: string; email: string; department: string }) =>
      addEmployee(employeeData.name, employeeData.email, employeeData.department),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
      setName("");
      setEmail("");
      setDepartment("");
    },
  });

const updateMutation = useMutation({
    mutationFn: toggleActiveStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });

  // Delete task
  const deleteMutation = useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] });
    },
  });

  // Handle adding a task
  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name.trim()) return;

    addMutation.mutate({
      name: name.trim(),
      email: email.trim(),
      department: department.trim(),
    });
  };

  // Toggle task status
  const toggleTask = (employee: Employee) => {
    updateMutation.mutate(employee.id);
  };

  // Filter tasks (returns json file)
  
  // Support APIs that return the list directly or wrap it in response data.
  const getEmployeeList = (value: unknown): Employee[] => {
    if (Array.isArray(value)) return value as Employee[];
    if (!value || typeof value !== "object") return [];

    const response = value as { employees?: unknown; data?: unknown };
    const nested = response.employees ?? response.data;
    if (Array.isArray(nested)) return nested as Employee[];
    if (nested && typeof nested === "object") {
      const nestedResponse = nested as { employees?: unknown; data?: unknown; results?: unknown };
      const items = nestedResponse.employees ?? nestedResponse.data ?? nestedResponse.results;
      if (Array.isArray(items)) return items as Employee[];
    }
    if (Array.isArray(response.data)) return response.data as Employee[];
    return [];
  };
  const employeeList = getEmployeeList(employees);

  const filteredTasks = employeeList.filter((employee: Employee) => {
    if (filter === "Inactive") return employee.active === false;
    if (filter === "Active") return employee.active === true;
    return true;
  });

  return (
    <div className="container">
      <h1>Employee Directory</h1>
      <p>Manage your employees</p>

      {/* Add Task Form */}
      <form onSubmit={handleSubmit} className="task-form">
        <input
          type="text"
          placeholder="Employee Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <textarea
          placeholder="Department"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
        />
        <textarea
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

      

        <button type="submit" disabled={addMutation.isPending}>
          {addMutation.isPending ? "Adding..." : "Add Employee"}
        </button>
      </form>

      {/* Filters */}
      <div className="filters">
        <button type="button" onClick={() => setFilter("all")}>All</button>
        <button type="button" onClick={() => setFilter("Inactive")}>Inactive</button>
        <button type="button" onClick={() => setFilter("Active")}>Active</button>
      </div>

      {/* Loading */}
      {isLoading && <p>Loading employees...</p>}

      {/* Error */}
      {isError && <p>Failed to fetch employees.</p>}

      {/* Employee List */}
      {!isLoading && !isError && (
        <div className="employee-list">
          {filteredTasks.length === 0 ? (
            <p>No employees found.</p>
          ) : (
            filteredTasks.map((employee: Employee) => (
              <div className="task-card" key={employee.id}>
                <h3>{employee.name}</h3>
                <p>{employee.email}</p>
                <p>{employee.department}</p>

                <span className={`status ${employee.active ? 'active' : 'inactive'}`}>
                  {employee.active ? 'Active' : 'Inactive'}
                </span>

                <div className="actions">
                  <button type="button" onClick={() => toggleTask(employee)}>
                    {employee.active? 'Inactive' : 'Active'}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteMutation.mutate(employee.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default App;