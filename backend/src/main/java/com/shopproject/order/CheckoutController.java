package com.shopproject.order;

import com.shopproject.billing.dto.CheckoutSessionResponse;
import com.shopproject.billing.dto.PaymentRequest;
import com.shopproject.billing.dto.SetAddressRequest;
import com.shopproject.user.model.User;
import com.shopproject.user.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@Tag(name = "Checkout", description = "Schrittweiser Prozess zur Bestellabwicklung – von der Erstellung der Bestellung bis zur Zahlung.")
@RestController
@RequestMapping("/api/checkout")
public class CheckoutController {

    private final CheckoutService checkoutService;
    private final AuthService authService;

    public CheckoutController(CheckoutService checkoutService, AuthService authService) {
        this.checkoutService = checkoutService;
        this.authService = authService;
    }

    @Operation(summary = "Schritt 1: Bestellung anhand des aktuellen Warenkorbs initialisieren")
    @PostMapping("/init")
    public ResponseEntity<CheckoutSessionResponse> initiateCheckout(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader) {
        User user = authService.getCurrentUser(authHeader);
        return ResponseEntity.ok(checkoutService.initiateCheckout(user.id()));
    }

    @Operation(summary = "Schritt 2: Lieferadresse für die Bestellung festlegen")
    @PutMapping("/{orderId}/address")
    public ResponseEntity<Void> setDeliveryAddress(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader,
            @PathVariable UUID orderId,
            @RequestBody SetAddressRequest request) {
        User user = authService.getCurrentUser(authHeader);
        checkoutService.setDeliveryAddress(user.id(), orderId, request.deliveryAddressId());
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "Schritt 3: Zahlung durchführen und Bestellung abschließen")
    @PostMapping("/{orderId}/payment")
    public ResponseEntity<Void> processPayment(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader,
            @PathVariable UUID orderId,
            @RequestBody PaymentRequest request) {
        User user = authService.getCurrentUser(authHeader);
        checkoutService.processPayment(user.id(), orderId, request);
        return ResponseEntity.ok().build();
    }
}