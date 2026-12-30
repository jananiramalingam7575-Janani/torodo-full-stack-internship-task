-- Prevent two active holds or confirmed bookings for the same slot.
CREATE UNIQUE INDEX one_active_booking_per_slot
ON holds (slot_id)
WHERE status IN ('active', 'confirmed');
