package com.shopproject.returns;

import com.shopproject.exception.ResourceNotFoundException;
import com.shopproject.exception.UnauthorizedException;
import com.shopproject.order.OrderItem;
import com.shopproject.order.OrderItemRepository;
import com.shopproject.user.UserRepository;
import com.shopproject.user.model.User;
import com.shopproject.user.model.UserEntity;
import com.shopproject.user.service.AuthService;
import jakarta.transaction.Transactional;
import jakarta.validation.constraints.NotNull;
import org.hibernate.query.Order;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;


@Service
public class ReturnsService
{
    // Rücksendungen sind nur innerhalb dieses Zeitfensters nach der Bestellung erlaubt.
    private static final int RETURN_WINDOW_DAYS = 30;

    private final OrderItemRepository orderItemRepository;


    private final ReturnsRepository returnsRepository;


    private final AuthService authService;


    public ReturnsService(OrderItemRepository orderItemRepository,
                          ReturnsRepository returnsRepository,
                          AuthService authService)
    {
        this.orderItemRepository = orderItemRepository;
        this.returnsRepository = returnsRepository;
        this.authService = authService;
    }


    @Transactional
    public List<ReturnResponse> findAllByUserId(String authHeader)
    {
        User user = authorizeUser(authHeader);

        List<ReturnResponse> returns = new ArrayList<>();

        for (ReturnRequestEntity entity : this.returnsRepository.findAll())
        {
            if (user.id().compareTo(entity.getOrderItem().getShopOrder().getCustomer().getId()) == 0)
            {
                returns.add(ReturnResponse.from(entity));
            }
        }

        return returns;
    }


    @NotNull
    private User authorizeUser(String authHeader)
    {
        User user = this.authService.getCurrentUser(authHeader);

        if (user == null)
        {
            throw new UnauthorizedException("No permission.");
        }
        else
        {
            return user;
        }
    }


    @Transactional
    public ReturnResponse save(String authHeader, UUID orderItemId, String returnReason)
    {
        User user = authorizeUser(authHeader);

        OrderItem orderItem = this.orderItemRepository.findById(orderItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Could not find order item with ID: " + orderItemId));

        if (user.id().compareTo(orderItem.getShopOrder().getCustomer().getId()) != 0)
        {
            throw new UnauthorizedException("No permission to access order item with ID: " + orderItem.getId());
        }

        LocalDateTime orderDate = orderItem.getShopOrder().getCreatedAt();
        if (orderDate == null || orderDate.isBefore(LocalDateTime.now().minusDays(RETURN_WINDOW_DAYS)))
        {
            throw new IllegalArgumentException(
                    "Eine Rücksendung ist nur innerhalb von " + RETURN_WINDOW_DAYS + " Tagen nach der Bestellung möglich.");
        }

        return ReturnResponse.from(this.returnsRepository.save(new ReturnRequestEntity(orderItem, returnReason)));
    }


    @Transactional
    public ReturnResponse findByIdAndCustomerId(UUID id, String authHeader)
    {
        User user = authorizeUser(authHeader);

        ReturnRequestEntity rr = this.returnsRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Could not find return request with ID: " + id));

        if (user.id().compareTo(rr.getOrderItem().getShopOrder().getCustomer().getId()) == 0)
        {
            return ReturnResponse.from(rr);
        }
        else
        {
            throw new UnauthorizedException("No permission to access return request with ID: " + rr.getId());
        }
    }
}
