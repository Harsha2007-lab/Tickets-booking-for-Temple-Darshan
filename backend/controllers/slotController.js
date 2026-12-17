import Slot from '../models/Slot.js';

// @desc    Get all available darshan slots
// @route   GET /api/slots
// @access  Public
export const getSlots = async (req, res) => {
    try {
        const filter = {};
        if (req.query.date) {
            const start = new Date(req.query.date);
            if (Number.isNaN(start.getTime())) {
                return res.status(400).json({ message: 'Invalid date query parameter' });
            }
            const end = new Date(start);
            end.setUTCHours(23, 59, 59, 999);
            start.setUTCHours(0, 0, 0, 0);
            filter.date = { $gte: start, $lte: end };
        }

        const slots = await Slot.find(filter).sort({ date: 1, time: 1 });
        res.json(slots);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new darshan slot
// @route   POST /api/slots
// @access  Private/Admin
export const createSlot = async (req, res) => {
    const { date, time, maxVisitors } = req.body;

    if (!date || !time || maxVisitors == null) {
        return res.status(400).json({ message: 'date, time, and maxVisitors are required' });
    }

    try {
        const slot = await Slot.create({
            date,
            time,
            maxVisitors,
        });
        res.status(201).json(slot);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Slot already exists for this date and time' });
        }
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a darshan slot
// @route   DELETE /api/slots/:id
// @access  Private/Admin
export const deleteSlot = async (req, res) => {
    try {
        const slot = await Slot.findById(req.params.id);
        if (!slot) {
            return res.status(404).json({ message: 'Slot not found' });
        }
        await slot.deleteOne();
        res.json({ message: 'Slot removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
