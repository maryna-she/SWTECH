package com.shopproject.order;

import com.shopproject.order.dto.OrderResponse;
import com.shopproject.user.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@Tag(name = "Api/Orders", description = "Endpoints für die Bestellhistorie des angemeldeten Benutzers")
@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private static final Logger log = LoggerFactory.getLogger(OrderController.class);

    private final OrderService orderService;
    private final AuthService authService;

    public OrderController(OrderService orderService, AuthService authService) {
        this.orderService = orderService;
        this.authService = authService;
    }

    @Operation(
            summary = "Eigene Bestellungen abrufen",
            description = "Gibt die Bestellungen des aktuell authentifizierten Benutzers zurück, neueste zuerst."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Bestellungen erfolgreich abgerufen"),
            @ApiResponse(responseCode = "401", description = "Fehlendes oder ungültiges Token")
    })
    @GetMapping
    public ResponseEntity<List<OrderResponse>> getMyOrders(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader
    ) {
        log.info("Received GET /api/orders request");
        UUID userId = authService.getCurrentUser(authHeader).id();
        return ResponseEntity.ok(orderService.getOrdersForUser(userId));
    }
}
