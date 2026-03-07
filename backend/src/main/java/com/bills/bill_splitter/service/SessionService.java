// package com.bills.bill_splitter.service;

// import com.bills.bill_splitter.data.Session;
// import com.bills.bill_splitter.data.SessionRepository;
// import org.springframework.stereotype.Service;
// import org.springframework.transaction.annotation.Transactional;
// import org.springframework.dao.DataIntegrityViolationException;

// import java.math.BigDecimal;
// import java.util.List;
// import java.util.Optional;

// @Service
// @Transactional
// public class SessionService {

//     private final SessionRepository sessionRepository;
//     public SessionService(SessionRepository sessionRepository){
//       this.sessionRepository = sessionRepository;
//     }
//     public String joinSession(Long receiptId) {
//       //might not need to 
//         try {
//             Session session = sessionRepository.findByReceiptId(receiptId)
//                 .orElseGet(() -> {
//                     Session newSession = new Session();
//                     newSession.setReceiptId(receiptId);
//                     newSession.setSessionId(); 
//                     return sessionRepository.save(newSession); 
//                 });

//             return sessionRepository.save(session).getSessionId();

//         } catch (DataIntegrityViolationException e) {
//             // Another request won the race — just fetch the session they created
//             Session session = sessionRepository.findByReceiptId(receiptId)
//                 .orElseThrow(() -> new IllegalStateException("Session missing after conflict"));

//             return sessionRepository.save(session).getSessionId();
//         }
//     }
    
//     public Boolean endSession(String sessionId){
//       try{
//         Session session = sessionRepository.findBySessionId(sessionId)
//             .orElseThrow(() -> new RuntimeException("Session not found for receiptId: " + sessionId));

//         sessionRepository.delete(session); 
//         return true;
//       }catch(Exception e){
//         System.out.println("encountered an error while deleting receiptId: " + sessionId);
//       }
//       return false;

//     }
// }