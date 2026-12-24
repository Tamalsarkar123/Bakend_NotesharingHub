import mongoose ,{Schema} from "mongoose";

const studentSchema = new Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        name: {
            type: String,
            required: [true, "Student name is required"],
            trim: true
        },

        rollNumber: {
            type: String,
            required: [true, "Roll number is required"],
            unique: true,
            trim: true,
            match: [
                /^\d{11}$/,
                "Roll number must contain exactly 11 digits"
            ]
        },

        department: {
            type: String,
            required: [true, "Department is required"],
            trim: true
        },

        course: {
            type: String,
            required: [true, "Course is required"],
            trim: true
        },

        semester: {
            type: Number,
            required: [true, "Semester is required"],
            min: [1, "Semester must be at least 1"],
            max: [8, "Semester cannot exceed 8"]
        },

        passingYear: {
            type: Number,
            required: [true, "Passing year is required"],
            validate: {
                validator: value => /^\d{4}$/.test(String(value)),
                message: "Passing year must contain exactly 4 digits"
            }
        },

        profileImage: {
            type: String,
            default: ""
        }
    },

       
    {
        timestamps: true
    }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
