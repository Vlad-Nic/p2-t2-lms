package com.revature.p2.team.lms.notification.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.revature.p2.team.lms.notification.model.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findAllByRecipientId(Long recipientId);
}
