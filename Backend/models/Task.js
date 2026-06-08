import mongoose  from "mongoose";

const todoSchema = new mongoose.Schema(
    {
        title:{
            type: String ,
            required: true,
        },
       
        status:{
            type: String,
            enum: ['pending', 'in progress', 'completed'],
            default: 'pending',
        },
        }
);

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        description: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'in progress', 'completed'],
            default: 'pending',
        },
        assignedTo:[{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        }],
        priority: {
            type: String,
            enum: ['low', 'medium', 'high'],
            default: 'medium',
        },
        dueDate:{
            type:Date,
            required: true,

        },
        createBy:{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        attachments: [{
            type: String // Array of file URLs
        }],
        todoChecklist: [todoSchema], // Array of sub-tasks
        progress: {
            type: Number,
            default: 0,
        },

    },
    { timestamps: true }
);

const Task = mongoose.model('Task ', taskSchema);
export default Task;