CREATE TABLE resource_inventory (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 name VARCHAR(100) NOT NULL UNIQUE,
 total INT NOT NULL CHECK(total >= 0),
 available INT NOT NULL, CHECK(available >= 0 AND available <= total)
);
CREATE TABLE resource_allocations (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 resource_id BIGINT NOT NULL REFERENCES resource_inventory(id),
 incident_id BIGINT NOT NULL REFERENCES incidents(id),
 quantity INT NOT NULL CHECK(quantity > 0),
 released BOOLEAN NOT NULL DEFAULT FALSE,
 created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
 FOREIGN KEY(resource_id) REFERENCES resource_inventory(id),
 FOREIGN KEY(incident_id) REFERENCES incidents(id),
 INDEX(incident_id,released)
);
INSERT INTO resource_inventory(name,total,available) VALUES
 ('Ambulance',5,5),('Rescue vehicle',8,8),('Medical kit',50,50),('Food kit',100,100),('Shelter space',200,200);
