import { useCallback, useEffect, useState } from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import api from '../api';

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export default function AdminPage() {
  const [slots, setSlots] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00 AM - 10:00 AM');
  const [maxVisitors, setMaxVisitors] = useState(50);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadData = useCallback(async () => {
    setError('');
    try {
      const [slotsRes, bookingsRes] = await Promise.all([
        api.get('/slots'),
        api.get('/bookings'),
      ]);
      setSlots(slotsRes.data);
      setBookings(bookingsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data.');
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    setMessage('');

    try {
      await api.post('/slots', {
        date,
        time,
        maxVisitors: Number(maxVisitors),
      });
      setMessage('Darshan slot created.');
      setDate('');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create slot.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteSlot = async (id) => {
    setError('');
    setMessage('');
    try {
      await api.delete(`/slots/${id}`);
      setMessage('Slot removed.');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete slot.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Admin Dashboard</h1>
        <p className="text-sm text-stone-500">Create darshan slots and monitor devotee bookings.</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
          {error}
        </div>
      )}

      {message && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {message}
        </div>
      )}

      <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-stone-900">Add New Darshan Slot</h2>
        <form onSubmit={handleCreateSlot} className="grid gap-4 sm:grid-cols-4 items-end">
          <div>
            <label htmlFor="slotDate" className="block text-xs font-medium text-stone-600 mb-1">
              Date
            </label>
            <input
              id="slotDate"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label htmlFor="slotTime" className="block text-xs font-medium text-stone-600 mb-1">
              Time Range
            </label>
            <input
              id="slotTime"
              type="text"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              placeholder="09:00 AM - 10:00 AM"
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label htmlFor="maxVisitors" className="block text-xs font-medium text-stone-600 mb-1">
              Max Visitors
            </label>
            <input
              id="maxVisitors"
              type="number"
              min="1"
              required
              value={maxVisitors}
              onChange={(e) => setMaxVisitors(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{creating ? 'Creating...' : 'Add Slot'}</span>
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-stone-900">Manage Slots ({slots.length})</h2>
        {slots.length === 0 ? (
          <p className="text-sm text-stone-500">No slots created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Time</th>
                  <th className="py-2 pr-4 font-medium">Booked / Max</th>
                  <th className="py-2 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {slots.map((slot) => (
                  <tr key={slot._id}>
                    <td className="py-3 pr-4">{formatDate(slot.date)}</td>
                    <td className="py-3 pr-4 font-medium text-stone-800">{slot.time}</td>
                    <td className="py-3 pr-4">
                      {slot.bookedCount} / {slot.maxVisitors}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteSlot(slot._id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
        <h2 className="text-lg font-semibold text-stone-900">All Bookings ({bookings.length})</h2>
        {bookings.length === 0 ? (
          <p className="text-sm text-stone-500">No bookings recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500">
                  <th className="py-2 pr-4 font-medium">Devotee</th>
                  <th className="py-2 pr-4 font-medium">Slot</th>
                  <th className="py-2 pr-4 font-medium">Ticket</th>
                  <th className="py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-stone-800">{b.user?.name || 'Unknown'}</div>
                      <div className="text-xs text-stone-500">{b.user?.email}</div>
                    </td>
                    <td className="py-3 pr-4">
                      {b.slot ? `${formatDate(b.slot.date)} · ${b.slot.time}` : 'Deleted slot'}
                    </td>
                    <td className="py-3 pr-4">
                      {b.ticketType} (₹{b.pricePaid})
                    </td>
                    <td className="py-3 font-medium">{b.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
