import mongoose, {Schema} from "mongoose";
import { AvailableTaskStatus, TaskStatusEnum } from "../utils/constants.js"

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

    attachment: { // can be img, pdf etc...
        type : [{
            url: String,
            mimeType: String,
            size: Number
        }]
    }
  },
  { timestamps: true },
);

const Task = mongoose.model("Task", taskSchema)

export default Task;