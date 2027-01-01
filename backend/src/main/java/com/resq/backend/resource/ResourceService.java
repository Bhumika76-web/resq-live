package com.resq.backend.resource;
import com.resq.backend.incident.repository.IncidentRepository;
import com.resq.backend.responder.repository.AssignmentRepository;
import com.resq.backend.realtime.service.IncidentRealtime;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;
@Service
public class ResourceService {
 private final JdbcTemplate db;
 private final IncidentRepository incidents;
 private final AssignmentRepository assignments;
 private final IncidentRealtime realtime;
 public ResourceService(JdbcTemplate db, IncidentRepository incidents, AssignmentRepository assignments, IncidentRealtime realtime) {this.db=db;this.incidents=incidents;this.assignments=assignments;this.realtime=realtime;}
 public List<Map<String,Object>> inventory(){return db.queryForList("SELECT id,name,total,available FROM resource_inventory ORDER BY id");}
 public List<Map<String,Object>> allocations(){return db.queryForList("SELECT a.id,a.incident_id AS \"incidentId\",r.name,a.quantity,a.released FROM resource_allocations a JOIN resource_inventory r ON r.id=a.resource_id ORDER BY a.id DESC");}
 public List<Map<String,Object>> mine(long user){return db.queryForList("SELECT a.id,a.incident_id AS \"incidentId\",r.name,a.quantity,a.released FROM resource_allocations a JOIN resource_inventory r ON r.id=a.resource_id JOIN assignments s ON s.incident_id=a.incident_id JOIN responder_profiles p ON p.id=s.responder_id WHERE p.user_id=? ORDER BY a.id DESC",user);}
 public List<String> recommend(long id){var i=incidents.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));return ResourceRules.recommend(i.getCategory().name());}
 @Transactional public void allocate(long incident,long resource,int quantity){
  if(quantity<1 || quantity>10000) throw new ResponseStatusException(HttpStatus.BAD_REQUEST,"Invalid quantity");
  var i=incidents.findById(incident).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
  if(!Set.of("VERIFIED","ASSIGNED","IN_PROGRESS").contains(i.getStatus().name())) throw new ResponseStatusException(HttpStatus.CONFLICT,"Incident is not active for allocation");
  if(db.update("UPDATE resource_inventory SET available=available-? WHERE id=? AND available>=?",quantity,resource,quantity)!=1) throw new ResponseStatusException(HttpStatus.CONFLICT,"Insufficient inventory");
  db.update("INSERT INTO resource_allocations(resource_id,incident_id,quantity) VALUES(?,?,?)",resource,incident,quantity); notifyChange(incident);
 }
 @Transactional public void release(long id){
  var rows=db.queryForList("SELECT resource_id,incident_id,quantity FROM resource_allocations WHERE id=? AND released=FALSE FOR UPDATE",id);
  if(rows.isEmpty()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Allocation already released or missing");
  var row=rows.get(0); db.update("UPDATE resource_inventory SET available=available+? WHERE id=?",row.get("quantity"),row.get("resource_id"));
  db.update("UPDATE resource_allocations SET released=TRUE WHERE id=?",id); notifyChange(((Number)row.get("incident_id")).longValue());
 }
 private void notifyChange(long incident){var a=assignments.findByIncident_Id(incident); if(a.isPresent()) realtime.changed(a.get().getResponder().getUser().getId()); else realtime.changed();}
}
