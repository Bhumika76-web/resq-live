package com.resq.backend.resource;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
class ResourceRulesTest {
 @Test void floodNeedsShelter(){assertTrue(ResourceRules.recommend("FLOOD").contains("Shelter space"));}
 @Test void medicalNeedsAmbulance(){assertTrue(ResourceRules.recommend("MEDICAL_EMERGENCY").contains("Ambulance"));}
 @Test void unknownHasFallback(){assertEquals(1,ResourceRules.recommend("OTHER").size());}
}
