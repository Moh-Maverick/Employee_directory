const express = require("express");
const cors = require("cors");
const db = require("./src/db");
const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Task Manager API is running");
});


app.get("/employees", async (req, res) => {
  try {
    const employees = await db("employee").select("*").orderBy("id", "desc");
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


app.get("/employees/:id", async (req, res) => {
  try {
    const employees = await db("employee")
      .where({ id: req.params.id })
      .first();

    if (!employees) {
      return res.status(404).json({ message: "Employee not found" });
  }

    res.json(employees);
} catch (error) {
  res.status(500).json({ error: error.message });
}
});
  

app.post("/employees", async (req,res) => {
    try{
        const {name, email, department} = req.body;
        if(!name || !email || !department){
            return res.status(400).json({message: "Name, email and department are required"});
        }

        const existingEmployee = await db("employee").where({email}).first();
        if(existingEmployee){
            return res.status(400).json({message: "Email already exists"});
        }

        const [id] = await db("employee").insert({
            name: name.trim(),
            email: email.trim(),
            department: department.trim(),
            active: true,
        });

        const newEmployee = await db("employee").where({ id }).first();
        res.status(201).json(newEmployee);

    }
    catch(error){
        res.status(500).json({error:error.message});
    }
});



//patch employee toggle active status

app.patch("/employees/:id/toggle-active", async (req, res) => {
    try {
        const employee = await db("employee").where ({id: req.params.id}).first();
        if(!employee){
            return res.status(404).json({message: "Employee not found"});
        }
        const updatedEmployee = await db("employee").where({id: req.params.id}).update({
            ACTIVE: !employee.ACTIVE,
        });
        res.json({ ...employee, ACTIVE: !employee.ACTIVE });
    }
    catch(error){
        res.status(500).json({error:error.message});
    }
});

// delete employee by id

app.delete("/employees/:id", async (req, res) => {
    try {
        const deleted = await db("employee").where({id: req.params.id}).delete();
        if(!deleted){
            return res.status(404).json({message: "Employee not found"});
        }
        res.json({ message: "Employee deleted successfully" });
    }
    catch(error){
        res.status(500).json({error:error.message});
    }
});








// UPDATE a task
app.put("/api/tasks/:id", async (req, res) => {
  try {
    const { title, description, status } = req.body;
    const id = req.params.id;

    const existingTask = await db("tasks").where({ id }).first();

    if (!existingTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    await db("tasks").where({ id }).update({
      title: title ?? existingTask.title,
      description: description ?? existingTask.description,
      status: status ?? existingTask.status,
    });

    const updatedTask = await db("tasks").where({ id }).first();

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE a task
app.delete("/api/tasks/:id", async (req, res) => {
  try {
    const deleted = await db("tasks")
      .where({ id: req.params.id })
      .delete();

    if (!deleted) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});