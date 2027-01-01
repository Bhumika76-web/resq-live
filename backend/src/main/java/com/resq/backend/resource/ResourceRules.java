package com.resq.backend.resource;
import java.util.List;
public final class ResourceRules {
 private ResourceRules(){}
 public static List<String> recommend(String category){return switch(category){
 case "FLOOD","CYCLONE","EARTHQUAKE","TSUNAMI","LANDSLIDE","TORNADO" -> List.of("Rescue vehicle","Medical kit","Food kit","Shelter space");
 case "FIRE","ACCIDENT","MEDICAL_EMERGENCY" -> List.of("Ambulance","Medical kit","Rescue vehicle");
 default -> List.of("Medical kit");};}
}
