package com.bills.bill_splitter.data;

import jakarta.persistence.*;
import java.time.Instant;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;
import java.util.UUID;


@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(name = "sessions",
    uniqueConstraints = @UniqueConstraint(columnNames = { "channelId", "receiptId" })
)
public class Session {
    //todo:
    // we can track the participants as they join 
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private Long receiptId;

    @Column(nullable=false)
    private String channelId;
    // @ElementCollection
    // @CollectionTable(name = "session_participants", joinColumns = @JoinColumn(name = "session_id"))
    // @Column(name = "user_id")
    // private Set<String> participantIds = new HashSet<>();

    @CreatedDate
    @Column(name = "CREATED_AT")
    private Instant createdAt;

    // Getters & Setters

    public String getChannelId(){
      return this.channelId;
    }
    public void setChannelId(){
      this.channelId = UUID.randomUUID().toString(); 
    }
    public void setReceiptId(Long receiptId){
      this.receiptId = receiptId;
    }

}