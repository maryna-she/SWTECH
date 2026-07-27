package com.shopproject;

import com.shopproject.cart.CartController;
import com.shopproject.cart.CartService;
import com.shopproject.security.token.JwtTokenProvider;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.UUID;

/**
 * WebMvc-Tests für den CartController.
 * Überprüft das HTTP-Routing und die Validierung der Parameter.
 */
@WebMvcTest(CartController.class)
class CartControllerTest {
    @Autowired
    private MockMvc mockMvc;
    @MockitoBean
    private CartService cartService;

    @MockitoBean
    private JwtTokenProvider jwtTokenProvider;
    /**
     * T-16 UC-10: Artikelstückzahl einstellen (Fehlerfall bei negativer Menge).
     */
    @Test
    @DisplayName("T-16: POST /items blockiert negative Stückzahlen (HTTP 400)")
    void addItem_NegativeQuantity_ReturnBadRequest() throws Exception {
        UUID userId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        mockMvc.perform(post("/users/{userId}/cart/items", userId)
                        .param("productId", productId.toString())
                        .param("quantity", "-5"))
                .andExpect(status().isBadRequest());
    }

    /**
     * T-16 UC-10: Artikelstückzahl einstellen (Fehlerfall bei Menge = 0).
     */
    @Test
    @DisplayName("T-16: PUT /items blockiert Stückzahl 0 (HTTP 400)")
    void setItemQuantity_ZeroQuantity_ReturnBadRequest() throws Exception {
        UUID userId = UUID.randomUUID();
        UUID productId = UUID.randomUUID();
        mockMvc.perform(put("/users/{userId}/cart/items/{productId}", userId, productId)
                        .param("quantity", "0"))
                .andExpect(status().isBadRequest());
    }
}