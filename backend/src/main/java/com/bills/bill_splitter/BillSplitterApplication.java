package com.bills.bill_splitter;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class BillSplitterApplication {
  public static void main(String[] args) {
    SpringApplication.run(BillSplitterApplication.class, args);
  }
}