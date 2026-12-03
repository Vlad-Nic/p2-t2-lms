package com.revature.p2.team.lms.identity.repository;

import com.revature.p2.team.lms.common.security.RoleName;
import com.revature.p2.team.lms.identity.model.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/** Identity module only. Other modules must use IdentityService, never this repository. */
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByActiveTrue();

    /** Names of the user's roles, counting only active links to active roles. */
    @Query("""
            select ur.role.name from UserRole ur
            where ur.user.id = :userId and ur.active = true and ur.role.active = true
            """)
    List<RoleName> findActiveRoleNames(@Param("userId") Long userId);
}
