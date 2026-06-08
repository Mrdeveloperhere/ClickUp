import Task from "../models/Task.js";
import User from "../models/User.js";
import  excelJS from "exceljs";



//@ desc all Export tasks report
// @route GET /api/reports/export/tasks
// @access Private (Admin only)
const exportTasksReport = async (req, res) => {
    try {

         const  tasks = await Task.find().populate("assignedTo", "name email");

         const workbook = new excelJS.Workbook();
            const worksheet = workbook.addWorksheet("Tasks Report");
            worksheet.columns = [
                { header: "ID", key: "_id", width: 30 },
                { header: "Title", key: "title", width: 30 },
                { header: "Description", key: "description", width: 30 },   

                { header: "Status", key: "status", width: 15 },
                { header: "Due Date", key: "dueDate", width: 20 },
                { header: "Assigned To", key: "assignedTo", width: 30 },
            ];

            tasks.forEach((task) => {
                const assignedTo = task.assignedTo.map((user)=> `${user.name} (${user.email})`).join(", ");
                worksheet.addRow({
                    _id: task._id.toString(),
                    title: task.title,
                    description: task.description,
                    status: task.status,
                    dueDate: task.dueDate ? task.dueDate.toISOString().split("T")[0] : "",
                    assignedTo: assignedTo,
                });
            });

            res.setHeader(
                "Content-Type",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            );
            res.setHeader(
                "Content-Disposition",
                "attachment; filename=tasks_report.xlsx"
            );

            return workbook.xlsx.write(res).then(() => {
                res.end();
            });


    }
    catch(error){
        res.status(500).json({message : "Failed to export tasks report", error : error.message});
    }
}


// @desc Export users report
// @route GET /api/reports/export/users
// @access Private (Admin only)
const exportUsersReport = async (req, res) => {
    try {

        const users = await User.find().select("name email role createdAt").lean();
        const userTasks = await Task.find().populate("assignedTo", "name");
         const userTaskMap = {};
         users.forEach((user) => {
            userTaskMap[user._id] = {
                name: user.name,
                email: user.email,
                taskCount: 0,
                pendingTasks: 0,
                completedTasks: 0,
                inProgressTasks: 0,

            };
         });
            userTasks.forEach((task) => {
                if(task.assignedTo){
                    task.assignedTo.forEach((assignedUser) => {
                        if(userTaskMap[assignedUser._id]){
                            userTaskMap[assignedUser._id].taskCount += 1;
                            if(task.status === "Pending"){
                                userTaskMap[assignedUser._id].pendingTasks += 1;
                            }
                            else if(task.status === "Completed"){
                                userTaskMap[assignedUser._id].completedTasks += 1;
                            }
                            else if(task.status === "In Progress"){
                                userTaskMap[assignedUser._id].inProgressTasks += 1;
                            }
                        }
                    });
                } 
            
    });

    const workbook = new excelJS.Workbook();
    const worksheet = workbook.addWorksheet("Users Report");
    worksheet.columns = [
        { header: "ID", key: "_id", width: 30 },
        { header: "Name", key: "name", width: 30 },
        { header: "Email", key: "email", width: 30 },
        { header: "Total Tasks", key: "taskCount", width: 15 },
        { header: "Pending Tasks", key: "pendingTasks", width: 15 },
        { header: "Completed Tasks", key: "completedTasks", width: 15 },
        { header: "In Progress Tasks", key: "inProgressTasks", width: 15 },
    ];

    Object.values(userTaskMap).forEach((user) => {
        worksheet.addRow({
            _id: user._id.toString(),
            name: user.name,
            email: user.email,
            taskCount: user.taskCount,
            pendingTasks: user.pendingTasks,
            completedTasks: user.completedTasks,
            inProgressTasks: user.inProgressTasks,
        });
     });

     res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
        "Content-Disposition",
        "attachment; filename=users_report.xlsx"
    );
    return workbook.xlsx.write(res).then(() => {
        res.end();
    });
}
    catch(error){
        res.status(500).json({message : "Failed to export users report", error : error.message});
    }   
}   


export { exportTasksReport, exportUsersReport };