package com.bills.bill_splitter;

import java.util.Arrays;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class BillSplitterApplication {
  public static void main(String[] args) {
    SpringApplication.run(BillSplitterApplication.class, args);
  }
}