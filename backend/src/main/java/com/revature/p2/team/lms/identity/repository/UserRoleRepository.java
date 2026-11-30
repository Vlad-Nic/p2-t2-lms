package com.revature.p2.team.lms.identity.repository;

import com.revature.p2.team.lms.identity.model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRoleRepository extends JpaRepository<UserRole, Long> {
}
