package com.resq.backend.resource;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import java.util.*;
@RestController
public class ResourceController {
 private final ResourceService service;
 public ResourceController(ResourceService service){this.service=service;}
 public record Request(long incidentId,long resourceId,int quantity){}
 @GetMapping("/api/admin/resources") public List<Map<String,Object>> inventory(){return service.inventory();}
 @GetMapping("/api/admin/resources/allocations") public List<Map<String,Object>> allocations(){return service.allocations();}
 @GetMapping("/api/admin/resources/recommendations/{id}") public List<String> recommendations(@PathVariable long id){return service.recommend(id);}
 @PostMapping("/api/admin/resources/allocations") public void allocate(@RequestBody Request r){service.allocate(r.incidentId(),r.resourceId(),r.quantity());}
 @PostMapping("/api/admin/resources/allocations/{id}/release") public void release(@PathVariable long id){service.release(id);}
 @GetMapping("/api/responder/resources") public List<Map<String,Object>> mine(@AuthenticationPrincipal Jwt jwt){return service.mine(Long.parseLong(jwt.getSubject()));}
}
