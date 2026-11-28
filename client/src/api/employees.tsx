import axios from "axios";

const API = "http://localhost:5000/employees";

export const getEmployees = async () => {
  const response = await axios.get(API);
  return response.data;
};


export const addEmployee = async (name:string, email:string, department:string) => {
  const response = await axios.post(API, {name,email,department});
  return response.data;
}

// export const updateEmployee = async (id:number, name:string, email:string, department:string, active:boolean) => {
//   const response = await axios.put(`${API}/${id}`, {name,email,department,active});
//   return response.data;
// }

export const toggleActiveStatus = async (id:number) => {
  const response = await axios.patch(`${API}/${id}/toggle-active`);
  return response.data;
}

export const deleteEmployee = async (id:number) => {
  const response = await axios.delete(`${API}/${id}`);
  return response.data;
}












