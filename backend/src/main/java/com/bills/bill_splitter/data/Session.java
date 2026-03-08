// package com.bills.bill_splitter.data;

// import jakarta.persistence.*;
// import java.time.Instant;

// import org.springframework.data.annotation.CreatedDate;
// import org.springframework.data.annotation.LastModifiedDate;
// import org.springframework.data.jpa.domain.support.AuditingEntityListener;
// import java.util.UUID;

// import com.bills.bill_splitter.data.GroupMember;

// @Entity
// @EntityListeners(AuditingEntityListener.class)
// @Table(name = "sessions",
//     uniqueConstraints = @UniqueConstraint(columnNames = { "sessionId", "receiptId" })
// )
// public class Session {
//     //todo:
//     // we can track the participants as they join 
//     @Id
//     @GeneratedValue(strategy = GenerationType.IDENTITY)
//     private Long id;

//     @OneToOne(mappedBy = "session", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
//     private Receipt receipt;

//     @Column(nullable=false)
//     private String sessionId;

//     @ManyToOne()
//     @JoinColumn(name = "session_owner_id", referencedColumnName = "id")
//     private GroupMember sessionOwner;
//     // @ElementCollection
//     // @CollectionTable(name = "session_participants", joinColumns = @JoinColumn(name = "session_id"))
//     // @Column(name = "user_id")
//     // private Set<String> participantIds = new HashSet<>();

//     @CreatedDate
//     @Column(name = "CREATED_AT")
//     private Instant createdAt;

//     // Getters & Setters

//     public String getSessionId(){
//       return this.sessionId;
//     }

//     public void setSessionId() {
//       this.sessionId = UUID.randomUUID().toString();
//     }
    
//     public Receipt getReceiptId() {
//       return this.receipt;
//     }

//     public void setReceiptId(Long receiptId) {
//       this.receiptId = receiptId;
//     }

//     public GroupMember getOwner() {
//       return this.owner;
//     }

//     public void setOwner(GroupMember owner) {
//       this.owner = owner;
//     }
// }