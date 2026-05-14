package com.example.gatepass.repository;

import com.example.gatepass.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByRollNo(String rollNo);
}
