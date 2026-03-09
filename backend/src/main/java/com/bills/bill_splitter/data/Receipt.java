package com.bills.bill_splitter.data;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "receipts")
public class Receipt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "name")
    private String name;

    @Column(name = "time_created")
    private Instant timeCreated;

    @ManyToOne()
    @JoinColumn(name = "group_leader_id", referencedColumnName = "id")
    private GroupMember groupLeader;

    // @OneToOne()
    // @JoinColumn(name = "session_id", referencedColumnName = "id")
    // private Session session;

    @Column(name = "total", precision = 19, scale = 4, columnDefinition = "numeric(19,4) default 0")
    private BigDecimal total;

    @Column(name = "tax", precision = 19, scale = 4, columnDefinition = "numeric(19,4) default 0")
    private BigDecimal tax;

    @Column(name = "tip", precision = 19, scale = 4, columnDefinition = "numeric(19,4) default 0")
    private BigDecimal tip;

    @OneToMany(mappedBy = "receipt", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<GroupMember> groupMembers = new ArrayList<>();

    @OneToMany(mappedBy = "receipt", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReceiptItem> items = new ArrayList<>();

    public Receipt() {
    }

    public Receipt(String name) {
        this.name = name;
        this.timeCreated = Instant.now();
        this.total = BigDecimal.ZERO;
        this.tax = BigDecimal.ZERO;
        this.tip = BigDecimal.ZERO;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Instant getTimeCreated() {
        return timeCreated;
    }

    public void setTimeCreated(Instant timeCreated) {
        this.timeCreated = timeCreated;
    }

    public GroupMember getGroupLeader() {
        return groupLeader;
    }

    public void setGroupLeader(GroupMember groupLeader) {
        this.groupLeader = groupLeader;
    }

    /** Exposed as leaderName in GraphQL; returns the group leader's name. */
    public String getLeaderName() {
        return groupLeader != null ? groupLeader.getName() : null;
    }

    public BigDecimal getTotal() {
        return total;
    }

    public void setTotal(BigDecimal total) {
        this.total = total;
    }

    public BigDecimal getTax() {
        return tax;
    }

    public void setTax(BigDecimal tax) {
        this.tax = tax;
    }

    public BigDecimal getTip() {
        return tip;
    }

    public void setTip(BigDecimal tip) {
        this.tip = tip;
    }

    public List<GroupMember> getGroupMembers() {
        return groupMembers;
    }

    public void setGroupMembers(List<GroupMember> groupMembers) {
        this.groupMembers = groupMembers;
    }

    public List<ReceiptItem> getItems() {
        return items;
    }

    public void setItems(List<ReceiptItem> items) {
        this.items = items;
    }
}
