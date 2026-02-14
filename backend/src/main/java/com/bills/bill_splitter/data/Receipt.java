package com.bills.bill_splitter.data;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;

import tools.jackson.databind.ext.javatime.deser.InstantDeserializer;

public class Receipt {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "name")
    private String name;

    @Column(name = "group_leader")
    private String groupLeader;

    @Column(name = "total")
    private BigDecimal total;

    @Column(name = "tip")
    private BigDecimal tip;

    @Column(name = "tax")
    private BigDecimal tax;

    @CreatedDate
    @Column(name = "created_at")
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

    public Receipt() {
    }

    public Receipt(String name, String groupLeader, BigDecimal total, BigDecimal tip, BigDecimal tax) {
        this.name = name;
        this.groupLeader = groupLeader;
        this.total = total;
        this.tip = tip;
        this.tax = tax;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getGroupLeader() {
        return groupLeader;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public BigDecimal getTip() {
        return tip;
    }

    public BigDecimal getTax() {
        return tax;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setGroupLeader(String groupLeader) {
        this.groupLeader = groupLeader;
    }

    public void setTotal(BigDecimal total) {
        this.total = total;
    }

    public void setTip(BigDecimal tip) {
        this.tip = tip;
    }

    public void setTax(BigDecimal tax) {
        this.tax = tax;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
