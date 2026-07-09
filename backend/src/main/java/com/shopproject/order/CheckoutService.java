package com.shopproject.order;

import com.shopproject.billing.DeliveryAddressEntity;
import com.shopproject.billing.DeliveryAddressRepository;
import com.shopproject.billing.dto.CheckoutSessionResponse;
import com.shopproject.billing.dto.PaymentRequest;
import com.shopproject.cart.CartEntity;
import com.shopproject.cart.CartItemEntity;
import com.shopproject.cart.CartRepository;
import com.shopproject.exception.*;
import com.shopproject.products.ProductEntity;
import com.shopproject.products.ProductsRepository;
import com.shopproject.user.UserRepository;
import com.shopproject.user.model.UserEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

@Service
public class CheckoutService {
    private final ShopOrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductsRepository productsRepository;
    private final DeliveryAddressRepository addressRepository;
    private final UserRepository userRepository;

    public CheckoutService(ShopOrderRepository orderRepository, CartRepository cartRepository,
                           ProductsRepository productsRepository, DeliveryAddressRepository addressRepository,
                           UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.productsRepository = productsRepository;
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CheckoutSessionResponse initiateCheckout(UUID userId) {
        UserEntity customer = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CartEntity cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart is empty or not found"));

        if (cart.getItems().isEmpty()) {
            throw new IllegalStateException("Cannot initiate checkout with empty cart");
        }

        ShopOrder order = new ShopOrder();
        order.setCustomer(customer);
        BigDecimal totalPrice = BigDecimal.ZERO;

        for (CartItemEntity cartItem : cart.getItems()) {
            ProductEntity product = productsRepository.findById(cartItem.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

            if (product.getStockQuantity() < cartItem.getQuantity()) {
                throw new IllegalStateException("Not enough stock for product: " + product.getName());
            }

            OrderItem orderItem = new OrderItem(order, product, cartItem.getQuantity(), product.getPrice());
            order.addItem(orderItem);
            totalPrice = totalPrice.add(orderItem.getSubtotal());
        }

        order.setTotalPrice(totalPrice);
        ShopOrder savedOrder = orderRepository.save(order);

        return new CheckoutSessionResponse(savedOrder.getId(), savedOrder.getOrderStatus().name(), savedOrder.getTotalPrice());
    }

    @Transactional
    public void setDeliveryAddress(UUID userId, UUID orderId, UUID addressId) {
        ShopOrder order = validateOrderOwnership(userId, orderId);

        if (order.getOrderStatus() != OrderStatus.CREATED) {
            throw new IllegalStateException("Cannot modify address for order in status: " + order.getOrderStatus());
        }

        DeliveryAddressEntity address = addressRepository.findById(addressId)
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        if (!address.getUserId().equals(userId)) {
            throw new IllegalArgumentException("Address does not belong to the current user");
        }

        order.setDeliveryAddress(address);
        orderRepository.save(order);
    }

    @Transactional
    public void processPayment(UUID userId, UUID orderId, PaymentRequest paymentRequest) {
        ShopOrder order = validateOrderOwnership(userId, orderId);

        if (order.getOrderStatus() != OrderStatus.CREATED) {
            throw new IllegalStateException("Order is already processed");
        }
        if (order.getDeliveryAddress() == null) {
            throw new IllegalStateException("Delivery address must be set before payment");
        }

        // TODO: Integration with external payment gateway (Stripe, PayPal)
        boolean paymentSuccessful = mockPaymentGateway(paymentRequest);

        if (!paymentSuccessful) {
            throw new IllegalStateException("Payment failed");
        }

        order.setOrderStatus(OrderStatus.PAID);

        // TODO
//        for (OrderItem item : order.getItems()) {
//            ProductEntity product = item.getProduct();
//            product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
//            productsRepository.save(product);
//        }

        orderRepository.save(order);

        cartRepository.findByUserId(userId).ifPresent(cart -> {
            cart.getItems().clear();
            cartRepository.save(cart);
        });
    }

    private ShopOrder validateOrderOwnership(UUID userId, UUID orderId) {
        ShopOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (!order.getCustomer().getId().equals(userId)) {
            throw new IllegalArgumentException("Access denied to this order");
        }
        return order;
    }

    // Simple mockPaymentGateway
    private boolean mockPaymentGateway(PaymentRequest request) {
        return request.cardNumber() != null && request.cardNumber().length() >= 16;
    }
}