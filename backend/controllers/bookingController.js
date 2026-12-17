import Booking from '../models/Booking.js';
import Slot from '../models/Slot.js';

const TICKET_PRICES = {
    Free: 0,
    Special: 100,
    VIP: 500,
};

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private
export const createBooking = async (req, res) => {
    const { slotId, ticketType = 'Free' } = req.body;

    if (!slotId) {
        return res.status(400).json({ message: 'slotId is required' });
    }

    if (!(ticketType in TICKET_PRICES)) {
        return res.status(400).json({ message: 'Invalid ticketType' });
    }

    try {
        const slot = await Slot.findOneAndUpdate(
            {
                _id: slotId,
                $expr: { $lt: ['$bookedCount', '$maxVisitors'] },
            },
            { $inc: { bookedCount: 1 } },
            { new: true }
        );

        if (!slot) {
            const exists = await Slot.exists({ _id: slotId });
            if (!exists) {
                return res.status(404).json({ message: 'Slot not found' });
            }
            return res.status(400).json({ message: 'Slot is fully booked' });
        }

        const pricePaid = TICKET_PRICES[ticketType];
        const isFree = pricePaid === 0;

        try {
            const booking = await Booking.create({
                user: req.user._id,
                slot: slot._id,
                ticketType,
                status: isFree ? 'Confirmed' : 'Pending',
                pricePaid,
                paymentStatus: isFree ? 'Not Required' : 'Pending',
            });
            res.status(201).json(booking);
        } catch (createError) {
            // Roll back slot count if booking persistence fails
            await Slot.findByIdAndUpdate(slot._id, { $inc: { bookedCount: -1 } });
            throw createError;
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get bookings for the logged-in user
// @route   GET /api/bookings/my
// @access  Private
export const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ user: req.user._id })
            .populate('slot')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Private/Admin
export const getAllBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({})
            .populate('user', 'name email')
            .populate('slot')
            .sort({ createdAt: -1 });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
export const cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ message: 'Booking not found' });
        }

        const isOwner = booking.user.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to cancel this booking' });
        }

        if (booking.status === 'Cancelled') {
            return res.status(400).json({ message: 'Booking is already cancelled' });
        }

        booking.status = 'Cancelled';
        await booking.save();

        await Slot.findOneAndUpdate(
            { _id: booking.slot, bookedCount: { $gt: 0 } },
            { $inc: { bookedCount: -1 } }
        );

        res.json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
