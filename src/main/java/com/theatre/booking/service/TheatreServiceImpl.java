package com.theatre.booking.service;

import com.theatre.booking.dto.TheatreBookingDTO;
import com.theatre.booking.entity.TheatreBooking;
import com.theatre.booking.exception.ResourceNotFoundException;
import com.theatre.booking.repository.TheatreRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class TheatreServiceImpl implements TheatreService {

    private final TheatreRepository theatreRepository;

    @Value("${theatre.ticket.unit-price:250.00}")
    private BigDecimal unitPrice;

    private static final Pattern TIME_PATTERN =
            Pattern.compile("^(0?[1-9]|1[0-2]):[0-5][0-9]\\s?(AM|PM|am|pm)$|^([01]?[0-9]|2[0-3]):[0-5][0-9]$");

    public TheatreServiceImpl(TheatreRepository theatreRepository) {
        this.theatreRepository = theatreRepository;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {
        validateBookingBusinessRules(dto);
        TheatreBooking entity = mapToEntity(dto);
        entity.setTotalAmount(calculateTotalAmount(dto.getSeatsBooked()));
        TheatreBooking saved = theatreRepository.save(entity);
        return mapToDTO(saved);
    }

    @Override
    public List<TheatreBookingDTO> getAllBookings() {
        return theatreRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public TheatreBookingDTO getBookingById(Integer id) {
        TheatreBooking booking = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
        return mapToDTO(booking);
    }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        validateBookingBusinessRules(dto);
        TheatreBooking existing = theatreRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

        existing.setCustomerName(dto.getCustomerName().trim());
        existing.setMovieName(dto.getMovieName().trim());
        existing.setShowDate(dto.getShowDate());
        existing.setShowTime(dto.getShowTime().trim().toUpperCase());
        existing.setSeatsBooked(dto.getSeatsBooked());
        existing.setTotalAmount(calculateTotalAmount(dto.getSeatsBooked()));

        TheatreBooking updated = theatreRepository.save(existing);
        return mapToDTO(updated);
    }

    @Override
    public void cancelBooking(Integer id) {
        if (!theatreRepository.existsById(id)) {
            throw new ResourceNotFoundException("Booking not found with ID: " + id);
        }
        theatreRepository.deleteById(id);
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByDate(LocalDate showDate) {
        return theatreRepository.findByShowDate(showDate)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByMovie(String movieName) {
        return theatreRepository.findByMovieNameIgnoreCase(movieName.trim())
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<TheatreBookingDTO> getBookingsByCustomer(String customerName) {
        return theatreRepository.findByCustomerNameIgnoreCase(customerName.trim())
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private void validateBookingBusinessRules(TheatreBookingDTO dto) {
        if (dto.getSeatsBooked() == null || dto.getSeatsBooked() <= 0) {
            throw new IllegalArgumentException("Seats booked must be greater than 0.");
        }
        if (dto.getShowTime() == null || !TIME_PATTERN.matcher(dto.getShowTime().trim()).matches()) {
            throw new IllegalArgumentException("Invalid show time format. Expected HH:MM AM/PM or 24-hour HH:MM.");
        }
    }

    private BigDecimal calculateTotalAmount(int seatsBooked) {
        return unitPrice.multiply(BigDecimal.valueOf(seatsBooked)).setScale(2, RoundingMode.HALF_UP);
    }

    private TheatreBookingDTO mapToDTO(TheatreBooking entity) {
        return new TheatreBookingDTO(
                entity.getBookingId(),
                entity.getCustomerName(),
                entity.getMovieName(),
                entity.getShowDate(),
                entity.getShowTime(),
                entity.getSeatsBooked(),
                entity.getTotalAmount()
        );
    }

    private TheatreBooking mapToEntity(TheatreBookingDTO dto) {
        return new TheatreBooking(
                dto.getBookingId(),
                dto.getCustomerName().trim(),
                dto.getMovieName().trim(),
                dto.getShowDate(),
                dto.getShowTime().trim().toUpperCase(),
                dto.getSeatsBooked(),
                dto.getTotalAmount()
        );
    }
}
