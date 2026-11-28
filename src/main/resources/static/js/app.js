
const API_BASE = '/api/v1/theatre-bookings';
const UNIT_PRICE = 250;

const TIME_REGEX =
    /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM|am|pm)$|^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;

document.addEventListener('DOMContentLoaded', () => {

    // Add or Update page
    const bookingForm = document.getElementById('bookingForm');

    if (bookingForm) {
        bookingForm.addEventListener('submit', saveBooking);

        document.getElementById('seatsBooked')
            .addEventListener('input', updateTotal);

        if (document.getElementById('bookingId')) {
            if (document.getElementById('bookingId').type === 'hidden') {
                loadBookingForEdit();
            }
        }
    }

    // All bookings page
    if (document.getElementById('bookingsTableBody')) {
        loadAllBookings();
    }

    // Reports page
    const reportForm = document.getElementById('reportForm');

    if (reportForm) {
        document.getElementById('reportType')
            .addEventListener('change', changeReportInput);

        reportForm.addEventListener('submit', generateReport);
        changeReportInput();
    }
});

// Show total amount
function updateTotal() {
    const seats = Number(document.getElementById('seatsBooked').value);
    const total = seats > 0 ? seats * UNIT_PRICE : 0;

    document.getElementById('estimatedTotal').textContent =
        '₹' + total.toFixed(2);
}

// Common API error handling
async function readResponse(response) {
    const text = await response.text();

    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = { message: text };
        }
    }

    if (!response.ok) {
        const details = data?.details
            ? Object.values(data.details).join(', ')
            : '';

        throw new Error(
            details || data?.message || `Request failed (${response.status})`
        );
    }

    return data;
}

// API 1: POST - Add Booking
// API 4: PUT - Update Booking
async function saveBooking(event) {
    event.preventDefault();

    const id = document.getElementById('bookingId')?.value || '';

    const payload = {
        customerName: document.getElementById('customerName').value.trim(),
        movieName: document.getElementById('movieName').value.trim(),
        showDate: document.getElementById('showDate').value,
        showTime: document.getElementById('showTime').value.trim(),
        seatsBooked: Number(document.getElementById('seatsBooked').value)
    };

    if (!payload.customerName || !payload.movieName ||
        !payload.showDate || !payload.showTime ||
        payload.seatsBooked < 1) {
        showAlert('Please enter all booking details correctly.', 'danger');
        return;
    }

    if (!TIME_REGEX.test(payload.showTime)) {
        showAlert('Enter time like 07:30 PM or 19:30.', 'danger');
        return;
    }

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API_BASE}/${id}` : API_BASE;

    try {
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await readResponse(response);

        const message = id
            ? `Booking #${id} updated successfully!`
            : `Booking #${data.bookingId} created successfully!`;

        // After success, go to the All Bookings page
        window.location.href =
            'bookings.html?message=' + encodeURIComponent(message);

    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

// API 2: GET - Display All Bookings
async function loadAllBookings() {
    const tbody = document.getElementById('bookingsTableBody');

    tbody.innerHTML = `
        <tr><td colspan="8" class="text-center p-4">
        Loading bookings...</td></tr>`;

    try {
        const response = await fetch(API_BASE);
        const bookings = await readResponse(response);

        renderBookings(bookings);

        const params = new URLSearchParams(window.location.search);
        const message = params.get('message');

        if (message) {
            showAlert(message, 'success');
            window.history.replaceState({}, '', 'bookings.html');
        }

    } catch (error) {
        tbody.innerHTML = `
            <tr><td colspan="8" class="text-center text-danger p-4">
            ${escapeHtml(error.message)}</td></tr>`;
    }
}

// Display all ticket records
function renderBookings(bookings) {
    const tbody = document.getElementById('bookingsTableBody');

    const totalSeats = bookings.reduce(
        (sum, b) => sum + Number(b.seatsBooked || 0), 0
    );

    const totalRevenue = bookings.reduce(
        (sum, b) => sum + Number(b.totalAmount || 0), 0
    );

    document.getElementById('statTotalBookings').textContent =
        bookings.length;

    document.getElementById('statTotalSeats').textContent =
        totalSeats;

    document.getElementById('statTotalRevenue').textContent =
        '₹' + totalRevenue.toFixed(2);

    if (!bookings.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted p-4">
                    No bookings found. Add your first booking!
                </td>
            </tr>`;
        return;
    }

    tbody.innerHTML = bookings.map(b => `
        <tr>
            <td class="fw-bold">#${b.bookingId}</td>
            <td>${escapeHtml(b.customerName)}</td>
            <td>${escapeHtml(b.movieName)}</td>
            <td>${escapeHtml(b.showDate)}</td>
            <td>${escapeHtml(b.showTime)}</td>
            <td>${Number(b.seatsBooked)}</td>
            <td class="fw-bold text-success">
                ₹${Number(b.totalAmount || 0).toFixed(2)}
            </td>
            <td>
                <a href="edit-booking.html?id=${encodeURIComponent(b.bookingId)}"
                   class="btn btn-sm btn-warning mb-1">Edit</a>

                <button onclick="deleteBooking(${Number(b.bookingId)})"
                    class="btn btn-sm btn-danger mb-1">Delete</button>
            </td>
        </tr>
    `).join('');
}

// API 3: GET - Get Booking By ID
async function loadBookingForEdit() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id || !/^\d+$/.test(id)) {
        showAlert('Invalid booking ID.', 'danger');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${id}`);
        const booking = await readResponse(response);

        document.getElementById('bookingId').value =
            booking.bookingId;

        document.getElementById('customerName').value =
            booking.customerName;

        document.getElementById('movieName').value =
            booking.movieName;

        document.getElementById('showDate').value =
            booking.showDate;

        document.getElementById('showTime').value =
            booking.showTime;

        document.getElementById('seatsBooked').value =
            booking.seatsBooked;

        updateTotal();

    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

// API 5: DELETE - Cancel Booking
async function deleteBooking(id) {
    if (!confirm(`Do you want to cancel booking #${id}?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${id}`, {
            method: 'DELETE'
        });

        await readResponse(response);

        showAlert(`Booking #${id} cancelled successfully.`, 'success');

        loadAllBookings();

    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

// Change Report Input
function changeReportInput() {
    const type = document.getElementById('reportType').value;
    const input = document.getElementById('reportValue');
    const label = document.getElementById('reportValueLabel');

    input.value = '';

    if (type === 'DATE') {
        input.type = 'date';
        label.textContent = 'Show Date';
    } else if (type === 'MOVIE') {
        input.type = 'text';
        input.placeholder = 'Enter movie name';
        label.textContent = 'Movie Name';
    } else {
        input.type = 'text';
        input.placeholder = 'Enter customer name';
        label.textContent = 'Customer Name';
    }
}

// API 6, 7, 8: Generate Reports
async function generateReport(event) {
    event.preventDefault();

    const type = document.getElementById('reportType').value;
    const value = document.getElementById('reportValue').value.trim();

    if (!value) {
        showAlert('Please enter a report search value.', 'warning');
        return;
    }

    let url;
    let title;

    if (type === 'DATE') {
        url = `${API_BASE}/reports/date?showDate=${encodeURIComponent(value)}`;
        title = `Bookings for ${value}`;
    } else if (type === 'MOVIE') {
        url = `${API_BASE}/reports/movie?movieName=${encodeURIComponent(value)}`;
        title = `Bookings for movie: ${value}`;
    } else {
        url = `${API_BASE}/reports/customer?customerName=${encodeURIComponent(value)}`;
        title = `Bookings for customer: ${value}`;
    }

    try {
        const response = await fetch(url);
        const results = await readResponse(response);

        renderReport(results, title);

    } catch (error) {
        showAlert(error.message, 'danger');
    }
}

// Display Report Results
function renderReport(bookings, title) {
    const tbody = document.getElementById('reportTableBody');

    document.getElementById('reportTitle').textContent = title;

    if (!bookings.length) {
        tbody.innerHTML = `
            <tr><td colspan="7" class="text-center p-4">
            No matching bookings found.</td></tr>`;
        return;
    }

    tbody.innerHTML = bookings.map(b => `
        <tr>
            <td>#${b.bookingId}</td>
            <td>${escapeHtml(b.customerName)}</td>
            <td>${escapeHtml(b.movieName)}</td>
            <td>${escapeHtml(b.showDate)}</td>
            <td>${escapeHtml(b.showTime)}</td>
            <td>${Number(b.seatsBooked)}</td>
            <td class="text-success fw-bold">
                ₹${Number(b.totalAmount || 0).toFixed(2)}
            </td>
        </tr>
    `).join('');
}

// Alert Message
function showAlert(message, type) {
    const container = document.getElementById('alertContainer');

    if (!container) return;

    container.innerHTML = `
        <div class="alert alert-${type} shadow-sm" role="alert">
            ${escapeHtml(message)}
        </div>`;

    container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Protect displayed text
function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}