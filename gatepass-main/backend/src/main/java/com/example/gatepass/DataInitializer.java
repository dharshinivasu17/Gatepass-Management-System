package com.example.gatepass;

import com.example.gatepass.entity.User;
import com.example.gatepass.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        if (userRepository.count() == 0) {
            User studentH = new User();
            studentH.setRollNo("STUD1");
            studentH.setName("John Hosteler");
            studentH.setRole("student");
            studentH.setHostel("BH1");
            userRepository.save(studentH);

            User studentDS = new User();
            studentDS.setRollNo("STUD2");
            studentDS.setName("Jane Dayscholar");
            studentDS.setRole("student");
            studentDS.setHostel("dayscholar");
            userRepository.save(studentDS);

            User advisor = new User();
            advisor.setRollNo("ADV1");
            advisor.setName("Advisor Bob");
            advisor.setRole("advisor");
            userRepository.save(advisor);

            User hod = new User();
            hod.setRollNo("HOD1");
            hod.setName("HOD Alice");
            hod.setRole("hod");
            userRepository.save(hod);

            User principal = new User();
            principal.setRollNo("PRI1");
            principal.setName("Principal Tom");
            principal.setRole("principal");
            userRepository.save(principal);

            User warden = new User();
            warden.setRollNo("WAR1");
            warden.setName("Warden Sam");
            warden.setRole("warden");
            userRepository.save(warden);

            User deputyWarden = new User();
            deputyWarden.setRollNo("DWAR1");
            deputyWarden.setName("Deputy Warden Kim");
            deputyWarden.setRole("deputy_warden");
            userRepository.save(deputyWarden);
        }
    }
}
