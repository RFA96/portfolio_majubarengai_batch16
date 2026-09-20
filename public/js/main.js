// Global variables
let currentLanguage = 'id';
let recognition = null;
let isRecording = false;
let allLocations = [];
let allHotelCities = [];
let selectedSuggestionIndex = -1;

// Initialize Speech Recognition
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    
    recognition.onstart = function() {
        isRecording = true;
        $('#voiceBtn').addClass('voice-recording bg-red-100');
        $('#voiceStatus').text(currentLanguage === 'id' ? 'Mendengarkan...' : 'Listening...');
    };
    
    recognition.onend = function() {
        isRecording = false;
        $('#voiceBtn').removeClass('voice-recording bg-red-100');
        $('#voiceStatus').text('');
    };
    
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        $('#chatInput').val(transcript);
        sendMessage(transcript, true); // Pass true for voice input
    };
    
    recognition.onerror = function(event) {
        console.error('Speech recognition error:', event.error);
        $('#voiceStatus').text(currentLanguage === 'id' ? 'Error: Tidak dapat mendengar' : 'Error: Could not listen');
    };
}

// Load hotels on page load
$(document).ready(function() {
    loadHotels();
    loadLocations();

    // Set minimum date for date inputs
    const today = new Date().toISOString().split('T')[0];

    // Mobile menu toggle
    $('#mobileMenuBtn').click(function() {
        $('#mobileMenu').toggleClass('hidden');
        $(this).find('i').toggleClass('fa-bars fa-times');
    });

    // Location autocomplete
    $('#searchLocation').on('input', function() {
        const query = $(this).val().toLowerCase().trim();
        selectedSuggestionIndex = -1;

        if (query.length === 0) {
            $('#locationSuggestions').removeClass('active').empty();
            return;
        }

        const matches = allLocations.filter(loc =>
            loc.toLowerCase().includes(query)
        );

        if (matches.length > 0) {
            displaySuggestions(matches, query);
        } else {
            $('#locationSuggestions').removeClass('active').empty();
        }
    });

    // Keyboard navigation for autocomplete
    $('#searchLocation').on('keydown', function(e) {
        const suggestions = $('.autocomplete-suggestion');

        if (suggestions.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, suggestions.length - 1);
            updateSelectedSuggestion(suggestions);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
            updateSelectedSuggestion(suggestions);
        } else if (e.key === 'Enter' && selectedSuggestionIndex >= 0) {
            e.preventDefault();
            $(suggestions[selectedSuggestionIndex]).click();
        } else if (e.key === 'Escape') {
            $('#locationSuggestions').removeClass('active').empty();
        }
    });

    // Close suggestions when clicking outside
    $(document).on('click', function(e) {
        if (!$(e.target).closest('.autocomplete-container').length) {
            $('#locationSuggestions').removeClass('active').empty();
        }
    });

    // Price input formatting with thousand separator
    $('#searchMinPrice, #searchMaxPrice').on('input', function() {
        // Remove error highlighting when user starts typing
        $(this).removeClass('border-red-500');

        let value = $(this).val().replace(/\D/g, ''); // Remove non-digits
        if (value) {
            // Format with thousand separator
            value = parseInt(value).toLocaleString('id-ID');
            $(this).val(value);
        }
    });

    // Remove error highlighting from location when user starts typing
    $('#searchLocation').on('input', function() {
        $(this).removeClass('border-red-500');
    });

    // Search functionality
    $('#searchBtn').click(function() {
        const location = $('#searchLocation').val().trim();
        const minPrice = $('#searchMinPrice').val().trim();
        const maxPrice = $('#searchMaxPrice').val().trim();

        // Validation: Check if all fields are filled
        if (!location || !minPrice || !maxPrice) {
            // Highlight empty fields
            if (!location) {
                $('#searchLocation').addClass('border-red-500');
            } else {
                $('#searchLocation').removeClass('border-red-500');
            }
            if (!minPrice) {
                $('#searchMinPrice').addClass('border-red-500');
            } else {
                $('#searchMinPrice').removeClass('border-red-500');
            }
            if (!maxPrice) {
                $('#searchMaxPrice').addClass('border-red-500');
            } else {
                $('#searchMaxPrice').removeClass('border-red-500');
            }

            // Show error message
            alert('Please fill in all search fields (Location, Min Price, and Max Price)');
            return;
        }

        // Validate price range
        const minPriceValue = parseInt(minPrice.replace(/\./g, ''));
        const maxPriceValue = parseInt(maxPrice.replace(/\./g, ''));

        if (minPriceValue > maxPriceValue) {
            $('#searchMinPrice').addClass('border-red-500');
            $('#searchMaxPrice').addClass('border-red-500');
            alert('Minimum price cannot be greater than maximum price');
            return;
        }

        // Remove error highlighting
        $('#searchLocation, #searchMinPrice, #searchMaxPrice').removeClass('border-red-500');

        const filters = {
            location: location,
            min_price: minPrice.replace(/\./g, ''), // Remove thousand separators
            max_price: maxPrice.replace(/\./g, '')
        };
        loadHotels(filters);
    });

    // Reset filter functionality
    $('#resetBtn').click(function() {
        $('#searchLocation').val('');
        $('#searchMinPrice').val('');
        $('#searchMaxPrice').val('');
        $('#locationSuggestions').removeClass('active').empty();
        // Remove error highlighting
        $('#searchLocation, #searchMinPrice, #searchMaxPrice').removeClass('border-red-500');
        loadHotels(); // Load all hotels
    });
    
    // Sort functionality
    $('.sort-btn').click(function() {
        const sort = $(this).data('sort');
        const filters = {
            location: $('#searchLocation').val(),
            min_price: $('#searchMinPrice').val(),
            max_price: $('#searchMaxPrice').val(),
            sort: sort
        };
        loadHotels(filters);
    });
    
    // Assistant open / close
    $('#assistantToggle').click(openAssistant);
    $('#assistantClose').click(closeAssistant);
    $(document).on('keydown', function(e) {
        if (e.key === 'Escape' && $('#assistantPanel').hasClass('active')) {
            closeAssistant();
        }
    });

    // Language toggle
    $('#langToggle').click(function() {
        currentLanguage = currentLanguage === 'id' ? 'en' : 'id';
        const t = T[currentLanguage];

        $(this).text(t.langCode).attr('aria-label', t.langSwitch);
        $('#assistantSubtitle').text(t.subtitle);
        $('#welcomeMessage').text(t.welcome);
        $('#chatInput').attr('placeholder', t.placeholder).attr('aria-label', t.inputLabel);
        $('#assistantToggle').attr('aria-label', t.openLabel);
        $('#assistantClose').attr('aria-label', t.closeLabel);
        $('#voiceBtn').attr('aria-label', t.voiceLabel);
        $('#sendBtn').attr('aria-label', t.sendLabel);
        renderStarterChips();

        if (recognition) {
            recognition.lang = currentLanguage === 'id' ? 'id-ID' : 'en-US';
        }
    });
    
    // Send message
    $('#sendBtn').click(function() {
        const message = $('#chatInput').val().trim();
        if (message) {
            sendMessage(message);
        }
    });
    
    $('#chatInput').keypress(function(e) {
        if (e.which === 13) {
            const message = $(this).val().trim();
            if (message) {
                sendMessage(message);
            }
        }
    });
    
    // Voice input
    $('#voiceBtn').click(function() {
        if (!recognition) {
            alert(currentLanguage === 'id' 
                ? 'Browser Anda tidak mendukung input suara' 
                : 'Your browser does not support voice input');
            return;
        }
        
        if (isRecording) {
            recognition.stop();
        } else {
            recognition.lang = currentLanguage === 'id' ? 'id-ID' : 'en-US';
            recognition.start();
        }
    });
});

// Load hotels function
function loadHotels(filters = {}) {
    $('#loadingSpinner').show();
    $('#hotelsGrid').empty();
    $('#noResults').addClass('hidden');
    
    let url = '/api/hotels?';
    if (filters.location) url += `location=${encodeURIComponent(filters.location)}&`;
    if (filters.min_price) url += `min_price=${filters.min_price}&`;
    if (filters.max_price) url += `max_price=${filters.max_price}&`;
    if (filters.sort) url += `sort=${filters.sort}`;
    
    $.ajax({
        url: url,
        method: 'GET',
        success: function(hotels) {
            $('#loadingSpinner').hide();
            
            if (hotels.length === 0) {
                $('#noResults').removeClass('hidden');
                return;
            }
            
            hotels.forEach(hotel => {
                const amenitiesHtml = hotel.amenities && hotel.amenities.length > 0
                    ? hotel.amenities.slice(0, 3).map(a => `<span class="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded">${a}</span>`).join('')
                    : '';
                
                const stars = '⭐'.repeat(Math.floor(hotel.rating));
                
                const card = `
                    <div class="hotel-card bg-white rounded-lg shadow-md overflow-hidden cursor-pointer" onclick="viewHotel(${hotel.id})">
                        <img src="${hotel.image_url || 'https://via.placeholder.com/400x250'}" 
                             alt="${hotel.name}" 
                             class="w-full h-48 object-cover">
                        <div class="p-6">
                            <h3 class="text-xl font-bold text-gray-800 mb-2">${hotel.name}</h3>
                            <p class="text-gray-600 mb-2">
                                <i class="fas fa-map-marker-alt mr-1"></i>${hotel.location}
                            </p>
                            <div class="mb-3">
                                <span class="text-yellow-500">${stars}</span>
                                <span class="text-gray-600 text-sm ml-1">${hotel.rating}</span>
                            </div>
                            <div class="flex flex-wrap gap-2 mb-4">
                                ${amenitiesHtml}
                            </div>
                            <div class="flex justify-between items-center">
                                <div>
                                    <p class="text-2xl font-bold text-purple-600">
                                        Rp ${parseInt(hotel.price_per_night).toLocaleString('id-ID')}
                                    </p>
                                    <p class="text-sm text-gray-500">per malam</p>
                                </div>
                                <button onclick="bookHotel(${hotel.id}, event)" 
                                        class="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition">
                                    Book Now
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                
                $('#hotelsGrid').append(card);
            });
        },
        error: function() {
            $('#loadingSpinner').hide();
            alert('Failed to load hotels. Please try again.');
        }
    });
}

// View hotel details
function viewHotel(hotelId) {
    window.location.href = `/booking?hotel_id=${hotelId}`;
}

// Book hotel
function bookHotel(hotelId, event) {
    event.stopPropagation();
    window.location.href = `/booking?hotel_id=${hotelId}`;
}

// --- Assistant ---------------------------------------------------------------
// The server answers with { reply, hotels, suggestions }. Prose stays prose and
// every hotel is rendered as a card built from database rows, so no price,
// rating or room count on screen can come from the model.

const T = {
    id: {
        langCode: 'ID',
        langSwitch: 'Ganti bahasa ke Inggris',
        openLabel: 'Buka asisten pemesanan',
        closeLabel: 'Tutup asisten',
        voiceLabel: 'Bicara, bukan mengetik',
        sendLabel: 'Kirim pesan',
        inputLabel: 'Pesan untuk asisten',
        subtitle: 'Cari hotel dari katalog kami',
        welcome: 'Halo. Saya bisa mencarikan hotel dari katalog kami. Sebutkan kota atau kisaran harga Anda.',
        placeholder: 'Kota, harga, atau fasilitas...',
        thinking: 'Mencari di katalog',
        book: 'Pesan kamar',
        full: 'Kamar penuh',
        night: 'per malam',
        rooms: function(n) { return n + ' kamar'; },
        more: function(n) { return '+' + n + ' lagi'; },
        starter: function(city) { return 'Hotel di ' + city; },
        failTitle: 'Pesan tidak terkirim',
        failBody: 'Asisten tidak bisa dihubungi. Periksa koneksi Anda, lalu kirim ulang.',
        retry: 'Kirim ulang',
        emptyTitle: 'Belum ada hotel yang cocok',
        emptyBody: 'Katalog kami baru mencakup kota berikut. Pilih salah satu untuk melihat pilihannya.'
    },
    en: {
        langCode: 'EN',
        langSwitch: 'Switch language to Indonesian',
        openLabel: 'Open booking assistant',
        closeLabel: 'Close assistant',
        voiceLabel: 'Speak instead of typing',
        sendLabel: 'Send message',
        inputLabel: 'Message for the assistant',
        subtitle: 'Search our hotel catalog',
        welcome: 'Hello. I can search our hotel catalog for you. Tell me a city or a price range.',
        placeholder: 'City, price, or facility...',
        thinking: 'Searching the catalog',
        book: 'Book a room',
        full: 'Fully booked',
        night: 'per night',
        rooms: function(n) { return n + ' rooms'; },
        more: function(n) { return '+' + n + ' more'; },
        starter: function(city) { return 'Hotels in ' + city; },
        failTitle: 'Message not sent',
        failBody: 'The assistant could not be reached. Check your connection, then send it again.',
        retry: 'Send again',
        emptyTitle: 'No hotel matches that yet',
        emptyBody: 'Our catalog covers these cities so far. Pick one to see what is there.'
    }
};

function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

function openAssistant() {
    $('#assistantPanel').addClass('active');
    $('#assistantToggle').attr('aria-expanded', 'true');
    $('#chatInput').focus();
}

function closeAssistant() {
    $('#assistantPanel').removeClass('active');
    $('#assistantToggle').attr('aria-expanded', 'false').focus();
}

function scrollLog() {
    const log = document.getElementById('assistantLog');
    log.scrollTop = log.scrollHeight;
}

function chipRow(labels) {
    const row = el('div', 'chips');
    labels.forEach(function(label) {
        const chip = el('button', 'chip', label);
        chip.type = 'button';
        chip.onclick = function() { sendMessage(label); };
        row.append(chip);
    });
    return row;
}

// Horizontal card: the panel is narrow and tall, so this shape fits three
// hotels in the height the page's vertical cards give to one. Cards are
// deliberately identical, because the reader is comparing peers and a
// comparison only works when the shape stays constant between them.
function hotelCard(hotel, t) {
    const card = el('article', 'hcard');
    const top = el('div', 'hcard-top');

    const shot = el('div', 'hcard-shot');
    const img = el('img');
    img.src = hotel.image_url || '';
    img.alt = hotel.name;
    img.loading = 'lazy';
    img.onerror = function() { img.style.visibility = 'hidden'; };
    shot.append(img, el('span', 'hcard-rating', parseFloat(hotel.rating).toFixed(1)));

    const body = el('div', 'hcard-body');
    body.append(el('h4', 'hcard-name', hotel.name), el('p', 'hcard-where', hotel.location));

    const amenities = Array.isArray(hotel.amenities) ? hotel.amenities : [];
    if (amenities.length) {
        const tags = el('div', 'hcard-tags');
        amenities.slice(0, 2).forEach(function(a) { tags.append(el('span', 'hcard-tag', a)); });
        if (amenities.length > 2) {
            tags.append(el('span', 'hcard-tag', t.more(amenities.length - 2)));
        }
        body.append(tags);
    }
    top.append(shot, body);

    const rooms = parseInt(hotel.available_rooms, 10) || 0;
    const foot = el('div', 'hcard-foot');
    const prices = el('div');
    prices.append(
        el('p', 'hcard-price', 'Rp ' + Math.round(parseFloat(hotel.price_per_night)).toLocaleString('id-ID')),
        el('p', 'hcard-unit', rooms > 0 ? t.night + ' \u00b7 ' + t.rooms(rooms) : t.night)
    );

    // A hotel with no rooms left gets a label, not a button that cannot deliver.
    let action;
    if (rooms > 0) {
        action = el('button', 'hcard-book', t.book);
        action.type = 'button';
        action.onclick = function() { window.location.href = '/booking?hotel_id=' + hotel.id; };
    } else {
        action = el('span', 'hcard-unit', t.full);
    }

    foot.append(prices, action);
    card.append(top, foot);
    return card;
}

function renderStarterChips() {
    const row = document.getElementById('starterChips');
    if (!row) return;
    const t = T[currentLanguage];
    row.replaceChildren();
    allHotelCities.slice(0, 3).forEach(function(city) {
        const chip = el('button', 'chip', t.starter(city));
        chip.type = 'button';
        chip.onclick = function() { sendMessage(t.starter(city)); };
        row.append(chip);
    });
}

function sendMessage(message, isVoiceInput = false) {
    if (!message) return;
    const t = T[currentLanguage];
    const log = document.getElementById('assistantLog');

    const mine = el('div', 'turn me lands');
    mine.append(el('div', 'bubble me', message));
    log.append(mine);
    $('#chatInput').val('');
    $('#starterChips').empty();
    scrollLog();

    // Loading state says what it is doing, not just that something is happening.
    const waiting = el('div', 'turn bot');
    const waitBubble = el('div', 'bubble bot');
    const dots = el('div', 'assistant-typing');
    dots.append(el('i'), el('i'), el('i'), el('span', null, t.thinking));
    waitBubble.append(dots);
    waiting.append(waitBubble);
    log.append(waiting);
    scrollLog();

    $.ajax({
        url: '/api/chatbot/chat',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ message: message, language: currentLanguage })
    }).done(function(data) {
        waiting.remove();
        const turn = el('div', 'turn bot lands');
        turn.append(el('div', 'bubble bot', data.reply));
        (data.hotels || []).forEach(function(hotel) { turn.append(hotelCard(hotel, t)); });

        // Nothing matched: name the cause and hand over the cities that do exist,
        // as chips that run the search rather than as a dead "no results" line.
        if (data.noMatch && (data.cities || []).length) {
            const note = el('div', 'assistant-note');
            note.append(el('b', null, t.emptyTitle), el('span', null, t.emptyBody));
            turn.append(note, chipRow(data.cities.map(t.starter)));
        }

        // When nothing matched, the city chips are the follow-up; a second row of
        // model suggestions would repeat them.
        if (!data.noMatch && (data.suggestions || []).length) {
            turn.append(chipRow(data.suggestions));
        }
        log.append(turn);
        scrollLog();

        if (isVoiceInput && 'speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(data.reply);
            utterance.lang = currentLanguage === 'id' ? 'id-ID' : 'en-US';
            window.speechSynthesis.speak(utterance);
        }
    }).fail(function() {
        waiting.remove();
        // Error state names what failed and offers the same message again.
        const turn = el('div', 'turn bot lands');
        const note = el('div', 'assistant-note');
        const retry = el('button', 'assistant-retry', t.retry);
        retry.type = 'button';
        retry.onclick = function() { turn.remove(); sendMessage(message, isVoiceInput); };
        note.append(el('b', null, t.failTitle), el('span', null, t.failBody), retry);
        turn.append(note);
        log.append(turn);
        scrollLog();
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Load unique locations from hotels
function loadLocations() {
    $.ajax({
        url: '/api/hotels',
        method: 'GET',
        success: function(hotels) {
            const locations = new Set();
            const cities = new Set();
            hotels.forEach(function(hotel) {
                if (hotel.location) {
                    locations.add(hotel.location);
                    cities.add(hotel.location.split(',')[0].trim());
                }
                if (hotel.name) {
                    locations.add(hotel.name);
                }
            });
            allLocations = Array.from(locations).sort();
            // Starter chips name cities that are really in the catalog.
            allHotelCities = Array.from(cities);
            renderStarterChips();
        },
        error: function() {
            console.error('Failed to load locations');
        }
    });
}

// Display autocomplete suggestions
function displaySuggestions(matches, query) {
    const container = $('#locationSuggestions');
    container.empty();

    // Limit to 8 suggestions
    const limitedMatches = matches.slice(0, 8);

    limitedMatches.forEach(match => {
        // Highlight matching part
        const index = match.toLowerCase().indexOf(query);
        const before = match.substring(0, index);
        const matched = match.substring(index, index + query.length);
        const after = match.substring(index + query.length);

        const suggestion = $(`
            <div class="autocomplete-suggestion">
                ${escapeHtml(before)}<strong>${escapeHtml(matched)}</strong>${escapeHtml(after)}
            </div>
        `);

        suggestion.on('click', function() {
            $('#searchLocation').val(match);
            container.removeClass('active').empty();
            selectedSuggestionIndex = -1;
        });

        container.append(suggestion);
    });

    container.addClass('active');
}

// Update selected suggestion for keyboard navigation
function updateSelectedSuggestion(suggestions) {
    suggestions.removeClass('selected');
    if (selectedSuggestionIndex >= 0 && selectedSuggestionIndex < suggestions.length) {
        $(suggestions[selectedSuggestionIndex]).addClass('selected');
        // Scroll into view if needed
        const container = $('#locationSuggestions');
        const selected = $(suggestions[selectedSuggestionIndex]);
        const containerHeight = container.height();
        const selectedTop = selected.position().top;
        const selectedHeight = selected.outerHeight();

        if (selectedTop < 0) {
            container.scrollTop(container.scrollTop() + selectedTop);
        } else if (selectedTop + selectedHeight > containerHeight) {
            container.scrollTop(container.scrollTop() + (selectedTop + selectedHeight - containerHeight));
        }
    }
}
