import User from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import ProjectMember from "../models/projectmember.models.js";
import Task from "../models/task.models.js";
import mongoose from "mongoose";
import { uploadBuffer } from "../utils/cloudinary.js";
import { v2 as cloudinary } from "cloudinary";
import SubTask from "../models/subtasks.models.js";

const getTasks = async (req, res) => {
  const { projectID } = req.params;

  const tasks = await Task.find({ project: projectID }) // what if projectID is invalid
    .populate("assignedTo", "username")
    .populate("assignedBy", "username")
    .populate("project", "name")
    .sort({ createdAt: -1 })
    .lean();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { tasks, count: tasks.length },
        "Task fetched successfully",
      ),
    );
};

const createTask = async (req, res) => {
  const { projectID } = req.params;

  const { title, description, status, assignedTo } = req.body;

  const member = await ProjectMember.findOne({
    user: assignedTo,
    project: projectID,
  });
  if (!member)
    throw new ApiError(403, "assigned user is not member of this project");

  //  Upload files (req.files is [] if none were sent)
  const files = req.files ?? []; // if req.files is null or undefined then files = []
  const uploaded = await Promise.all(
    files.map((f) => uploadBuffer(f.buffer, { folder: `tasks/${projectID}` })),
  );

  const attachments = uploaded.map((im) => ({
    url: im.secure_url,
    publicId: im.public_id,
  }));

  try {
    const task = await Task.create({
      title: title,
      description: description,
      project: new mongoose.Types.ObjectId(projectID),
      assignedTo,
      assignedBy: req.user._id,
      status: status,
      attachments: attachments,
    });
    return res
      .status(201)
      .json(new ApiResponse(201, task, "Task created sucessfully"));
  } catch (err) {
    // trycatch when any of the one attachment fails to upload
    await Promise.allSettled(
      attachments.map((a) => cloudinary.uploader.destroy(a.publicId)),
    );
    throw err;
  }

  // Promise.all partial failure: if 1 of 5 uploads fails, the other 4 are already in Cloudinary
  // and Promise.all rejects. For production, use Promise.allSettled, delete the successes, and then throw.
};
import mongoose from "mongoose";

const getTaskById = async (req, res) => {
  const { projectId, taskId } = req.params;

  const [task] = await Task.aggregate([
    {
      $match: {
        _id: new mongoose.Types.ObjectId(taskId),
        project: new mongoose.Types.ObjectId(projectId), // task must belong to this project
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedTo",
        foreignField: "_id",
        as: "assignedTo",
        pipeline: [{ $project: { _id: 1, username: 1 } }],
      },
    },
    {
      $lookup: {
        from: "users",
        localField: "assignedBy",
        foreignField: "_id",
        as: "assignedBy",
        pipeline: [{ $project: { _id: 1, username: 1 } }],
      },
    },
    {
      $lookup: {
        from: "projects",
        localField: "project",
        foreignField: "_id",
        as: "project",
        pipeline: [{ $project: { _id: 1, name: 1 } }],
      },
    },
    {
      $lookup: {
        from: "subtasks",
        localField: "_id",
        foreignField: "task",
        as: "subtasks",
        pipeline: [{ $project: { _id: 1, title: 1, isCompleted: 1 } }],
      },
    },
    {
      $addFields: {
        assignedTo: { $first: "$assignedTo" },
        assignedBy: { $first: "$assignedBy" },
        project: { $first: "$project" },
      },
    },
    {
      $project: {
        title: 1,
        description: 1,
        status: 1,
        assignedTo: 1,
        assignedBy: 1,
        project: 1,
        subtasks: 1,
      },
    },
  ]);

  if (!task) {
    return res.status(404).json(new ApiError(404, "Task not found"))
  }

  return res.status(200).json(new ApiResponse(200, "task fetched successfully"))
};
         
const updateTask = async (req, res) => {
  // code
  const { title, description, project, assignedTo, status } = req.body; // frontend will have dropdown to select assignedTo field and backend will get the user id directly
  const { taskID, projectID } = req.params;

  if (assignedTo) {
    const member = await ProjectMember.find({
      user: assignedTo,
      project: projectID,
    });
    if (!member)
      throw new ApiError(403, "assigned user is not member of this project");
  }

  const task = await Task.findOneAndUpdate(
    { taskID, projectID },
    { title, description, project, assignedTo, status },
    { returnDocument: true },
  );
  if (!task) throw new ApiError(404, "This task is not found in the project");
  return res
    .status(200)
    .json(new ApiResponse(200, task, "Task updated successfully"));
};

const deleteTask = async (req, res) => {
  // code
  const { projectID, taskID } = req.params;
  const task = await Task.findByIdAndDelete(taskID);
  if (!task) throw new ApiError(404, "No task found to delete");
  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Task deleted successfully"));
};

// subtask controllers

const createSubTask = async (req, res) => {
  // code
  const { projectID, taskID } = req.params;
  const { title } = req.body;
  const task = await Task.findById(taskID);
  if (!task) throw new ApiError(404, "Task not found");

  const subTask = await SubTask.create({
    title,
    task: task._id,
    createdBy: req.user._id,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, subTask, "subtask created successfully"));
};
const updateSubTask = async (req, res) => {
  const { projectID, subTaskID } = req.params;
  const { title, isCompleted } = req.body;

  const subTask =await SubTask.findOneAndUpdate(
    {
      _id: subTaskID,
    },
    {
      title,
      isCompleted,
    },
    {
      returnDocument: true,
    },
  );

  if (!subTask) throw new ApiError(404, "No subtask found to update");
  return res.status(200).json(200, subTask, "Subtask updated successfully");
};

const deleteSubTask = async (req, res) => {
  const {projectID, subTaskID} = req.params
  
  const subtask = await SubTask.findOneAndDelete({_id: subTaskID})
  if(!subtask) throw new ApiError(404, "Subtask not found")
  
    return res
    .status(200)
    .json(new ApiResponse(200, {}, "Subtask deleted successfully"))
  // code

};

export { getTasks, createTask, updateTask, deleteTask, getTaskById, createSubTask, updateSubTask, deleteSubTask };
