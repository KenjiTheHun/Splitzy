// package com.bills.bill_splitter.graphql;

// import com.bills.bill_splitter.data.Receipt;
// import com.bills.bill_splitter.data.ReceiptItem;
// import com.bills.bill_splitter.service.SessionService;
// import org.springframework.graphql.data.method.annotation.Argument;
// import org.springframework.graphql.data.method.annotation.MutationMapping;
// import org.springframework.graphql.data.method.annotation.QueryMapping;
// import org.springframework.stereotype.Controller;
// import org.springframework.transaction.annotation.Transactional;

// import java.math.BigDecimal;
// import java.util.List;

// @Controller
// public class SessionController {

//   private final SessionService sessionService; 

//   public SessionController(SessionService sessionService){
//     this.sessionService = sessionService; 
//   }


//   @MutationMapping
//   public String joinSession(@Argument String receiptId) {
//     return sessionService.joinSession(Long.parseLong(receiptId));
//   }

//   @MutationMapping
//   public Boolean endSession(@Argument String sessionId  ){
//     return sessionService.endSession(sessionId);

//   }
// }
