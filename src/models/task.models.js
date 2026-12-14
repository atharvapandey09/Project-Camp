import mongoose, {Schema} from "mongoose";
import { AvailableTaskStatus, TaskStatusEnum } from "../utils/constants.js"
import { _default } from "zod";

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    description: {
      type: String,
    },

    project: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
        type:String,
        enum: AvailableTaskStatus,
        default: TaskStatusEnum.TODO
    },

    attachments: [
      {
        url : {type: String, required: true},
        pubclicId : { type: String, required: true}
      },
     
    ],
  },
  { timestamps: true },
);

const Task = mongoose.model("Task", taskSchema)

export default Task;