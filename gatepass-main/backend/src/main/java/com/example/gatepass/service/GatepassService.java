package com.example.gatepass.service;

import com.example.gatepass.dto.GatepassRequestDto;
import com.example.gatepass.entity.Approval;
import com.example.gatepass.entity.GatepassRequest;
import com.example.gatepass.entity.User;
import com.example.gatepass.repository.ApprovalRepository;
import com.example.gatepass.repository.GatepassRequestRepository;
import com.example.gatepass.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class GatepassService {

    private final GatepassRequestRepository gatepassRepository;
    private final UserRepository userRepository;
    private final ApprovalRepository approvalRepository;
    private final QRCodeService qrCodeService;

    @Transactional
    public GatepassRequest createPass(GatepassRequestDto dto) throws Exception {
        User student = userRepository.findByRollNo(dto.getRollNo())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        GatepassRequest request = new GatepassRequest();
        request.setStudent(student);
        request.setPurpose(dto.getPurpose());
        request.setNativePlace(dto.getNativePlace());
        request.setOutDateTime(dto.getOutDateTime());
        request.setInDateTime(dto.getInDateTime());
        request.setPassType(dto.getPassType());

        int hour = LocalDateTime.now().getHour();
        boolean is9to5 = (hour >= 9 && hour < 17);
        boolean isDayscholar = "dayscholar".equalsIgnoreCase(student.getHostel());

        if (is9to5) {
            // During college hours
            request.setStatus("pending_advisor");
        } else {
            // Outside college hours
            if (isDayscholar) {
                throw new RuntimeException("not college hours");
            } else {
                request.setStatus("pending_warden");
            }
        }

        return gatepassRepository.save(request);
    }

    @Transactional
    public GatepassRequest approvePass(Long passId, String approverRollNo, String role, String status, String comment) throws Exception {
        GatepassRequest request = gatepassRepository.findById(passId)
                .orElseThrow(() -> new RuntimeException("Gatepass not found"));

        User approver = userRepository.findByRollNo(approverRollNo)
                .orElseThrow(() -> new RuntimeException("Approver not found"));

        if (!status.equals("approved")) {
            request.setStatus("rejected");
            saveApproval(request, approver, "rejected", comment);
            return gatepassRepository.save(request);
        }



        // Determine next state
        switch (request.getStatus()) {
            case "pending_advisor":
                if (!role.equals("advisor")) throw new RuntimeException("Unauthorized");
                request.setStatus("pending_hod");
                break;
            case "pending_hod":
                if (!role.equals("hod")) throw new RuntimeException("Unauthorized");
                request.setStatus("pending_principal");
                break;
            case "pending_principal":
                if (!role.equals("principal")) throw new RuntimeException("Unauthorized");
                request.setStatus("pending_warden");
                break;
            case "pending_warden":
                if (!role.equals("warden")) throw new RuntimeException("Unauthorized");
                request.setStatus("pending_deputy_warden");
                break;
            case "pending_deputy_warden":
                if (!role.equals("deputy_warden")) throw new RuntimeException("Unauthorized");
                request.setStatus("approved");
                break;
            default:
                throw new RuntimeException("Pass already approved or rejected");
        }

        saveApproval(request, approver, "approved", comment);

        if (request.getStatus().equals("approved")) {
            return generateQR(request);
        }

        return gatepassRepository.save(request);
    }



    private void saveApproval(GatepassRequest request, User approver, String status, String comments) {
        Approval approval = new Approval();
        approval.setGatepassRequest(request);
        approval.setApprover(approver);
        approval.setRole(approver.getRole());
        approval.setStatus(status);
        approval.setComments(comments);
        approvalRepository.save(approval);
    }

    private GatepassRequest generateQR(GatepassRequest request) throws Exception {
        String qrDataStr = "PASS_ID:" + request.getId() + " | STUDENT:" + request.getStudent().getRollNo() + " | TIME:" + request.getOutDateTime();
        String qrBase64 = qrCodeService.generateQRCodeBase64(qrDataStr);
        request.setQrCodeData(qrBase64);
        return gatepassRepository.save(request);
    }
    
    public GatepassRequest getPass(Long id) {
        return gatepassRepository.findById(id).orElseThrow(() -> new RuntimeException("Not found"));
    }
}
