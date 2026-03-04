package com.bills.bill_splitter.service;

import com.bills.bill_splitter.data.Session;
import com.bills.bill_splitter.data.SessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class SessionService {

    private final SessionRepository sessionRepository;
    public SessionService(SessionRepository sessionRepository){
      this.sessionRepository = sessionRepository;
    }
    public String joinSession(Long receiptId) {
      //might not need to 
        try {
            Session session = sessionRepository.findByReceiptId(receiptId)
                .orElseGet(() -> {
                    Session newSession = new Session();
                    newSession.setReceiptId(receiptId);
                    newSession.setChannelId(); 
                    return sessionRepository.save(newSession); 
                });

            return sessionRepository.save(session).getChannelId();

        } catch (DataIntegrityViolationException e) {
            // Another request won the race — just fetch the session they created
            Session session = sessionRepository.findByReceiptId(receiptId)
                .orElseThrow(() -> new IllegalStateException("Session missing after conflict"));

            return sessionRepository.save(session).getChannelId();
        }
    }
}