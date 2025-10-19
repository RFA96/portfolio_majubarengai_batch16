$(document).ready(function() {
    // Get hotel ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const hotelId = urlParams.get('hotel_id');
    
    if (!hotelId) {
        alert('No hotel selected');
        window.location.href = '/';
        return;
    }
    
    // Load hotel details
    loadHotelDetails(hotelId);
    
    // Set minimum dates
    const today = new Date().toISOString().split('T')[0];
    $('#checkInDate').attr('min', today);
    $('#checkOutDate').attr('min', today);
    
    // Update checkout date minimum when checkin changes
    $('#checkInDate').change(function() {
        const checkInDate = $(this).val();
        $('#checkOutDate').attr('min', checkInDate);
        calculatePrice();
    });
    
    $('#checkOutDate').change(calculatePrice);
    $('#numRooms').change(calculatePrice);
    
    // Form submission
    $('#bookingForm').submit(function(e) {
        e.preventDefault();
        submitBooking();
    });
});

function loadHotelDetails(hotelId) {
    $.ajax({
        url: `/api/hotels/${hotelId}`,
        method: 'GET',
        success: function(hotel) {
            // Set hotel ID
            $('#hotelId').val(hotel.id);
            
            // Display hotel info
            $('#hotelImage').attr('src', hotel.image_url || 'https://via.placeholder.com/400x250');
            $('#hotelName').text(hotel.name);
            $('#hotelLocation').html(`<i class="fas fa-map-marker-alt mr-2"></i>${hotel.location}`);
            
            const stars = '⭐'.repeat(Math.floor(hotel.rating));
            $('#hotelRating').html(`<span class="text-yellow-500">${stars}</span> <span class="text-gray-600">${hotel.rating}</span>`);
            
            $('#hotelPrice').text(`Rp ${parseInt(hotel.price_per_night).toLocaleString('id-ID')} / malam`);
            
            // Store price for calculation
            $('#hotelPrice').data('price', hotel.price_per_night);
            
            calculatePrice();
        },
        error: function() {
            alert('Failed to load hotel details');
            window.location.href = '/';
        }
    });
}

function calculatePrice() {
    const pricePerNight = $('#hotelPrice').data('price');
    const checkIn = $('#checkInDate').val();
    const checkOut = $('#checkOutDate').val();
    const numRooms = parseInt($('#numRooms').val()) || 1;
    
    if (!pricePerNight || !checkIn || !checkOut) {
        return;
    }
    
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
    
    if (nights < 1) {
        $('#numNights').text('-');
        $('#totalPrice').text('-');
        return;
    }
    
    const totalPrice = pricePerNight * nights * numRooms;
    
    $('#pricePerNight').text(`Rp ${parseInt(pricePerNight).toLocaleString('id-ID')}`);
    $('#numNights').text(nights);
    $('#numRoomsDisplay').text(numRooms);
    $('#totalPrice').text(`Rp ${totalPrice.toLocaleString('id-ID')}`);
}

function submitBooking() {
    const bookingData = {
        hotel_id: parseInt($('#hotelId').val()),
        guest_name: $('#guestName').val(),
        guest_email: $('#guestEmail').val(),
        guest_phone: $('#guestPhone').val(),
        check_in_date: $('#checkInDate').val(),
        check_out_date: $('#checkOutDate').val(),
        num_guests: parseInt($('#numGuests').val()),
        num_rooms: parseInt($('#numRooms').val()),
        special_requests: $('#specialRequests').val()
    };
    
    // Validate dates
    const checkIn = new Date(bookingData.check_in_date);
    const checkOut = new Date(bookingData.check_out_date);
    
    if (checkOut <= checkIn) {
        alert('Check-out date must be after check-in date');
        return;
    }
    
    // Disable submit button
    $('#submitBtn').prop('disabled', true).html('<i class="fas fa-spinner fa-spin mr-2"></i>Processing...');
    
    // First check availability
    $.ajax({
        url: `/api/hotels/${bookingData.hotel_id}/check-availability`,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
            check_in_date: bookingData.check_in_date,
            check_out_date: bookingData.check_out_date,
            num_rooms: bookingData.num_rooms
        }),
        success: function(availabilityData) {
            if (!availabilityData.available) {
                alert(`Sorry, only ${availabilityData.available_rooms} room(s) available for these dates.`);
                $('#submitBtn').prop('disabled', false).html('<i class="fas fa-check mr-2"></i>Confirm Booking');
                return;
            }
            
            // Proceed with booking
            $.ajax({
                url: '/api/bookings',
                method: 'POST',
                contentType: 'application/json',
                data: JSON.stringify(bookingData),
                success: function(response) {
                    $('#bookingId').text(response.booking.id);
                    $('#successModal').removeClass('hidden').addClass('flex');
                },
                error: function(xhr) {
                    const error = xhr.responseJSON?.error || 'Failed to create booking';
                    alert(error);
                    $('#submitBtn').prop('disabled', false).html('<i class="fas fa-check mr-2"></i>Confirm Booking');
                }
            });
        },
        error: function() {
            alert('Failed to check availability');
            $('#submitBtn').prop('disabled', false).html('<i class="fas fa-check mr-2"></i>Confirm Booking');
        }
    });
}
