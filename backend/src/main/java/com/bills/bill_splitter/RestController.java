package com.bills.bill_splitter;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RestController {

  @GetMapping("/")
  public String index() {
    return "Greetings from Spring Boot!";
  }

}