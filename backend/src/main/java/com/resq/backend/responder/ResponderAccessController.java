package com.resq.backend.responder;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;
import com.resq.backend.incident.entity.IncidentCategory;

@RestController
public class ResponderAccessController {
    private final JdbcTemplate db;
    public ResponderAccessController(JdbcTemplate db) { this.db = db; }
    @GetMapping("/api/citizen/responder-access")
    public List<Map<String,Object>> mine(@AuthenticationPrincipal Jwt jwt) {
        return db.queryForList("SELECT category,status FROM responder_applications WHERE user_id=?", Long.valueOf(jwt.getSubject()));
    }
    @PostMapping("/api/citizen/responder-access")
    @Transactional
    public void apply(@AuthenticationPrincipal Jwt jwt, @RequestBody Map<String,String> body) {
        String category;
        try { category = IncidentCategory.valueOf(body.get("category")).name(); }
        catch (RuntimeException e) { throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid category"); }
        long id = Long.parseLong(jwt.getSubject());
        db.update("INSERT INTO responder_applications(user_id,category) VALUES (?,?) ON CONFLICT (user_id) DO NOTHING",id,category);
    }
    @GetMapping("/api/admin/responder-access")
    public List<Map<String,Object>> pending() {
        return db.queryForList("SELECT a.user_id,u.full_name,a.category,a.status FROM responder_applications a JOIN users u ON u.id=a.user_id ORDER BY a.created_at DESC LIMIT 100");
    }
    @PostMapping("/api/admin/responder-access/{id}/approve")
    @Transactional
    public void approve(@PathVariable long id) {
        var rows = db.queryForList("SELECT category,status FROM responder_applications WHERE user_id=? FOR UPDATE",id);
        if (rows.isEmpty() || !"PENDING".equals(rows.get(0).get("status"))) throw new ResponseStatusException(HttpStatus.CONFLICT,"Application not pending");
        if (db.update("UPDATE users SET role='RESPONDER',updated_at=CURRENT_TIMESTAMP(6) WHERE id=? AND role='CITIZEN' AND account_status='ACTIVE'",id)!=1) throw new ResponseStatusException(HttpStatus.CONFLICT,"Account not eligible");
        db.update("INSERT INTO responder_profiles(user_id,availability,latitude,longitude,max_active_assignments,readiness_score,created_at,updated_at,version) VALUES (?,'AVAILABLE',27.176670,78.008075,3,95,CURRENT_TIMESTAMP(6),CURRENT_TIMESTAMP(6),0)",id);
        db.update("INSERT INTO responder_specializations(responder_id,category) SELECT id,? FROM responder_profiles WHERE user_id=?",rows.get(0).get("category"),id);
        db.update("UPDATE responder_applications SET status='APPROVED' WHERE user_id=?",id);
        db.update("UPDATE refresh_sessions SET revoked_at=CURRENT_TIMESTAMP(6) WHERE user_id=? AND revoked_at IS NULL",id);
    }
}
