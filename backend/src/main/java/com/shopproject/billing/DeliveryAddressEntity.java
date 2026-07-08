package com.shopproject.billing;

import com.shopproject.user.model.User;
import com.shopproject.user.model.UserEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Setter
@Getter
@Entity
@Table(name = "delivery_addresses")
public class DeliveryAddressEntity {
    @Id
    private UUID id;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "street_house_number")
    private String streetHouseNumber;

    @Column(name = "postal_code")
    private String postalCode;

    @Column(name = "country")
    private String country;


    public DeliveryAddressEntity(String firstName,
                                 String lastName,
                                 String streetHouseNumber,
                                 String postalCode,
                                 String country,
                                 UUID userId)
    {
        this.firstName = firstName;
        this.lastName = lastName;
        this.streetHouseNumber = streetHouseNumber;
        this.postalCode = postalCode;
        this.country = country;
        this.userId = userId;
    }

    public DeliveryAddressEntity() {

    }
}
