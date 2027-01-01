package com.resq.backend.incident.dto;

import com.resq.backend.incident.service.IncidentPriorityService.PriorityResult;

public record AdminIncidentResponse(
        IncidentResponse incident,
        PriorityResult priority
) {}
