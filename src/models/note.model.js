
import mongoose ,{Schema}from "mongoose";

const noteSchema = new Schema(
    {
        title: {
            type: String,
            required: [true, "Note title is required"],
            trim: true
        },

        description: {
            type: String,
            trim: true,
            default: ""
        },

        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true
        },

        fileUrl: {
            type: String,
            required: [true, "Note file is required"]
        },

        publicId: {
            type: String,
            required: true
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        department: {
            type: String,
            required: true,
            trim: true
        },

        course: {
            type: String,
            required: true,
            trim: true
        },

        semester: {
            type: Number,
            required: true,
            min: 1,
            max: 8
        },

        downloads: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;
