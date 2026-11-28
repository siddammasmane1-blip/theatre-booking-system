
package com.theatre.booking.controller;

import com.theatre.booking.dto.TheatreBookingDTO;
import com.theatre.booking.service.TheatreService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/theatre-bookings")
public class TheatreController {

    private final TheatreService theatreService;

    public TheatreController(TheatreService theatreService) {
        this.theatreService = theatreService;
    }

    // 1. BookingAdd - POST
    @PostMapping
    public ResponseEntity<TheatreBookingDTO> bookingAdd(
            @Valid @RequestBody TheatreBookingDTO dto) {

        TheatreBookingDTO created = theatreService.addBooking(dto);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // 2. BookingDisplay - GET
    @GetMapping
    public ResponseEntity<List<TheatreBookingDTO>> bookingDisplay() {
        return ResponseEntity.ok(theatreService.getAllBookings());
    }

    // 3. BookingGetById - GET
    @GetMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> bookingGetById(
            @PathVariable Integer id) {

        return ResponseEntity.ok(theatreService.getBookingById(id));
    }

    // 4. BookingUpdate - PUT
    @PutMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> bookingUpdate(
            @PathVariable Integer id,
            @Valid @RequestBody TheatreBookingDTO dto) {

        return ResponseEntity.ok(theatreService.updateBooking(id, dto));
    }

    // 5. BookingCancel - DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> bookingCancel(
            @PathVariable Integer id) {

        theatreService.cancelBooking(id);
        return ResponseEntity.noContent().build();
    }

    // 6. Rep: Date - GET
    @GetMapping("/reports/date")
    public ResponseEntity<List<TheatreBookingDTO>> reportByDate(
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate showDate) {

        return ResponseEntity.ok(
                theatreService.getBookingsByDate(showDate));
    }

    // 7. Rep: Movie - GET
    @GetMapping("/reports/movie")
    public ResponseEntity<List<TheatreBookingDTO>> reportByMovie(
            @RequestParam String movieName) {

        return ResponseEntity.ok(
                theatreService.getBookingsByMovie(movieName));
    }

    // 8. Rep: Customer - GET
    @GetMapping("/reports/customer")
    public ResponseEntity<List<TheatreBookingDTO>> reportByCustomer(
            @RequestParam String customerName) {

        return ResponseEntity.ok(
                theatreService.getBookingsByCustomer(customerName));
    }
}
