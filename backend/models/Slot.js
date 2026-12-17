import mongoose from 'mongoose';

const slotSchema = mongoose.Schema(
    {
        date: {
            type: Date,
            required: true,
        },
        time: {
            type: String, // e.g., '09:00 AM - 10:00 AM'
            required: true,
        },
        maxVisitors: {
            type: Number,
            required: true,
        },
        bookedCount: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

// Ensure a same time slot is not created twice for the same date
slotSchema.index({ date: 1, time: 1 }, { unique: true });

const Slot = mongoose.model('Slot', slotSchema);

export default Slot;
