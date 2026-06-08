import Task from "../models/Task.js";

// @desc    Get all tasks
// @route   GET /api/tasks
// @access  Private
 const getTasks = async (req, res) => {
    try {
        const  {status} = req.query;
        let filter = {};

        if(status){
            filter.status = status;
        }

        let tasks;
        if(req.user.role === "admin"){
            tasks = await Task.find(filter).populate("assignedTo", "name email");
        }
        else{
            tasks = await Task.find({ ...filter, assignedTo: req.user._id }).populate("assignedTo", "name email");
        }


        // Add task counts completion percentage
        tasks = await Promise.all(
            tasks.map(async (task)=>{
                const completedCount  = task.todoChecklist.filter(item => item.completed).length;
                return{...task._doc, completedToDoCount: completedCount};

            })
        );

        //status summary count
        const allTasks = await Task.countDocuments( req.user.role === "admin" ? {} : { assignedTo: req.user._id });
        const pendingTasks = await Task.countDocuments({ ...filter,...( req.user.role === "admin" && { assignedTo: req.user._id }), status: "pending" });
        const inProgressTasks = await Task.countDocuments({ ...filter,...( req.user.role === "admin" && { assignedTo: req.user._id }), status: "in-progress" });
        const completedTasks = await Task.countDocuments({ ...filter,...( req.user.role === "admin" && { assignedTo: req.user._id }), status: "completed" });
        
         res.json({
            tasks,
            summary: {
                all: allTasks,
                pending: pendingTasks,
                inProgress: inProgressTasks,
                completed: completedTasks,
            }
        });

    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
}

 // @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res) => {
    try{
         const task = await  Task.findById(req.params.id).populate("assignedTo", "name email profileImageUrl");
         if (!task){
            return res.status(404).json({ message: "Task not found" });
         }
         res.json(task);
    }
    catch(error){
        res.status(500).json({ message: error.message });
    }
}

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private/Admin
const createTask = async (req, res) => {
    try{
        const {
            title,
            description,
            priority,
            assignedTo,
            status,
            attachments,
            todoChecklist,
            dueDate,
        } = req.body;

        if (!Array.isArray(assignedTo)){
            return res.status(400).json({ message: "assignedTo must be an array of user IDs" });
        }
        const task = await Task.create({
            title,
            description,
            priority,
            assignedTo,
            status,
            attachments,
            todoChecklist,
            dueDate,
            createdBy: req.user._id,
        })
        const createdTask = await task.save();
        res.status(201).json({ message: "Task created successfully", task: createdTask });
        
    }
    catch(error){
        res.status(500).json({ message: error.message });
    }

}


// @desc    Update a task info
// @route   PUT /api/tasks/:id
// @access  Private 
const updateTask = async (req, res) => {
    try{
          const task = await Task.findById(req.params.id);
          if (!task) return res.status(404).json({ message: "Task not found" });

          task.title = req.body.title || task.title;
          task.description = req.body.description || task.description;
          task.priority = req.body.priority || task.priority;
          task.status = req.body.status || task.status;
          task.dueDate = req.body.dueDate || task.dueDate;
          task.attachments = req.body.attachments || task.attachments;
          task.todoChecklist = req.body.todoChecklist || task.todoChecklist;
          task.assignedTo = req.body.assignedTo || task.assignedTo;
          

        if (req.body.assignedTo ){
            if (!Array.isArray(req.body.assignedTo)){
                return res.status(400).json({ message: "assignedTo must be an array of user IDs" });
            }
            task.assignedTo = req.body.assignedTo;
        }
        const updatedTask = await task.save();
        res.json({ message: "Task updated successfully", task: updatedTask });
    }
    catch(error){
            res.status(500).json({ message: error.message });
        }   
}

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private/Admin
 const deleteTask = async (req, res) => {
    try{
         const task = await Task.findById(req.params.id);
         if (!task) return res.status(404).json({ message: "Task not found" });

         await task.deleteOne()
         res.json({ message: "Task deleted successfully" });
    }
    catch(error){
        res.status(500).json({ message: error.message });
    }
}
 
// @desc    Update task status
// @route   PUT /api/tasks/:id/status
// @access  Private
    const updateTaskStatus = async (req, res) => {
    try{
          const  task = await Task.findById(req.params.id);
          if (!task) return res.status (404).json({ message: "Task not found" });

          const isAssigned = task.assignedTo.some(
             (userId) => userId.toString() === req.user._id.toString()
            );
          
          if (!isAssigned && req.user.role !== "admin"){
            return res.status(403).json({ message: "You are not assigned to this task" });
          }

          task.status = req.body.status || task.status;
          if (task.status === "completed"){
            task.todoChecklist.forEach((item)=>(item.completed = true));
            task.progress = 100;
          }

        const updatedTask = await task.save();
        res.json({ message: "Task status updated successfully", task: updatedTask });
    }
    catch(error){
            res.status(500).json({ message: error.message });
        }
}

// @desc    Update task checklist
// @route   PUT /api/tasks/:id/todo
// @access  Private
    const updateTaskChecklist = async (req, res) => {
    try{
             const { todoChecklist} = req.body;
             const task = await Task.findById(req.params.id);
             if (!task) return  res.status(404).json({ message: "Task not found" });

             if(!task.assignedTo.includes(req.user._id) && req.user.role !== "admin"){
                return res.status(403).json({ message: "You are not assigned to this task" });
             }
                
             task.todoChecklist = todoChecklist; // replace the entire checklist with the updated one from the request

             //auto update progress 
             const completedCount = task.todoChecklist.filter(item => item.completed).length;
                const totalItems = task.todoChecklist.length;
             task.progress = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

             //auto-mark
             if (task.progress ===100){
                task.status = "completed";
             }
             else if(task.progress > 0){
                task.status = "in-progress";
             }
             else{
                task.status = "pending";
             }

             await task.save();
             const updatedTask = await Task.findById(req.params.id).populate("assignedTo", "name email  profileImageUrl");
                res.json({ message: "Task checklist updated successfully", task: updatedTask });
    }
    catch(error){
            res.status(500).json({ message: error.message });
        }
}       

// @desc    Get dashboard data admin
// @route   GET /api/tasks/dashboard
// @access  Private
const getDashboard = async (req, res) => {
       try{
         const  totalTasks = await Task.countDocuments();
         const pendingTaks = await Task.countDocuments({ status: "pending" });
         const completedTasks = await Task.countDocuments({ status: "completed" });
         const overdueTasks = await Task.countDocuments({
            status: { $ne: "completed" }, // not equal to completed 
            dueDate: { $lt: new Date() }, // due date is in the past
         });

         // esnsure all possible status are included in the summary
         const taskStatus = ["pending", "in-progress", "completed"];
         const taskDistributionRaw = await Task.aggregate([
            { $group: { _id: "$status", count: { $sum: 1 } } },
         ]);
         const taskDistribution =  taskStatus.reduce((acc, status) => {
            const formattedKey= status.replace(/-/g, "_"); // remove hyphens for better key formatting
            acc[formattedKey] = taskDistributionRaw.find(item => item._id === status)?.count || 0;
            return acc;
         }, {});
         taskDistribution['all'] = totalTasks;

         // ensure all priority levels are included in the summary
         const taskPriority = ["low", "medium", "high"];
            const taskPrioritylevelsRaw = await Task.aggregate([
            { $group: { _id: "$priority", count: { $sum: 1 } } },
            ]);
            const taskPrioritylevels = taskPriority.reduce((acc, priority) => {
                acc[priority] = taskPrioritylevelsRaw.find(item => item._id === priority)?.count || 0;
                return acc;
            }, {});
            
            // fetch recent tasks
            const recentTasks = await Task.find()
                .sort({ createdAt: -1 })
                .limit(10)
                .select("title status priority createdAt");
            res.status(200).json({
                statistics:{
                    totalTasks,
                    pendingTaks,
                    completedTasks,
                    overdueTasks,
                },
                charts:{
                    taskDistribution,
                     taskPrioritylevels,
                },
                recentTasks,
            });
        }
    catch(error){
        res.status(500).json({ message: error.message });
    }
}

// @desc    Get user dashboard data
// @route   GET /api/tasks/user-dashboard
// @access  Private
const getUserDashboardData = async (req, res) => {
    try{
          const userId = req.user._id;  // Fetch user-specific task counts

          //fetch statistics for the user
           const totalTasks = await Task.countDocuments({ assignedTo: userId });
            const pendingTasks = await Task.countDocuments({ assignedTo: userId, status: "pending" });
            const inProgressTasks = await Task.countDocuments({ assignedTo: userId, status: "in-progress" });
            const completedTasks = await Task.countDocuments({ assignedTo: userId, status: "completed" });
            const overdueTasks = await Task.countDocuments({
                assignedTo: userId,
                status: { $ne: "completed" },
                dueDate: { $lt: new Date() },
            });


            // tasks for the user distribution by status
            const taskStatus = ["pending", "in-progress", "completed"];
            const taskDistributionRaw = await Task.aggregate([
                { $match: { assignedTo: userId } },
                { $group: { _id: "$status", count: { $sum: 1 } } },
            ]);


            const taskDistribution = taskStatus.reduce((acc, status)=> {
            const  formattedKey = status.replace(/-/g, "_");
            acc[formattedKey] = taskDistributionRaw.find(item => item._id === status)?.count || 0;
            return acc;
            },{});
            taskDistribution['all'] = totalTasks;

            //fetch recent tasks for the user priority
            const taskPriority = ["low", "medium", "high"];
            const taskPriorityLevelsRaw = await Task.aggregate([
                { $match: { assignedTo: userId } },
                { $group: { _id: "$priority", count: { $sum: 1 } } },
            ]);
            const taskPriorityLevels = taskPriority.reduce((acc, priority) => {
                acc[priority] = taskPriorityLevelsRaw.find(item => item._id === priority)?.count || 0;
                return acc;
            }, {});

            //fetch recent tasks for the user
            const recentTasks = await Task.find({ assignedTo: userId })
                .sort({ createdAt: -1 })
                .limit(10)
                .select("title status priority createdAt");
           
           
           
           
           
           res.status(200).json({
                statistics: {
                    totalTasks,
                    pendingTasks,
                    inProgressTasks,
                    completedTasks,
                    overdueTasks,
                },
                charts: {
                    taskDistribution,
                    taskPriorityLevels,
                },
                recentTasks,
            });
        }
    catch(error){
        res.status(500).json({ message: error.message });
    }
}



export { getTasks, getTaskById, createTask, updateTask, deleteTask, updateTaskStatus, updateTaskChecklist, getDashboard, getUserDashboardData };