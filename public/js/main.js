// Global variables
let currentLanguage = 'id';
let recognition = null;
let isRecording = false;
let allLocations = [];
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
    
    // Chatbot toggle
    $('#chatbotToggle').click(function() {
        $('#chatbotWindow').addClass('active');
    });
    
    $('#chatbotClose').click(function() {
        $('#chatbotWindow').removeClass('active');
    });
    
    // Language toggle
    $('#langToggle').click(function() {
        currentLanguage = currentLanguage === 'id' ? 'en' : 'id';
        $(this).text(currentLanguage === 'id' ? '🇮🇩 ID' : '🇬🇧 EN');
        
        const welcomeMsg = currentLanguage === 'id' 
            ? 'Halo! Saya asisten hotel Anda. Bagaimana saya bisa membantu Anda hari ini?'
            : 'Hello! I am your hotel assistant. How can I help you today?';
        $('#welcomeMessage').text(welcomeMsg);
        
        $('#chatInput').attr('placeholder', 
            currentLanguage === 'id' ? 'Ketik pesan Anda...' : 'Type your message...');
        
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

// Send chat message
function sendMessage(message, isVoiceInput = false) {
    if (!message) return;

    // Add user message to chat
    const userBubble = `
        <div class="chat-message user">
            <div class="chat-bubble user">
                <p class="text-sm">${escapeHtml(message)}</p>
            </div>
        </div>
    `;
    $('#chatMessages').append(userBubble);
    $('#chatInput').val('');
    scrollChatToBottom();

    // Show typing indicator
    const typingIndicator = `
        <div class="chat-message bot typing-indicator">
            <div class="chat-bubble bot">
                <p class="text-sm">...</p>
            </div>
        </div>
    `;
    $('#chatMessages').append(typingIndicator);
    scrollChatToBottom();

    // Send to API
    $.ajax({
        url: '/api/chatbot/chat',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({
            message: message,
            language: currentLanguage
        }),
        success: function(data) {
            $('.typing-indicator').remove();

            const botBubble = `
                <div class="chat-message bot">
                    <div class="chat-bubble bot">
                        <div class="text-sm">${markdownToHtml(data.response)}</div>
                    </div>
                </div>
            `;
            $('#chatMessages').append(botBubble);
            scrollChatToBottom();

            // Use Speech Synthesis for response only if input was voice
            if (isVoiceInput && 'speechSynthesis' in window) {
                const utterance = new SpeechSynthesisUtterance(data.response);
                utterance.lang = currentLanguage === 'id' ? 'id-ID' : 'en-US';
                utterance.rate = 1.0;
                window.speechSynthesis.speak(utterance);
            }
        },
        error: function() {
            $('.typing-indicator').remove();
            const errorMsg = currentLanguage === 'id' 
                ? 'Maaf, terjadi kesalahan. Silakan coba lagi.'
                : 'Sorry, an error occurred. Please try again.';
            
            const botBubble = `
                <div class="chat-message bot">
                    <div class="chat-bubble bot">
                        <p class="text-sm">${errorMsg}</p>
                    </div>
                </div>
            `;
            $('#chatMessages').append(botBubble);
            scrollChatToBottom();
        }
    });
}

// Scroll chat to bottom
function scrollChatToBottom() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.scrollTop = chatMessages.scrollHeight;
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
            // Extract unique locations and hotel names
            const locations = new Set();
            hotels.forEach(hotel => {
                if (hotel.location) {
                    locations.add(hotel.location);
                }
                if (hotel.name) {
                    locations.add(hotel.name);
                }
            });
            allLocations = Array.from(locations).sort();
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

// Convert markdown to HTML for readable formatting
function markdownToHtml(text) {
    // First escape HTML
    let html = escapeHtml(text);

    // Convert markdown formatting to HTML
    // Bold: **text** or __text__
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');

    // Italic: *text* or _text_
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/_(.+?)_/g, '<em>$1</em>');

    // Headers: ## Header
    html = html.replace(/^### (.+)$/gm, '<h4 class="font-bold text-sm mt-2 mb-1">$1</h4>');
    html = html.replace(/^## (.+)$/gm, '<h3 class="font-bold text-base mt-2 mb-1">$1</h3>');
    html = html.replace(/^# (.+)$/gm, '<h2 class="font-bold text-lg mt-2 mb-1">$1</h2>');

    // Bullet lists: - item or * item
    html = html.replace(/^[\-\*] (.+)$/gm, '<li class="ml-4">• $1</li>');

    // Numbered lists: 1. item
    html = html.replace(/^\d+\. (.+)$/gm, '<li class="ml-4">$1</li>');

    // Code blocks: `code`
    html = html.replace(/`(.+?)`/g, '<code class="bg-gray-100 px-1 rounded text-xs">$1</code>');

    // Line breaks (preserve double line breaks as paragraphs)
    html = html.split('\n\n').map(para => {
        if (para.includes('<li')) {
            return '<ul class="my-1">' + para + '</ul>';
        } else if (para.includes('<h')) {
            return para;
        } else if (para.trim()) {
            return '<p class="mb-2">' + para.replace(/\n/g, '<br>') + '</p>';
        }
        return para;
    }).join('');

    return html;
}
