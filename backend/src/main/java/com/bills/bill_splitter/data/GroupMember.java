package com.bills.bill_splitter.data;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(
    name = "group_members",
    uniqueConstraints = @UniqueConstraint(columnNames = { "receipt_id", "name" })
)
public class GroupMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "receipt_id", nullable = false)
    private Receipt receipt;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "cost", precision = 19, scale = 4)
    private BigDecimal cost;

    @Column(name = "is_vegan", nullable = false)
    private boolean isVegan;

    @Column(name = "is_vegetarian", nullable = false)
    private boolean isVegetarian;

    public GroupMember() {
    }

    public GroupMember(Receipt receipt, String name, BigDecimal cost, boolean isVegan, boolean isVegetarian) {
        this.receipt = receipt;
        this.name = name;
        this.cost = cost;
        this.isVegan = isVegan;
        this.isVegetarian = isVegetarian;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Receipt getReceipt() {
        return receipt;
    }

    public void setReceipt(Receipt receipt) {
        this.receipt = receipt;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getCost() {
        return cost;
    }

    public void setCost(BigDecimal cost) {
        this.cost = cost;
    }

    public boolean isVegan() {
        return isVegan;
    }

    public void setVegan(boolean vegan) {
        isVegan = vegan;
    }

    public boolean isVegetarian() {
        return isVegetarian;
    }

    public void setVegetarian(boolean vegetarian) {
        isVegetarian = vegetarian;
    }
}
