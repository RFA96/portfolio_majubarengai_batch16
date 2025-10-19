let authToken = localStorage.getItem('adminToken');

$(document).ready(function() {
    // Check if already logged in
    if (authToken) {
        verifyToken();
    }
    
    // Login form
    $('#loginForm').submit(function(e) {
        e.preventDefault();
        login();
    });
    
    // Logout
    $('#logoutBtn').click(function() {
        logout();
    });
    
    // Tab switching
    $('.tab-btn').click(function() {
        const tab = $(this).data('tab');
        
        $('.tab-btn').removeClass('active text-purple-600 border-b-2 border-purple-600').addClass('text-gray-600');
        $(this).addClass('active text-purple-600 border-b-2 border-purple-600').removeClass('text-gray-600');
        
        $('.tab-content').addClass('hidden');
        $(`#${tab}Tab`).removeClass('hidden');
        
        if (tab === 'bookings') {
            loadBookings();
        } else if (tab === 'hotels') {
            loadHotels();
        }
    });
    
    // Filters
    $('#statusFilter, #dateFromFilter, #dateToFilter').change(function() {
        loadBookings();
    });
    
    // Hotel modal
    $('#addHotelBtn').click(function() {
        openHotelModal();
    });
    
    $('#closeModalBtn').click(function() {
        closeHotelModal();
    });
    
    $('#hotelForm').submit(function(e) {
        e.preventDefault();
        saveHotel();
    });
});

function login() {
    const credentials = {
        username: $('#username').val(),
        password: $('#password').val()
    };
    
    $.ajax({
        url: '/api/auth/login',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify(credentials),
        success: function(response) {
            authToken = response.token;
            localStorage.setItem('adminToken', authToken);
            localStorage.setItem('adminUsername', response.user.username);
            showDashboard(response.user.username);
        },
        error: function() {
            $('#loginError').text('Invalid username or password').removeClass('hidden');
        }
    });
}

function verifyToken() {
    $.ajax({
        url: '/api/auth/verify',
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        success: function(response) {
            showDashboard(response.user.username);
        },
        error: function() {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUsername');
            authToken = null;
        }
    });
}

function logout() {
    $.ajax({
        url: '/api/auth/logout',
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        complete: function() {
            localStorage.removeItem('adminToken');
            localStorage.removeItem('adminUsername');
            authToken = null;
            $('#dashboardSection').addClass('hidden');
            $('#loginSection').removeClass('hidden');
        }
    });
}

function showDashboard(username) {
    $('#loginSection').addClass('hidden');
    $('#dashboardSection').removeClass('hidden');
    $('#adminUsername').text(username);
    
    loadStats();
    loadBookings();
}

function loadStats() {
    $.ajax({
        url: '/api/admin/dashboard/stats',
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        success: function(stats) {
            $('#totalBookings').text(stats.total_bookings);
            $('#totalHotels').text(stats.total_hotels);
            $('#totalRevenue').text(`Rp ${parseInt(stats.total_revenue).toLocaleString('id-ID')}`);
            $('#monthlyRevenue').text(`Rp ${parseInt(stats.monthly_revenue).toLocaleString('id-ID')}`);
        },
        error: function() {
            alert('Failed to load statistics');
        }
    });
}

function loadBookings() {
    const filters = {
        status: $('#statusFilter').val(),
        date_from: $('#dateFromFilter').val(),
        date_to: $('#dateToFilter').val()
    };
    
    let url = '/api/admin/bookings?';
    if (filters.status) url += `status=${filters.status}&`;
    if (filters.date_from) url += `date_from=${filters.date_from}&`;
    if (filters.date_to) url += `date_to=${filters.date_to}`;
    
    $.ajax({
        url: url,
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        success: function(bookings) {
            $('#bookingsTable').empty();
            
            if (bookings.length === 0) {
                $('#bookingsTable').html('<tr><td colspan="7" class="text-center py-8 text-gray-500">No bookings found</td></tr>');
                return;
            }
            
            bookings.forEach(booking => {
                const statusColors = {
                    'pending': 'bg-yellow-100 text-yellow-800',
                    'confirmed': 'bg-green-100 text-green-800',
                    'cancelled': 'bg-red-100 text-red-800',
                    'completed': 'bg-blue-100 text-blue-800'
                };
                
                const row = `
                    <tr>
                        <td class="px-6 py-4 text-sm">#${booking.id}</td>
                        <td class="px-6 py-4">
                            <div class="text-sm font-medium text-gray-900">${booking.guest_name}</div>
                            <div class="text-sm text-gray-500">${booking.guest_email}</div>
                        </td>
                        <td class="px-6 py-4">
                            <div class="text-sm font-medium text-gray-900">${booking.hotel_name}</div>
                            <div class="text-sm text-gray-500">${booking.hotel_location}</div>
                        </td>
                        <td class="px-6 py-4">
                            <div class="text-sm">${formatDate(booking.check_in_date)}</div>
                            <div class="text-sm text-gray-500">to ${formatDate(booking.check_out_date)}</div>
                        </td>
                        <td class="px-6 py-4 text-sm font-semibold">Rp ${parseInt(booking.total_price).toLocaleString('id-ID')}</td>
                        <td class="px-6 py-4">
                            <span class="px-3 py-1 text-xs font-semibold rounded-full ${statusColors[booking.status]}">${booking.status}</span>
                        </td>
                        <td class="px-6 py-4">
                            <select onchange="updateBookingStatus(${booking.id}, this.value)" 
                                    class="text-sm border rounded px-2 py-1">
                                <option value="">Change Status</option>
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="cancelled">Cancelled</option>
                                <option value="completed">Completed</option>
                            </select>
                        </td>
                    </tr>
                `;
                
                $('#bookingsTable').append(row);
            });
        },
        error: function() {
            alert('Failed to load bookings');
        }
    });
}

function updateBookingStatus(bookingId, status) {
    if (!status) return;
    
    $.ajax({
        url: `/api/admin/bookings/${bookingId}/status`,
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json'
        },
        data: JSON.stringify({ status: status }),
        success: function() {
            loadBookings();
            loadStats();
            alert('Booking status updated successfully');
        },
        error: function() {
            alert('Failed to update booking status');
        }
    });
}

function loadHotels() {
    $.ajax({
        url: '/api/admin/hotels',
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        success: function(hotels) {
            $('#hotelsGrid').empty();
            
            hotels.forEach(hotel => {
                const card = `
                    <div class="bg-white rounded-lg shadow-md overflow-hidden">
                        <img src="${hotel.image_url || 'https://via.placeholder.com/400x250'}" 
                             alt="${hotel.name}" 
                             class="w-full h-48 object-cover">
                        <div class="p-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-2">${hotel.name}</h3>
                            <p class="text-gray-600 mb-2"><i class="fas fa-map-marker-alt mr-1"></i>${hotel.location}</p>
                            <p class="text-2xl font-bold text-purple-600 mb-4">Rp ${parseInt(hotel.price_per_night).toLocaleString('id-ID')}</p>
                            <div class="flex gap-2">
                                <button onclick="editHotel(${hotel.id})" 
                                        class="flex-1 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600">
                                    <i class="fas fa-edit mr-1"></i>Edit
                                </button>
                                <button onclick="deleteHotel(${hotel.id})" 
                                        class="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600">
                                    <i class="fas fa-trash mr-1"></i>Delete
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                
                $('#hotelsGrid').append(card);
            });
        },
        error: function() {
            alert('Failed to load hotels');
        }
    });
}

function openHotelModal(hotelId = null) {
    if (hotelId) {
        $('#modalTitle').text('Edit Hotel');
        
        // Load hotel data
        $.ajax({
            url: `/api/hotels/${hotelId}`,
            method: 'GET',
            success: function(hotel) {
                $('#hotelFormId').val(hotel.id);
                $('#hotelFormName').val(hotel.name);
                $('#hotelFormLocation').val(hotel.location);
                $('#hotelFormPrice').val(hotel.price_per_night);
                $('#hotelFormRating').val(hotel.rating);
                $('#hotelFormRooms').val(hotel.available_rooms);
                $('#hotelFormDescription').val(hotel.description);
                $('#hotelFormImage').val(hotel.image_url);
                $('#hotelFormAmenities').val(hotel.amenities ? hotel.amenities.join(', ') : '');
                
                $('#hotelModal').removeClass('hidden').addClass('flex');
            }
        });
    } else {
        $('#modalTitle').text('Add New Hotel');
        $('#hotelForm')[0].reset();
        $('#hotelFormId').val('');
        $('#hotelModal').removeClass('hidden').addClass('flex');
    }
}

function closeHotelModal() {
    $('#hotelModal').addClass('hidden').removeClass('flex');
}

function saveHotel() {
    const hotelId = $('#hotelFormId').val();
    const amenitiesStr = $('#hotelFormAmenities').val();
    const amenities = amenitiesStr ? amenitiesStr.split(',').map(a => a.trim()) : [];
    
    const hotelData = {
        name: $('#hotelFormName').val(),
        location: $('#hotelFormLocation').val(),
        description: $('#hotelFormDescription').val(),
        price_per_night: parseFloat($('#hotelFormPrice').val()),
        rating: parseFloat($('#hotelFormRating').val()) || 0,
        amenities: amenities,
        image_url: $('#hotelFormImage').val(),
        available_rooms: parseInt($('#hotelFormRooms').val())
    };
    
    const url = hotelId ? `/api/admin/hotels/${hotelId}` : '/api/admin/hotels';
    const method = hotelId ? 'PUT' : 'POST';
    
    $.ajax({
        url: url,
        method: method,
        headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json'
        },
        data: JSON.stringify(hotelData),
        success: function() {
            closeHotelModal();
            loadHotels();
            loadStats();
            alert('Hotel saved successfully');
        },
        error: function() {
            alert('Failed to save hotel');
        }
    });
}

function editHotel(hotelId) {
    openHotelModal(hotelId);
}

function deleteHotel(hotelId) {
    if (!confirm('Are you sure you want to delete this hotel?')) {
        return;
    }
    
    $.ajax({
        url: `/api/admin/hotels/${hotelId}`,
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${authToken}`
        },
        success: function() {
            loadHotels();
            loadStats();
            alert('Hotel deleted successfully');
        },
        error: function() {
            alert('Failed to delete hotel');
        }
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('id-ID', options);
}
